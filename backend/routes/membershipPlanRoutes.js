import express from 'express';
import {
  createMembershipPlan,
  deleteMembershipPlan,
  getMembershipPlans,
  updateMembershipPlan
} from '../controllers/membershipPlanController.js';
import { authorize, protect } from '../middleware/authMiddleware.js';
import { tenantScope } from '../middleware/tenantMiddleware.js';

const router = express.Router();

router.use(protect, tenantScope);
router.route('/').get(getMembershipPlans).post(authorize('admin'), createMembershipPlan);
router.route('/:id').put(authorize('admin'), updateMembershipPlan).delete(authorize('admin'), deleteMembershipPlan);

export default router;
