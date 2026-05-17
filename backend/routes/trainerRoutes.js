import express from 'express';
import { body } from 'express-validator';
import {
  assignMemberToTrainer,
  createTrainer,
  deleteTrainer,
  getTrainers,
  removeMemberFromTrainer,
  updateTrainer
} from '../controllers/trainerController.js';
import { authorize, protect } from '../middleware/authMiddleware.js';
import { tenantScope } from '../middleware/tenantMiddleware.js';
import { validate } from '../middleware/validate.js';

const router = express.Router();
const trainerValidation = [
  body('trainerName').trim().isLength({ min: 2 }),
  body('specialization').trim().notEmpty(),
  body('experienceYears').isInt({ min: 0, max: 40 }),
  body('salary').isFloat({ min: 0 }),
  body('phone').matches(/^[6-9]\d{9}$/),
  body('email').isEmail().normalizeEmail()
];

router.use(protect, tenantScope);
router.route('/').get(getTrainers).post(authorize('admin', 'manager'), trainerValidation, validate, createTrainer);
router.post('/:id/assign-member', authorize('admin', 'manager'), [body('memberId').isMongoId()], validate, assignMemberToTrainer);
router.delete('/:id/assign-member/:memberId', authorize('admin', 'manager'), removeMemberFromTrainer);
router.route('/:id').put(authorize('admin', 'manager'), trainerValidation, validate, updateTrainer).delete(authorize('admin'), deleteTrainer);

export default router;
