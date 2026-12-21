import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export async function requireAuth(req, res, next) {
  const token = req.cookies?.auth_token;

  if (!token) {
    return res.status(401).json({ message: 'Authentication required.' });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    if (
      typeof payload !== 'object' ||
      typeof payload.sub !== 'string' ||
      typeof payload.exp !== 'number' ||
      typeof payload.tokenVersion !== 'number'
    ) {
      return res.status(401).json({ message: 'Invalid authentication token.' });
    }

    const user = await User.findById(payload.sub).select(
      'name email role status createdAt lastLoginAt loginCount tokenVersion',
    );
    if (!user) {
      return res.status(401).json({ message: 'User account no longer exists.' });
    }
    if (user.status !== 'active') {
      return res.status(403).json({ message: 'This account has been disabled.' });
    }
    if (user.tokenVersion !== payload.tokenVersion) {
      return res.status(401).json({ message: 'This session is no longer valid. Please sign in again.' });
    }

    req.user = user;
    req.authTokenExpiresAt = new Date(payload.exp * 1000);
    return next();
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError || error instanceof jwt.JsonWebTokenError) {
      return res.status(401).json({ message: 'Invalid or expired authentication token.' });
    }
    return next(error);
  }
}

export function requireAdmin(req, res, next) {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ message: 'Administrator access required.' });
  }
  return next();
}
