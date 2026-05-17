import express from 'express';
import { analytics, dashboardSummary } from '../controllers/dashboardController.js';
import { protect } from '../middleware/authMiddleware.js';
import { tenantScope } from '../middleware/tenantMiddleware.js';

const router = express.Router();

router.use(protect, tenantScope);
router.get('/summary', dashboardSummary);
router.get('/analytics', analytics);

export default router;
