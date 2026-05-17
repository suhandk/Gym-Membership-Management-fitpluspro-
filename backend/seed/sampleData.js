const firstNames = [
  'Aarav', 'Vivaan', 'Aditya', 'Arjun', 'Sai', 'Reyansh', 'Krishna', 'Ishaan', 'Shaurya', 'Atharv',
  'Ananya', 'Diya', 'Ira', 'Myra', 'Aadhya', 'Kiara', 'Saanvi', 'Avni', 'Meera', 'Tara',
  'Rohan', 'Kabir', 'Karan', 'Nikhil', 'Rahul', 'Siddharth', 'Varun', 'Yash', 'Dev', 'Ritvik',
  'Priya', 'Neha', 'Pooja', 'Riya', 'Aisha', 'Sneha', 'Kavya', 'Nisha', 'Anika', 'Tanvi'
];

const lastNames = [
  'Sharma', 'Verma', 'Patel', 'Iyer', 'Nair', 'Reddy', 'Khan', 'Gupta', 'Mehta', 'Joshi',
  'Chopra', 'Kapoor', 'Bose', 'Menon', 'Malhotra', 'Desai', 'Rao', 'Singh', 'Agarwal', 'Kulkarni'
];

const areas = [
  'Koramangala, Bengaluru', 'Andheri West, Mumbai', 'Hitech City, Hyderabad', 'Anna Nagar, Chennai',
  'Salt Lake, Kolkata', 'Viman Nagar, Pune', 'Gomti Nagar, Lucknow', 'Saket, New Delhi',
  'Satellite, Ahmedabad', 'Civil Lines, Jaipur'
];

export const membershipPlans = [
  {
    planName: 'Basic',
    durationMonths: 1,
    price: 1499,
    features: ['Gym floor access', 'Locker access', 'Monthly body composition check'],
    accessType: 'Gym Floor',
    discount: 0
  },
  {
    planName: 'Standard',
    durationMonths: 3,
    price: 3999,
    features: ['Gym floor access', 'Group classes', 'Diet consultation', 'Locker access'],
    accessType: 'All Access',
    discount: 5
  },
  {
    planName: 'Premium',
    durationMonths: 6,
    price: 7499,
    features: ['All access', 'Steam room', 'Personal assessment', 'Nutrition review'],
    accessType: 'Luxury Club',
    discount: 10
  },
  {
    planName: 'Elite Personal Training',
    durationMonths: 12,
    price: 21999,
    features: ['Dedicated trainer', 'Weekly progress review', 'Custom meal plan', 'Priority support'],
    accessType: 'Personal Training',
    discount: 12
  }
];

export const trainers = [
  { trainerName: 'Raghav Sethi', specialization: 'Strength & Conditioning', experienceYears: 8, salary: 65000, phone: '9876501201', email: 'raghav.sethi@fitpulse.in' },
  { trainerName: 'Meenal Rao', specialization: 'Yoga & Mobility', experienceYears: 6, salary: 52000, phone: '9876501202', email: 'meenal.rao@fitpulse.in' },
  { trainerName: 'Armaan Khanna', specialization: 'HIIT & Fat Loss', experienceYears: 7, salary: 58000, phone: '9876501203', email: 'armaan.khanna@fitpulse.in' },
  { trainerName: 'Kavita Menon', specialization: 'Pilates & Rehab', experienceYears: 9, salary: 70000, phone: '9876501204', email: 'kavita.menon@fitpulse.in' },
  { trainerName: 'Imran Qureshi', specialization: 'Bodybuilding', experienceYears: 10, salary: 78000, phone: '9876501205', email: 'imran.qureshi@fitpulse.in' },
  { trainerName: 'Nisha Batra', specialization: 'Functional Training', experienceYears: 5, salary: 50000, phone: '9876501206', email: 'nisha.batra@fitpulse.in' },
  { trainerName: 'Vikram Desai', specialization: 'Athletic Performance', experienceYears: 11, salary: 82000, phone: '9876501207', email: 'vikram.desai@fitpulse.in' },
  { trainerName: 'Pallavi Shah', specialization: 'Zumba & Group Classes', experienceYears: 4, salary: 45000, phone: '9876501208', email: 'pallavi.shah@fitpulse.in' }
];

const paymentMethods = ['UPI', 'Cash', 'Card', 'Net Banking'];
const genders = ['Male', 'Female', 'Other'];

export const admins = [
  { username: 'admin', password: 'Admin@12345', role: 'admin' },
  { username: 'manager', password: 'Manager@123', role: 'manager' }
];

