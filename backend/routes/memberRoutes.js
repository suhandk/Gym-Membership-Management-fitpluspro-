import express from 'express';
import { body } from 'express-validator';
import {
  createMember,
  deleteMember,
  getMemberById,
  getMemberQrCode,
  getMembers,
  renewMembership,
  updateMember
} from '../controllers/memberController.js';
import { authorize, protect } from '../middleware/authMiddleware.js';
import { tenantScope } from '../middleware/tenantMiddleware.js';
import { validate } from '../middleware/validate.js';

const router = express.Router();
const memberValidation = [
  body('fullName').trim().isLength({ min: 2 }),
  body('age').isInt({ min: 14, max: 90 }),
  body('gender').isIn(['Male', 'Female', 'Other']),
  body('phoneNumber').matches(/^[6-9]\d{9}$/),
  body('email').isEmail().normalizeEmail(),
  body('address').trim().notEmpty().withMessage('Address is required'),
  body('height').isFloat({ min: 120, max: 230 }),
  body('weight').isFloat({ min: 30, max: 250 }),
  body('membershipPlan').isMongoId(),
  body('emergencyContact.name').trim().notEmpty().withMessage('Emergency contact name is required'),
  body('emergencyContact.phone').matches(/^[6-9]\d{9}$/).withMessage('Enter a valid emergency phone number'),
  body('membershipStartDate').isISO8601(),
  body('membershipEndDate').isISO8601()
];

router.use(protect, tenantScope);
router.route('/').get(getMembers).post(memberValidation, validate, createMember);
router.get('/:id/qr', getMemberQrCode);
router.post('/:id/renew', authorize('admin', 'manager'), renewMembership);
router.route('/:id').get(getMemberById).put(memberValidation, validate, updateMember).delete(authorize('admin'), deleteMember);

export default router;
