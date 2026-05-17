import express from 'express';
import { body } from 'express-validator';
import { checkIn, checkOut, createAttendance, deleteAttendance, getAttendance } from '../controllers/attendanceController.js';
import { protect } from '../middleware/authMiddleware.js';
import { tenantScope } from '../middleware/tenantMiddleware.js';
import { validate } from '../middleware/validate.js';

const router = express.Router();

router.use(protect, tenantScope);
router.route('/').get(getAttendance).post([body('memberId').isMongoId()], validate, createAttendance);
router.post('/check-in', [body('memberId').isMongoId()], validate, checkIn);
router.patch('/:id/check-out', checkOut);
router.delete('/:id', deleteAttendance);

export default router;
