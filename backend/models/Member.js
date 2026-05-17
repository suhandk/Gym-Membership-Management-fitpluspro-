import mongoose from 'mongoose';

const memberSchema = new mongoose.Schema(
  {
    gym_id: { type: String, required: true, index: true, trim: true },
    fullName: { type: String, required: true, trim: true, minlength: 2 },
    age: { type: Number, required: true, min: 14, max: 90 },
    gender: { type: String, required: true, enum: ['Male', 'Female', 'Other'] },
    phoneNumber: { type: String, required: true, match: [/^[6-9]\d{9}$/, 'Enter a valid Indian phone number'] },
    email: { type: String, required: true, lowercase: true, trim: true },
    address: { type: String, required: true, trim: true },
    height: { type: Number, required: true, min: 120, max: 230 },
    weight: { type: Number, required: true, min: 30, max: 250 },
    bmi: { type: Number },
    joinDate: { type: Date, default: Date.now },
    membershipPlan: { type: mongoose.Schema.Types.ObjectId, ref: 'MembershipPlan', required: true },
    trainerAssigned: { type: mongoose.Schema.Types.ObjectId, ref: 'Trainer' },
    emergencyContact: {
      name: { type: String, required: true, trim: true },
      phone: { type: String, required: true, match: [/^[6-9]\d{9}$/, 'Enter a valid emergency phone number'] },
      relationship: { type: String, default: 'Family' }
    },
    profilePhoto: { type: String, default: '' },
    membershipStatus: { type: String, enum: ['Active', 'Expired', 'Frozen'], default: 'Active' },
    membershipStartDate: { type: Date, required: true },
    membershipEndDate: { type: Date, required: true }
  },
  { timestamps: true }
);

memberSchema.index({ gym_id: 1, email: 1 }, { unique: true });
memberSchema.index({ gym_id: 1, phoneNumber: 1 }, { unique: true });
memberSchema.index({ fullName: 'text', email: 'text', phoneNumber: 'text' });

memberSchema.pre('validate', function calculateBmi(next) {
  if (this.height && this.weight) {
    const heightInMeters = this.height / 100;
    this.bmi = Number((this.weight / (heightInMeters * heightInMeters)).toFixed(1));
  }
  if (this.membershipEndDate && this.membershipEndDate < new Date()) {
    this.membershipStatus = 'Expired';
  }
  next();
});

export default mongoose.model('Member', memberSchema);
