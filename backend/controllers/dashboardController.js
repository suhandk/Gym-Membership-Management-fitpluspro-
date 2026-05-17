import Attendance from '../models/Attendance.js';
import Member from '../models/Member.js';
import Payment from '../models/Payment.js';
import Trainer from '../models/Trainer.js';

export const dashboardSummary = async (req, res, next) => {
  try {
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const todayStart = new Date(now);
    todayStart.setHours(0, 0, 0, 0);
    const [
      totalMembers,
      activeMembers,
      expiredMemberships,
      totalTrainers,
      monthlyRevenueAgg,
      todayAttendance,
      recentMembers,
      recentPayments,
      liveAttendance
    ] = await Promise.all([
      Member.countDocuments(req.tenantFilter),
      Member.countDocuments({ ...req.tenantFilter, membershipStatus: 'Active', membershipEndDate: { $gte: now } }),
      Member.countDocuments({ ...req.tenantFilter, $or: [{ membershipStatus: 'Expired' }, { membershipEndDate: { $lt: now } }] }),
      Trainer.countDocuments(req.tenantFilter),
      Payment.aggregate([
        { $match: { ...req.tenantFilter, paymentStatus: 'Paid', paymentDate: { $gte: monthStart } } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]),
      Attendance.countDocuments({ ...req.tenantFilter, attendanceDate: { $gte: todayStart } }),
      Member.find(req.tenantFilter).sort({ updatedAt: -1 }).limit(6).populate('membershipPlan', 'planName'),
      Payment.find(req.tenantFilter).sort({ updatedAt: -1 }).limit(6).populate('memberId', 'fullName'),
      Attendance.find({ ...req.tenantFilter, checkOutTime: { $exists: false } }).sort({ updatedAt: -1 }).limit(10).populate('memberId', 'fullName phoneNumber')
    ]);

    const paymentActivities = recentPayments.map((payment) => ({
      id: payment._id,
      type: 'payment',
      title: `${payment.paymentStatus} payment`,
      description: payment.memberId?.fullName || 'Deleted member record',
      amount: payment.amount,
      timestamp: payment.updatedAt
    }));
    const memberActivities = recentMembers.map((member) => ({
      id: member._id,
      type: 'member',
      title: member.membershipStatus === 'Active' ? 'Member updated' : `${member.membershipStatus} membership`,
      description: `${member.fullName} • ${member.membershipPlan?.planName || 'No plan'}`,
      timestamp: member.updatedAt
    }));
    const attendanceActivities = liveAttendance.map((record) => ({
      id: record._id,
      type: 'attendance',
      title: 'Live check-in',
      description: `${record.memberId?.fullName || 'Deleted member record'} is inside the gym`,
      timestamp: record.updatedAt
    }));
    const recentActivity = [...paymentActivities, ...memberActivities, ...attendanceActivities]
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, 8);

    res.json({
      stats: {
        totalMembers,
        activeMembers,
        expiredMemberships,
        totalTrainers,
        monthlyRevenue: monthlyRevenueAgg[0]?.total || 0,
        todayAttendance
      },
      recentMembers,
      recentPayments,
      liveAttendance,
      recentActivity
    });
  } catch (error) {
    next(error);
  }
};

export const analytics = async (req, res, next) => {
  try {
    const revenue = await Payment.aggregate([
      { $match: { ...req.tenantFilter, paymentStatus: 'Paid' } },
      {
        $group: {
          _id: { year: { $year: '$paymentDate' }, month: { $month: '$paymentDate' } },
          revenue: { $sum: '$amount' }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $limit: 12 }
    ]);

    const memberships = await Member.aggregate([
      { $match: req.tenantFilter },
      { $lookup: { from: 'membershipplans', localField: 'membershipPlan', foreignField: '_id', as: 'plan' } },
      { $unwind: '$plan' },
      { $group: { _id: '$plan.planName', value: { $sum: 1 } } },
      { $sort: { value: -1 } }
    ]);

    const attendanceTrend = await Attendance.aggregate([
      { $match: req.tenantFilter },
      {
        $group: {
          _id: {
            y: { $year: '$attendanceDate' },
            m: { $month: '$attendanceDate' },
            d: { $dayOfMonth: '$attendanceDate' }
          },
          visits: { $sum: 1 },
          avgDuration: { $avg: '$workoutDuration' }
        }
      },
      { $sort: { '_id.y': -1, '_id.m': -1, '_id.d': -1 } },
      { $limit: 14 }
    ]);

    const status = await Member.aggregate([{ $match: req.tenantFilter }, { $group: { _id: '$membershipStatus', value: { $sum: 1 } } }]);

    res.json({
      revenue: revenue.map((item) => ({
        label: `${item._id.month}/${item._id.year}`,
        revenue: item.revenue
      })),
      memberships: memberships.map((item) => ({ name: item._id, value: item.value })),
      attendanceTrend: attendanceTrend
        .map((item) => ({
          date: `${item._id.d}/${item._id.m}`,
          visits: item.visits,
          avgDuration: Math.round(item.avgDuration || 0)
        }))
        .reverse(),
      status: status.map((item) => ({ name: item._id, value: item.value }))
    });
  } catch (error) {
    next(error);
  }
};
