import { Router } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '../generated/prisma/index.js';
import { z } from 'zod';

const prisma = new PrismaClient();
const router = Router();

const loginSchema = z.object({
	email: z.string().email(),
	password: z.string().min(6),
});

router.post('/login', async (req, res) => {
	const parsed = loginSchema.safeParse(req.body);
	if (!parsed.success) return res.status(400).json({ message: 'Invalid body' });
	const { email, password } = parsed.data;
	const user = await prisma.user.findUnique({ where: { email }, include: { role: true } });
	if (!user || !user.isActive) return res.status(401).json({ message: 'Invalid credentials' });
	const ok = await bcrypt.compare(password, user.passwordHash);
	if (!ok) return res.status(401).json({ message: 'Invalid credentials' });
	const token = jwt.sign({ id: user.id, email: user.email, role: user.role.name }, process.env.JWT_SECRET || 'dev-secret', { expiresIn: '12h' });
	res.json({ token, user: { id: user.id, email: user.email, fullName: user.fullName, role: user.role.name } });
});

export default router;

