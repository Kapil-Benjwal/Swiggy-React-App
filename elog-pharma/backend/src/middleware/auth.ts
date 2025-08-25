import jwt from 'jsonwebtoken';
import type { Request, Response, NextFunction } from 'express';

export type JwtPayloadUser = {
	id: string;
	email: string;
	role: string;
};

export function requireAuth(req: Request, res: Response, next: NextFunction) {
	const header = req.headers.authorization;
	if (!header) return res.status(401).json({ message: 'Missing Authorization header' });
	const token = header.replace('Bearer ', '');
	try {
		const decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev-secret') as JwtPayloadUser;
		(req as any).user = decoded;
		next();
	} catch (err) {
		return res.status(401).json({ message: 'Invalid token' });
	}
}

export function requireRole(roles: string[]) {
	return function (req: Request, res: Response, next: NextFunction) {
		const user = (req as any).user as JwtPayloadUser | undefined;
		if (!user) return res.status(401).json({ message: 'Unauthenticated' });
		if (!roles.includes(user.role)) return res.status(403).json({ message: 'Forbidden' });
		next();
	};
}

