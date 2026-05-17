import Attendance from '../models/Attendance.js';
import Member from '../models/Member.js';
import { startOfDay } from '../utils/dates.js';

export const getAttendance = async (req, res, next) => {
  try {
    const filters = { ...req.tenantFilter };
    if (req.query.memberId) filters.memberId = req.query.memberId;
    if (req.query.date) {
      const dayStart = startOfDay(req.query.date);
      const dayEnd = new Date(dayStart);
      dayEnd.setDate(dayEnd.getDate() + 1);
      filters.attendanceDate = { $gte: dayStart, $lt: dayEnd };
    }
    const allowedSortFields = ['updatedAt', 'createdAt', 'checkInTime', 'checkOutTime', 'attendanceDate'];
    const sortBy = allowedSortFields.includes(req.query.sortBy) ? req.query.sortBy : 'updatedAt';
    const sortOrder = req.query.sortOrder === 'asc' ? 1 : -1;
    const attendance = await Attendance.find(filters)
      .populate('memberId', 'fullName phoneNumber membershipStatus profilePhoto')
      .sort({ [sortBy]: sortOrder })
      .limit(Number(req.query.limit || 100));
    res.json(attendance);
  } catch (error) {
    next(error);
  }
};

export const createAttendance = async (req, res, next) => {
  try {
    const member = await Member.findOne({ _id: req.body.memberId, ...req.tenantFilter });
    if (!member) {
      res.status(404);
      throw new Error('Member not found for this gym');
    }
    const attendance = await Attendance.create({ ...req.body, gym_id: req.user.gym_id });
    res.status(201).json(await attendance.populate('memberId', 'fullName phoneNumber membershipStatus'));
  } catch (error) {
    next(error);
  }
};

export const checkIn = async (req, res, next) => {
  try {
    const member = await Member.findOne({ _id: req.body.memberId, ...req.tenantFilter });
    if (!member) {
      res.status(404);
      throw new Error('Member not found');
    }
    if (member.membershipStatus !== 'Active') {
      res.status(400);
      throw new Error('Cannot check in an inactive or expired member');
    }

    const today = startOfDay();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const existingOpen = await Attendance.findOne({
      ...req.tenantFilter,
      memberId: member._id,
      gym_id: req.user.gym_id,
      checkOutTime: { $exists: false },
      attendanceDate: { $gte: today, $lt: tomorrow }
    });

    if (existingOpen) return res.json(await existingOpen.populate('memberId', 'fullName phoneNumber membershipStatus'));

    const attendance = await Attendance.create({
      gym_id: req.user.gym_id,
      memberId: member._id,
      checkInTime: new Date(),
      attendanceDate: today
    });
    res.status(201).json(await attendance.populate('memberId', 'fullName phoneNumber membershipStatus'));
  } catch (error) {
    next(error);
  }
};

export const checkOut = async (req, res, next) => {
  try {
    const attendance = await Attendance.findOne({ _id: req.params.id, ...req.tenantFilter });
    if (!attendance) {
      res.status(404);
      throw new Error('Attendance record not found');
    }
    attendance.checkOutTime = new Date();
    await attendance.save();
    res.json(await attendance.populate('memberId', 'fullName phoneNumber membershipStatus'));
  } catch (error) {
    next(error);
  }
};

export const deleteAttendance = async (req, res, next) => {
  try {
    const attendance = await Attendance.findOneAndDelete({ _id: req.params.id, ...req.tenantFilter });
    if (!attendance) {
      res.status(404);
      throw new Error('Attendance record not found');
    }
    res.json({ message: 'Attendance deleted successfully' });
  } catch (error) {
    next(error);
  }
};
