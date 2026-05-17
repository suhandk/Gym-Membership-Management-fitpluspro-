import mongoose from 'mongoose';

const membershipPlanSchema = new mongoose.Schema(
  {
    gym_id: { type: String, required: true, index: true, trim: true },
    planName: { type: String, required: true, trim: true },
    durationMonths: { type: Number, required: true, min: 1 },
    price: { type: Number, required: true, min: 0 },
    features: [{ type: String, trim: true }],
    accessType: {
      type: String,
      enum: ['Gym Floor', 'All Access', 'Personal Training', 'Luxury Club'],
      default: 'Gym Floor'
    },
    discount: { type: Number, min: 0, max: 80, default: 0 }
  },
  { timestamps: true }
);

membershipPlanSchema.index({ gym_id: 1, planName: 1 }, { unique: true });

export default mongoose.model('MembershipPlan', membershipPlanSchema);
