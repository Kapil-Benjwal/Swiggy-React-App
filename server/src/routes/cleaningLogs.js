import { Router } from 'express';
import { z } from 'zod';
import { Models } from '../shared/db.js';
import { requireAuth, requireRoles } from '../shared/middleware/auth.js';
import { validate } from '../shared/validate.js';
import { recordAudit } from '../shared/audit.js';

const router = Router();

const idParamSchema = z.object({ params: z.object({ id: z.string().uuid() }) });
const createSchema = z.object({
	body: z.object({
		machineId: z.string().uuid(),
		startedAt: z.coerce.date(),
		notes: z.string().optional(),
	}),
});
const updateSchema = z.object({
	params: z.object({ id: z.string().uuid() }),
	body: z.object({
		finishedAt: z.coerce.date().nullable().optional(),
		notes: z.string().optional(),
		status: z.enum(['DRAFT', 'SUBMITTED', 'VERIFIED', 'REJECTED']).optional(),
	}),
});

router.use(requireAuth);

router.get('/', async (_req, res, next) => {
	try {
		const logs = await Models.CleaningLog.findAll({
			include: [
				{ model: Models.Machine },
				{ model: Models.User, as: 'performedBy', attributes: ['id', 'fullName'] },
				{ model: Models.User, as: 'verifiedBy', attributes: ['id', 'fullName'] },
			],
			order: [['createdAt', 'DESC']],
		});
		res.json(logs);
	} catch (e) {
		next(e);
	}
});

router.post('/', requireRoles('ADMIN', 'SUPERVISOR', 'OPERATOR'), validate(createSchema), async (req, res, next) => {
	try {
		const { machineId, startedAt, notes } = req.validated.body;
		const log = await Models.CleaningLog.create({
			machineId,
			startedAt,
			notes,
			performedByUserId: req.user.sub,
		});
		await recordAudit({ userId: req.user.sub, entity: 'CleaningLog', entityId: log.id, action: 'CREATE', changes: { machineId, startedAt, notes } });
		res.status(201).json(log);
	} catch (e) {
		next(e);
	}
});

router.put('/:id', requireRoles('ADMIN', 'SUPERVISOR', 'OPERATOR'), validate(updateSchema), async (req, res, next) => {
	try {
		const { id } = req.validated.params;
		const log = await Models.CleaningLog.findByPk(id);
		if (!log) return next({ status: 404, message: 'Cleaning log not found' });

		// Permission: Operators can modify only their own DRAFT or SUBMITTED logs
		if (req.user.role === 'OPERATOR' && log.performedByUserId !== req.user.sub) {
			return next({ status: 403, message: 'Forbidden' });
		}

		const updates = req.validated.body;
		// If verifying, require supervisor/admin
		if (updates.status === 'VERIFIED') {
			if (!['ADMIN', 'SUPERVISOR'].includes(req.user.role)) {
				return next({ status: 403, message: 'Only supervisor/admin can verify' });
			}
			updates.verifiedByUserId = req.user.sub;
		}
		const before = log.toJSON();
		await log.update(updates);
		await recordAudit({ userId: req.user.sub, entity: 'CleaningLog', entityId: log.id, action: 'UPDATE', changes: { before, after: log.toJSON() } });
		res.json(log);
	} catch (e) {
		next(e);
	}
});

router.delete('/:id', requireRoles('ADMIN'), validate(idParamSchema), async (req, res, next) => {
	try {
		const { id } = req.validated.params;
		const log = await Models.CleaningLog.findByPk(id);
		if (!log) return next({ status: 404, message: 'Cleaning log not found' });
		await log.destroy();
		await recordAudit({ userId: req.user.sub, entity: 'CleaningLog', entityId: log.id, action: 'DELETE', changes: null });
		res.status(204).end();
	} catch (e) {
		next(e);
	}
});

export default router;

