import AdminUser from '../models/AdminUser.js';
import Gym from '../models/Gym.js';
import MembershipPlan from '../models/MembershipPlan.js';
import { signToken } from '../utils/jwt.js';

const defaultMembershipPlans = [
  {
    planName: 'Basic',
    durationMonths: 1,
    price: 1499,
    features: ['Gym floor access', 'Locker access'],
    accessType: 'Gym Floor',
    discount: 0
  },
  {
    planName: 'Standard',
    durationMonths: 3,
    price: 3999,
    features: ['Gym floor access', 'Group classes', 'Diet consultation'],
    accessType: 'All Access',
    discount: 5
  },
  {
    planName: 'Premium',
    durationMonths: 6,
    price: 7499,
    features: ['All access', 'Steam room', 'Nutrition review'],
    accessType: 'Luxury Club',
    discount: 10
  },
  {
    planName: 'Elite Personal Training',
    durationMonths: 12,
    price: 21999,
    features: ['Dedicated trainer', 'Weekly progress review', 'Custom meal plan'],
    accessType: 'Personal Training',
    discount: 12
  }
];

const buildAuthResponse = (user) => ({
  token: signToken(user),
  user: { id: user._id, username: user.username, gym_id: user.gym_id, role: user.role, lastLogin: user.lastLogin }
});

const generateGymId = async () => {
  const count = await Gym.countDocuments();
  let next = count + 1;
  while (true) {
    const gym_id = `gym${String(next).padStart(3, '0')}`;
    const exists = await Gym.exists({ gym_id });
    if (!exists) return gym_id;
    next += 1;
  }
};

export const register = async (req, res, next) => {
  try {
    const { username, password, gymName, ownerName, email, phone, address } = req.body;
    const gym_id = await generateGymId();
    const existingUser = await AdminUser.findOne({ username, gym_id });
    if (existingUser) {
      res.status(409);
      throw new Error('Username already exists');
    }

    await Gym.create({ gym_id, gymName, ownerName, email, phone, address });
    await MembershipPlan.insertMany(defaultMembershipPlans.map((plan) => ({ ...plan, gym_id })));
    const user = await AdminUser.create({
      gym_id,
      username,
      passwordHash: await AdminUser.hashPassword(password),
      role: 'admin'
    });

    res.status(201).json(buildAuthResponse(user));
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { username, password, gym_id } = req.body;
    const user = await AdminUser.findOne({ username, gym_id });

    if (!user || !(await user.matchPassword(password))) {
      res.status(401);
      throw new Error('Invalid username or password');
    }

    user.lastLogin = new Date();
    await user.save();

    res.json(buildAuthResponse(user));
  } catch (error) {
    next(error);
  }
};

export const me = (req, res) => {
  res.json({ user: req.user });
};
