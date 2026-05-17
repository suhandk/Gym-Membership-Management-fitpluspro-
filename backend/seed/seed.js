import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import AdminUser from '../models/AdminUser.js';
import Attendance from '../models/Attendance.js';
import Gym from '../models/Gym.js';
import Member from '../models/Member.js';
import MembershipPlan from '../models/MembershipPlan.js';
import Payment from '../models/Payment.js';
import Trainer from '../models/Trainer.js';
import { admins, generateAttendance, generateMembers, generatePayments, membershipPlans, trainers } from './sampleData.js';

dotenv.config();
await connectDB();

const seed = async () => {
  await Promise.all([
    AdminUser.deleteMany({}),
    Attendance.deleteMany({}),
    Gym.deleteMany({}),
    Member.deleteMany({}),
    MembershipPlan.deleteMany({}),
    Payment.deleteMany({}),
    Trainer.deleteMany({})
  ]);
  await Promise.all([
    AdminUser.syncIndexes(),
    Gym.syncIndexes(),
    Member.syncIndexes(),
    MembershipPlan.syncIndexes(),
    Trainer.syncIndexes(),
    Attendance.syncIndexes(),
    Payment.syncIndexes()
  ]);

  const gym = await Gym.create({
    gym_id: 'gym001',
    gymName: 'FitPulse Elite Gym',
    ownerName: 'Aarav Mehta',
    email: 'owner@fitpulse.in',
    phone: '9876501199',
    address: 'Indiranagar, Bengaluru'
  });
  const gym_id = gym.gym_id;

  const planDocs = await MembershipPlan.insertMany(membershipPlans.map((plan) => ({ ...plan, gym_id })));
  const trainerDocs = await Trainer.insertMany(trainers.map((trainer) => ({ ...trainer, gym_id })));
  const members = generateMembers(planDocs, trainerDocs, 100).map((member) => ({ ...member, gym_id }));
  const memberDocs = await Member.insertMany(members);

  for (let index = 0; index < memberDocs.length; index += 1) {
    const trainer = trainerDocs[index % trainerDocs.length];
    trainer.assignedMembers.push(memberDocs[index]._id);
  }
  await Promise.all(trainerDocs.map((trainer) => trainer.save()));

  await Payment.insertMany(generatePayments(memberDocs, planDocs).map((payment) => ({ ...payment, gym_id })));
  await Attendance.insertMany(generateAttendance(memberDocs, 45).map((attendance) => ({ ...attendance, gym_id })));

  const adminDocs = await Promise.all(
    admins.map(async (admin) =>
      AdminUser.create({
        gym_id,
        username: admin.username,
        passwordHash: await AdminUser.hashPassword(admin.password),
        role: admin.role
      })
    )
  );

  console.log(`Seed complete for ${gym_id}: ${memberDocs.length} members, ${trainerDocs.length} trainers, ${adminDocs.length} admin users.`);
  console.log('Demo login: gym001 / admin / Admin@12345');
};

seed()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.connection.close();
  });
