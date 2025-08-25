import { Router } from 'express';
import { PrismaClient } from '../generated/prisma/index.js';
import { z } from 'zod';
import { requireAuth, requireRole } from '../middleware/auth.js';

const prisma = new PrismaClient();
const router = Router();

const cleaningSchema = z.object({
	machineId: z.string(),
	startedAt: z.string().datetime(),
	completedAt: z.string().datetime(),
	cleaningMethod: z.string().min(2),
	detergentsUsed: z.string().min(1),
	status: z.enum(['DRAFT', 'SUBMITTED', 'APPROVED', 'REJECTED']).default('DRAFT'),
	comments: z.string().optional(),
});

router.use(requireAuth);

router.get('/', async (_req, res) => {
	const items = await prisma.cleaningEvent.findMany({
		orderBy: { createdAt: 'desc' },
		include: { machine: true, performedBy: true, approvedBy: true },
	});
	res.json(items);
});

router.post('/', requireRole(['ADMIN', 'SUPERVISOR', 'OPERATOR']), async (req, res) => {
	const parsed = cleaningSchema.safeParse(req.body);
	if (!parsed.success) return res.status(400).json({ message: 'Invalid body' });
	const data = parsed.data;
	const created = await prisma.cleaningEvent.create({
		data: {
			machineId: data.machineId,
			startedAt: new Date(data.startedAt),
			completedAt: new Date(data.completedAt),
			performedById: (req as any).user.id,
			cleaningMethod: data.cleaningMethod,
			detergentsUsed: data.detergentsUsed,
			status: data.status,
			comments: data.comments ?? null,
		},
	});
	await prisma.auditLog.create({ data: { entity: 'CLEANING_EVENT', entityId: created.id, action: 'CREATE', performedById: (req as any).user.id } });
	res.status(201).json(created);
});

router.put('/:id/submit', requireRole(['ADMIN', 'SUPERVISOR', 'OPERATOR']), async (req, res) => {
	const { id } = req.params as { id: string };
	const updated = await prisma.cleaningEvent.update({ where: { id }, data: { status: 'SUBMITTED' } });
	await prisma.auditLog.create({ data: { entity: 'CLEANING_EVENT', entityId: id, action: 'SUBMIT', performedById: (req as any).user.id } });
	res.json(updated);
});

router.put('/:id/approve', requireRole(['ADMIN', 'SUPERVISOR', 'QA']), async (req, res) => {
	const { id } = req.params as { id: string };
	const updated = await prisma.cleaningEvent.update({ where: { id }, data: { status: 'APPROVED', approvedById: (req as any).user.id, approvedAt: new Date() } });
	await prisma.auditLog.create({ data: { entity: 'CLEANING_EVENT', entityId: id, action: 'APPROVE', performedById: (req as any).user.id } });
	res.json(updated);
});

router.put('/:id/reject', requireRole(['ADMIN', 'SUPERVISOR', 'QA']), async (req, res) => {
	const { id } = req.params as { id: string };
	const updated = await prisma.cleaningEvent.update({ where: { id }, data: { status: 'REJECTED' } });
	await prisma.auditLog.create({ data: { entity: 'CLEANING_EVENT', entityId: id, action: 'REJECT', performedById: (req as any).user.id } });
	res.json(updated);
});

export default router;