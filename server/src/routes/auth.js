import { Router } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { Models } from '../shared/db.js';
import { config } from '../shared/config.js';
import { validate } from '../shared/validate.js';

const router = Router();

const loginSchema = z.object({
  body: z.object({ email: z.string().email(), password: z.string().min(6) }),
});

router.post('/login', validate(loginSchema), async (req, res, next) => {
  try {
    const { email, password } = req.validated.body;
    const user = await Models.User.findOne({ where: { email } });
    if (!user || !user.isActive) return next({ status: 401, message: 'Invalid credentials' });
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return next({ status: 401, message: 'Invalid credentials' });
    const token = jwt.sign({ sub: user.id, role: user.role }, config.jwtSecret, {
      expiresIn: config.jwtExpiresIn,
    });
    res.json({ token, user: { id: user.id, email: user.email, role: user.role, fullName: user.fullName } });
  } catch (e) {
    next(e);
  }
});

export default router;

