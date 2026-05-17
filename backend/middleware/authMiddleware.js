import jwt from 'jsonwebtoken';
import AdminUser from '../models/AdminUser.js';

export const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;

  if (!token) {
    res.status(401);
    return next(new Error('Authentication token is required'));
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev_secret_change_me');
    req.user = await AdminUser.findOne({ _id: decoded.user_id, gym_id: decoded.gym_id }).select('-passwordHash');
    if (!req.user) {
      res.status(401);
      return next(new Error('Admin user no longer exists'));
    }
    req.gym_id = decoded.gym_id;
    next();
  } catch (_error) {
    res.status(401);
    next(new Error('Invalid or expired token'));
  }
};

export const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    res.status(403);
    return next(new Error('You do not have permission to perform this action'));
  }
  next();
};
