import MembershipPlan from '../models/MembershipPlan.js';

export const getMembershipPlans = async (req, res, next) => {
  try {
    res.json(await MembershipPlan.find(req.tenantFilter).sort({ price: 1 }));
  } catch (error) {
    next(error);
  }
};

export const createMembershipPlan = async (req, res, next) => {
  try {
    res.status(201).json(await MembershipPlan.create({ ...req.body, gym_id: req.user.gym_id }));
  } catch (error) {
    next(error);
  }
};

export const updateMembershipPlan = async (req, res, next) => {
  try {
    const plan = await MembershipPlan.findOneAndUpdate({ _id: req.params.id, ...req.tenantFilter }, req.body, { new: true, runValidators: true });
    if (!plan) {
      res.status(404);
      throw new Error('Plan not found');
    }
    res.json(plan);
  } catch (error) {
    next(error);
  }
};

export const deleteMembershipPlan = async (req, res, next) => {
  try {
    const plan = await MembershipPlan.findOneAndDelete({ _id: req.params.id, ...req.tenantFilter });
    if (!plan) {
      res.status(404);
      throw new Error('Plan not found');
    }
    res.json({ message: 'Plan deleted successfully' });
  } catch (error) {
    next(error);
  }
};
