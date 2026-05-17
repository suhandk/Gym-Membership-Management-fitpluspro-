import express from 'express';
import { body } from 'express-validator';
import {
  createPayment,
  deletePayment,
  dueAlerts,
  exportPaymentsCsv,
  getPayments,
  invoicePdf,
  simulateEmailReminder,
  updatePaymentStatus,
  updatePayment
} from '../controllers/paymentController.js';
import { protect } from '../middleware/authMiddleware.js';
import { tenantScope } from '../middleware/tenantMiddleware.js';
import { validate } from '../middleware/validate.js';

const router = express.Router();
const paymentValidation = [
  body('memberId').isMongoId(),
  body('amount').isFloat({ min: 0 }),
  body('paymentMethod').isIn(['UPI', 'Cash', 'Card', 'Net Banking']),
  body('paymentStatus').optional().isIn(['Paid', 'Pending', 'Failed', 'Refund']),
  body('nextDueDate').isISO8601()
];

router.use(protect, tenantScope);
router.get('/due-alerts', dueAlerts);
router.get('/export/csv', exportPaymentsCsv);
router.post('/reminders/:memberId', simulateEmailReminder);
router.get('/:id/invoice', invoicePdf);
router.patch('/:id/status', [body('paymentStatus').isIn(['Paid', 'Pending', 'Failed', 'Refund'])], validate, updatePaymentStatus);
router.route('/').get(getPayments).post(paymentValidation, validate, createPayment);
router.route('/:id').put(paymentValidation, validate, updatePayment).delete(deletePayment);

export default router;
