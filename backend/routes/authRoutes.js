import express from 'express';
import { body } from 'express-validator';
import { login, me, register } from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validate.js';

const router = express.Router();

router.post(
  '/login',
  [
    body('gym_id').trim().notEmpty().withMessage('Gym ID is required'),
    body('username').trim().notEmpty(),
    body('password').isLength({ min: 6 })
  ],
  validate,
  login
);
router.post(
  '/register',
  [
    body('username').trim().isLength({ min: 3 }).withMessage('Username must be at least 3 characters'),
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
    body('gymName').trim().notEmpty().withMessage('Gym name is required'),
    body('ownerName').trim().notEmpty().withMessage('Owner name is required'),
    body('email').isEmail().normalizeEmail(),
    body('phone').matches(/^[6-9]\d{9}$/).withMessage('Enter a valid gym phone number'),
    body('address').trim().notEmpty().withMessage('Gym address is required')
  ],
  validate,
  register
);
router.get('/me', protect, me);

export default router;
