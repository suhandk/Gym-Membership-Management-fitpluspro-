import mongoose from 'mongoose';

const gymSchema = new mongoose.Schema(
  {
    gym_id: { type: String, required: true, unique: true, trim: true },
    gymName: { type: String, required: true, trim: true },
    ownerName: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, required: true, match: [/^[6-9]\d{9}$/, 'Enter a valid Indian phone number'] },
    address: { type: String, required: true, trim: true },
    status: { type: String, enum: ['Active', 'Suspended'], default: 'Active' }
  },
  { timestamps: true }
);

export default mongoose.model('Gym', gymSchema);
