import { createObjectCsvStringifier } from 'csv-writer';
import PDFDocument from 'pdfkit';
import Member from '../models/Member.js';
import Payment from '../models/Payment.js';

export const getPayments = async (req, res, next) => {
  try {
    const filters = { ...req.tenantFilter };
    if (req.query.status) filters.paymentStatus = req.query.status;
    if (req.query.memberId) filters.memberId = req.query.memberId;
    const allowedSortFields = ['updatedAt', 'createdAt', 'paymentDate', 'nextDueDate', 'amount'];
    const sortBy = allowedSortFields.includes(req.query.sortBy) ? req.query.sortBy : 'updatedAt';
    const sortOrder = req.query.sortOrder === 'asc' ? 1 : -1;
    const payments = await Payment.find(filters)
      .populate('memberId', 'fullName phoneNumber email membershipStatus')
      .sort({ [sortBy]: sortOrder })
      .limit(Number(req.query.limit || 200));
    res.json(payments);
  } catch (error) {
    next(error);
  }
};

export const updatePaymentStatus = async (req, res, next) => {
  try {
    const payment = await Payment.findOneAndUpdate(
      { _id: req.params.id, ...req.tenantFilter },
      { paymentStatus: req.body.paymentStatus },
      { new: true, runValidators: true }
    ).populate('memberId', 'fullName phoneNumber email membershipStatus');
    if (!payment) {
      res.status(404);
      throw new Error('Payment not found');
    }
    res.json(payment);
  } catch (error) {
    next(error);
  }
};

export const createPayment = async (req, res, next) => {
  try {
    const member = await Member.findOne({ _id: req.body.memberId, ...req.tenantFilter });
    if (!member) {
      res.status(404);
      throw new Error('Member not found for this gym');
    }
    const payment = await Payment.create({ ...req.body, gym_id: req.user.gym_id });
    res.status(201).json(await payment.populate('memberId', 'fullName phoneNumber email'));
  } catch (error) {
    next(error);
  }
};

export const updatePayment = async (req, res, next) => {
  try {
    if (req.body.memberId) {
      const member = await Member.findOne({ _id: req.body.memberId, ...req.tenantFilter });
      if (!member) {
        res.status(404);
        throw new Error('Member not found for this gym');
      }
    }
    const payment = await Payment.findOneAndUpdate({ _id: req.params.id, ...req.tenantFilter }, req.body, { new: true, runValidators: true });
    if (!payment) {
      res.status(404);
      throw new Error('Payment not found');
    }
    res.json(await payment.populate('memberId', 'fullName phoneNumber email'));
  } catch (error) {
    next(error);
  }
};

export const deletePayment = async (req, res, next) => {
  try {
    const payment = await Payment.findOneAndDelete({ _id: req.params.id, ...req.tenantFilter });
    if (!payment) {
      res.status(404);
      throw new Error('Payment not found');
    }
    res.json({ message: 'Payment deleted successfully' });
  } catch (error) {
    next(error);
  }
};

export const dueAlerts = async (req, res, next) => {
  try {
    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 7);
    const dueMembers = await Member.find({
      membershipEndDate: { $lte: nextWeek },
      membershipStatus: { $ne: 'Frozen' },
      ...req.tenantFilter
    }).populate('membershipPlan', 'planName price');
    res.json(dueMembers);
  } catch (error) {
    next(error);
  }
};

export const exportPaymentsCsv = async (req, res, next) => {
  try {
    const payments = await Payment.find(req.tenantFilter).populate('memberId', 'fullName email phoneNumber').sort({ paymentDate: -1 });
    const csv = createObjectCsvStringifier({
      header: [
        { id: 'member', title: 'Member' },
        { id: 'email', title: 'Email' },
        { id: 'amount', title: 'Amount' },
        { id: 'method', title: 'Method' },
        { id: 'status', title: 'Status' },
        { id: 'paymentDate', title: 'Payment Date' },
        { id: 'nextDueDate', title: 'Next Due Date' }
      ]
    });
    const records = payments.map((payment) => ({
      member: payment.memberId?.fullName || 'Deleted member',
      email: payment.memberId?.email || '',
      amount: payment.amount,
      method: payment.paymentMethod,
      status: payment.paymentStatus,
      paymentDate: payment.paymentDate.toISOString(),
      nextDueDate: payment.nextDueDate.toISOString()
    }));
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="payments.csv"');
    res.send(csv.getHeaderString() + csv.stringifyRecords(records));
  } catch (error) {
    next(error);
  }
};

export const invoicePdf = async (req, res, next) => {
  try {
    const payment = await Payment.findOne({ _id: req.params.id, ...req.tenantFilter }).populate('memberId', 'fullName email phoneNumber');
    if (!payment) {
      res.status(404);
      throw new Error('Payment not found');
    }

    const doc = new PDFDocument({ margin: 48 });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="invoice-${payment._id}.pdf"`);
    doc.pipe(res);
    doc.fontSize(22).text('Gym Membership Invoice', { align: 'center' });
    doc.moveDown();
    doc.fontSize(12).text(`Invoice ID: ${payment._id}`);
    doc.text(`Member: ${payment.memberId.fullName}`);
    doc.text(`Email: ${payment.memberId.email}`);
    doc.text(`Phone: ${payment.memberId.phoneNumber}`);
    doc.text(`Amount: INR ${payment.amount}`);
    doc.text(`Method: ${payment.paymentMethod}`);
    doc.text(`Status: ${payment.paymentStatus}`);
    doc.text(`Payment Date: ${payment.paymentDate.toDateString()}`);
    doc.text(`Next Due Date: ${payment.nextDueDate.toDateString()}`);
    doc.moveDown().fontSize(10).text('This is a system-generated invoice for DBMS project demonstration.');
    doc.end();
  } catch (error) {
    next(error);
  }
};

export const simulateEmailReminder = async (req, res, next) => {
  try {
    const member = await Member.findOne({ _id: req.params.memberId, ...req.tenantFilter });
    if (!member) {
      res.status(404);
      throw new Error('Member not found');
    }
    res.json({
      sent: true,
      to: member.email,
      subject: 'Membership renewal reminder',
      preview: `Dear ${member.fullName}, your gym membership is due on ${member.membershipEndDate.toDateString()}.`
    });
  } catch (error) {
    next(error);
  }
};
