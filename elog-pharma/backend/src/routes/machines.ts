import { Router } from 'express';
import { PrismaClient } from '../generated/prisma/index.js';
import { z } from 'zod';
import { requireAuth, requireRole } from '../middleware/auth.js';

const prisma = new PrismaClient();
const router = Router();

const machineSchema = z.object({
	code: z.string().min(2),
	name: z.string().min(2),
	location: z.string().min(1),
	isActive: z.boolean().optional(),
});

router.use(requireAuth);

router.get('/', async (_req, res) => {
	const machines = await prisma.machine.findMany({ orderBy: { createdAt: 'desc' } });
	res.json(machines);
});

router.post('/', requireRole(['ADMIN', 'SUPERVISOR']), async (req, res) => {
	const parsed = machineSchema.safeParse(req.body);
	if (!parsed.success) return res.status(400).json({ message: 'Invalid body' });
	const { isActive, ...rest } = parsed.data;
	const data: any = { ...rest };
	if (isActive !== undefined) data.isActive = isActive;
	const machine = await prisma.machine.create({ data });
	await prisma.auditLog.create({ data: { entity: 'MACHINE', entityId: machine.id, action: 'CREATE', performedById: (req as any).user.id } });
	res.status(201).json(machine);
});

router.put('/:id', requireRole(['ADMIN', 'SUPERVISOR']), async (req, res) => {
	const parsed = machineSchema.partial().safeParse(req.body);
	if (!parsed.success) return res.status(400).json({ message: 'Invalid body' });
	const { id } = req.params as { id: string };
	const updateData: any = {};
	if (parsed.data.code !== undefined) updateData.code = parsed.data.code;
	if (parsed.data.name !== undefined) updateData.name = parsed.data.name;
	if (parsed.data.location !== undefined) updateData.location = parsed.data.location;
	if (parsed.data.isActive !== undefined) updateData.isActive = parsed.data.isActive;
	const updated = await prisma.machine.update({ where: { id }, data: updateData });
	await prisma.auditLog.create({ data: { entity: 'MACHINE', entityId: id, action: 'UPDATE', performedById: (req as any).user.id } });
	res.json(updated);
});

export default router;