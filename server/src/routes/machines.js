import { Router } from 'express';
import { z } from 'zod';
import { Models } from '../shared/db.js';
import { requireAuth, requireRoles } from '../shared/middleware/auth.js';
import { validate } from '../shared/validate.js';
import { recordAudit } from '../shared/audit.js';

const router = Router();

const createSchema = z.object({ body: z.object({ name: z.string().min(2), code: z.string().min(2), location: z.string().optional() }) });
const updateSchema = z.object({ params: z.object({ id: z.string().uuid() }), body: z.object({ name: z.string().min(2).optional(), code: z.string().min(2).optional(), location: z.string().optional(), isActive: z.boolean().optional() }) });
const idParamSchema = z.object({ params: z.object({ id: z.string().uuid() }) });

router.use(requireAuth);

router.get('/', async (_req, res, next) => {
	try {
		const machines = await Models.Machine.findAll({ order: [['name', 'ASC']] });
		res.json(machines);
	} catch (e) {
		next(e);
	}
});

router.post('/', requireRoles('ADMIN', 'SUPERVISOR'), validate(createSchema), async (req, res, next) => {
	try {
		const { name, code, location } = req.validated.body;
		const machine = await Models.Machine.create({ name, code, location });
		await recordAudit({ userId: req.user.sub, entity: 'Machine', entityId: machine.id, action: 'CREATE', changes: { name, code, location } });
		res.status(201).json(machine);
	} catch (e) {
		next(e);
	}
});

router.put('/:id', requireRoles('ADMIN', 'SUPERVISOR'), validate(updateSchema), async (req, res, next) => {
	try {
		const { id } = req.validated.params;
		const machine = await Models.Machine.findByPk(id);
		if (!machine) return next({ status: 404, message: 'Machine not found' });
		const before = machine.toJSON();
		await machine.update(req.validated.body);
		await recordAudit({ userId: req.user.sub, entity: 'Machine', entityId: machine.id, action: 'UPDATE', changes: { before, after: machine.toJSON() } });
		res.json(machine);
	} catch (e) {
		next(e);
	}
});

router.delete('/:id', requireRoles('ADMIN'), validate(idParamSchema), async (req, res, next) => {
	try {
		const { id } = req.validated.params;
		const machine = await Models.Machine.findByPk(id);
		if (!machine) return next({ status: 404, message: 'Machine not found' });
		await machine.destroy();
		await recordAudit({ userId: req.user.sub, entity: 'Machine', entityId: machine.id, action: 'DELETE', changes: null });
		res.status(204).end();
	} catch (e) {
		next(e);
	}
});

export default router;