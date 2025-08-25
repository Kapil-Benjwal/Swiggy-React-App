import jwt from 'jsonwebtoken';
import { config } from '../../shared/config.js';
import { Models } from '../../shared/db.js';

export function requireAuth(req, _res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return next({ status: 401, message: 'Missing token' });
  try {
    const payload = jwt.verify(token, config.jwtSecret);
    req.user = payload;
    next();
  } catch (_e) {
    next({ status: 401, message: 'Invalid token' });
  }
}

export function requireRoles(...roles) {
  return async function (req, _res, next) {
    if (!req.user) return next({ status: 401, message: 'Unauthenticated' });
    try {
      const user = await Models.User.findByPk(req.user.sub);
      if (!user || !user.isActive) return next({ status: 403, message: 'User inactive' });
      if (!roles.includes(user.role)) return next({ status: 403, message: 'Forbidden' });
      req.userModel = user;
      next();
    } catch (e) {
      next(e);
    }
  };
}