export const generateMembers = (planDocs, trainerDocs, count = 100) => {
  const members = [];
  const now = new Date();

  for (let index = 0; index < count; index += 1) {
    const firstName = firstNames[index % firstNames.length];
    const lastName = lastNames[(index * 7) % lastNames.length];
    const gender = genders[index % genders.length];
    const height = 152 + ((index * 3) % 44);
    const weight = 48 + ((index * 5) % 47);
    const plan = planDocs[index % planDocs.length];
    const trainer = trainerDocs[index % trainerDocs.length];
    const startOffset = 260 - ((index * 11) % 340);
    const membershipStartDate = new Date(now);
    membershipStartDate.setDate(now.getDate() - startOffset);
    const membershipEndDate = new Date(membershipStartDate);
    membershipEndDate.setMonth(membershipEndDate.getMonth() + plan.durationMonths);
    const expired = membershipEndDate < now || index % 9 === 0;
    if (index % 9 === 0) membershipEndDate.setDate(now.getDate() - (index % 23) - 1);

    members.push({
      fullName: `${firstName} ${lastName}`,
      age: 18 + ((index * 2) % 38),
      gender,
      phoneNumber: `9${String(100000000 + index * 9371).slice(0, 9)}`,
      email: `${firstName}.${lastName}.${index + 1}@example.in`.toLowerCase(),
      address: `${12 + index}, ${areas[index % areas.length]}`,
      height,
      weight,
      joinDate: membershipStartDate,
      membershipPlan: plan._id || plan.planName,
      trainerAssigned: trainer._id || trainer.trainerName,
      emergencyContact: {
        name: `${firstNames[(index + 3) % firstNames.length]} ${lastName}`,
        phone: `8${String(200000000 + index * 8123).slice(0, 9)}`,
        relationship: index % 2 === 0 ? 'Sibling' : 'Parent'
      },
      profilePhoto: `https://api.dicebear.com/8.x/thumbs/svg?seed=gym-member-${index + 1}`,
      membershipStatus: expired ? 'Expired' : index % 17 === 0 ? 'Frozen' : 'Active',
      membershipStartDate,
      membershipEndDate
    });
  }
  return members;
};

export const generatePayments = (memberDocs, planDocs) =>
  memberDocs.map((member, index) => {
    const plan = planDocs[index % planDocs.length];
    const amount = Math.round(plan.price - (plan.price * plan.discount) / 100);
    return {
      memberId: member._id || member.fullName,
      amount,
      paymentDate: member.membershipStartDate,
      paymentMethod: paymentMethods[index % paymentMethods.length],
      paymentStatus: index % 13 === 0 ? 'Pending' : 'Paid',
      nextDueDate: member.membershipEndDate
    };
  });

export const generateAttendance = (memberDocs, days = 45) => {
  const records = [];
  const now = new Date();
  memberDocs.forEach((member, index) => {
    for (let day = 0; day < days; day += 1) {
      if ((index + day) % 3 === 0 || (index + day) % 7 === 0) {
        const checkIn = new Date(now);
        checkIn.setDate(now.getDate() - day);
        checkIn.setHours(6 + ((index + day) % 13), (index * 7) % 60, 0, 0);
        const checkOut = new Date(checkIn);
        checkOut.setMinutes(checkIn.getMinutes() + 42 + ((index + day) % 72));
        const attendanceDate = new Date(checkIn);
        attendanceDate.setHours(0, 0, 0, 0);
        records.push({
          memberId: member._id || member.fullName,
          checkInTime: checkIn,
          checkOutTime: checkOut,
          attendanceDate,
          workoutDuration: Math.round((checkOut - checkIn) / 60000)
        });
      }
    }
  });
  return records;
};

export const buildPlainSampleData = () => {
  const gym_id = 'gym001';
  const members = generateMembers(membershipPlans, trainers, 100);
  return {
    database: 'gym_management_system',
    gym: {
      gym_id,
      gymName: 'FitPulse Elite Gym',
      ownerName: 'Aarav Mehta',
      email: 'owner@fitpulse.in',
      phone: '9876501199',
      address: 'Indiranagar, Bengaluru'
    },
    generatedAt: new Date().toISOString(),
    adminCredentials: admins.map(({ password, ...admin }) => ({ ...admin, demoPassword: password })),
    membershipPlans: membershipPlans.map((plan) => ({ ...plan, gym_id })),
    trainers: trainers.map((trainer) => ({ ...trainer, gym_id })),
    members: members.map((member) => ({ ...member, gym_id })),
    payments: generatePayments(members, membershipPlans).map((payment) => ({ ...payment, gym_id })),
    attendance: generateAttendance(members, 10).map((attendance) => ({ ...attendance, gym_id }))
  };
};
