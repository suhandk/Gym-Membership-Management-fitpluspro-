import QRCode from 'qrcode';
import Member from '../models/Member.js';
import Payment from '../models/Payment.js';
import MembershipPlan from '../models/MembershipPlan.js';
import Trainer from '../models/Trainer.js';
import { addMonths } from '../utils/dates.js';

const buildMemberQuery = (query) => {
  const filters = {};
  if (query.gym_id) filters.gym_id = query.gym_id;
  if (query.status) filters.membershipStatus = query.status;
  if (query.gender) filters.gender = query.gender;
  if (query.plan) filters.membershipPlan = query.plan;
  if (query.search) filters.$text = { $search: query.search };
  return filters;
};

const buildSort = (query, fallback = { updatedAt: -1 }) => {
  const allowed = ['updatedAt', 'createdAt', 'joinDate', 'membershipEndDate'];
  const sortBy = allowed.includes(query.sortBy) ? query.sortBy : Object.keys(fallback)[0];
  const sortOrder = query.sortOrder === 'asc' ? 1 : -1;
  return { [sortBy]: sortOrder };
};

const validateTenantReferences = async (payload, tenantFilter) => {
  if (payload.membershipPlan) {
    const plan = await MembershipPlan.exists({ _id: payload.membershipPlan, ...tenantFilter });
    if (!plan) {
      const error = new Error('Membership plan does not belong to this gym');
      error.statusCode = 400;
      throw error;
    }
  }
  if (payload.trainerAssigned) {
    const trainer = await Trainer.exists({ _id: payload.trainerAssigned, ...tenantFilter });
    if (!trainer) {
      const error = new Error('Trainer does not belong to this gym');
      error.statusCode = 400;
      throw error;
    }
  }
};

export const getMembers = async (req, res, next) => {
  try {
    const page = Number(req.query.page || 1);
    const limit = Number(req.query.limit || 20);
    const filters = { ...buildMemberQuery(req.query), ...req.tenantFilter };
    const [members, total] = await Promise.all([
      Member.find(filters)
        .populate('membershipPlan', 'planName price durationMonths')
        .populate('trainerAssigned', 'trainerName specialization')
        .sort(buildSort(req.query))
        .skip((page - 1) * limit)
        .limit(limit),
      Member.countDocuments(filters)
    ]);
    res.json({ members, total, page, pages: Math.ceil(total / limit) });
  } catch (error) {
    next(error);
  }
};

export const getMemberById = async (req, res, next) => {
  try {
    const member = await Member.findOne({ _id: req.params.id, ...req.tenantFilter })
      .populate('membershipPlan')
      .populate('trainerAssigned', 'trainerName specialization email phone');
    if (!member) {
      res.status(404);
      throw new Error('Member not found');
    }
    res.json(member);
  } catch (error) {
    next(error);
  }
};

export const createMember = async (req, res, next) => {
  try {
    await validateTenantReferences(req.body, req.tenantFilter);
    const member = await Member.create({ ...req.body, gym_id: req.user.gym_id });
    res.status(201).json(await member.populate(['membershipPlan', 'trainerAssigned']));
  } catch (error) {
    next(error);
  }
};

export const updateMember = async (req, res, next) => {
  try {
    const member = await Member.findOne({ _id: req.params.id, ...req.tenantFilter });
    if (!member) {
      res.status(404);
      throw new Error('Member not found');
    }
    await validateTenantReferences(req.body, req.tenantFilter);
    Object.assign(member, req.body);
    await member.save();
    res.json(await member.populate(['membershipPlan', 'trainerAssigned']));
  } catch (error) {
    next(error);
  }
};

export const deleteMember = async (req, res, next) => {
  try {
    const member = await Member.findOneAndDelete({ _id: req.params.id, ...req.tenantFilter });
    if (!member) {
      res.status(404);
      throw new Error('Member not found');
    }
    res.json({ message: 'Member deleted successfully' });
  } catch (error) {
    next(error);
  }
};

export const renewMembership = async (req, res, next) => {
  try {
    const member = await Member.findOne({ _id: req.params.id, ...req.tenantFilter }).populate('membershipPlan');
    if (!member) {
      res.status(404);
      throw new Error('Member not found');
    }

    const plan = req.body.planId ? await MembershipPlan.findOne({ _id: req.body.planId, ...req.tenantFilter }) : member.membershipPlan;
    const start = new Date();
    const end = addMonths(start, plan.durationMonths);
    member.membershipPlan = plan._id;
    member.membershipStartDate = start;
    member.membershipEndDate = end;
    member.membershipStatus = 'Active';
    await member.save();

    const amount = req.body.amount || Math.round(plan.price - (plan.price * plan.discount) / 100);
    await Payment.create({
      memberId: member._id,
      gym_id: req.user.gym_id,
      amount,
      paymentDate: new Date(),
      paymentMethod: req.body.paymentMethod || 'UPI',
      paymentStatus: 'Paid',
      nextDueDate: end
    });

    res.json(await member.populate(['membershipPlan', 'trainerAssigned']));
  } catch (error) {
    next(error);
  }
};

export const getMemberQrCode = async (req, res, next) => {
  try {
    const member = await Member.findOne({ _id: req.params.id, ...req.tenantFilter });
    if (!member) {
      res.status(404);
      throw new Error('Member not found');
    }
    const qrPayload = JSON.stringify({ memberId: member._id, fullName: member.fullName, checkIn: true });
    const qr = await QRCode.toDataURL(qrPayload);
    res.json({ qr });
  } catch (error) {
    next(error);
  }
};
