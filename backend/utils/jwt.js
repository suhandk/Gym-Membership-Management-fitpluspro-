import jwt from 'jsonwebtoken';

export const signToken = (user) =>
  jwt.sign({
    user_id: user._id,
    gym_id: user.gym_id,
    role: user.role
  }, process.env.JWT_SECRET || 'dev_secret_change_me', {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  });
