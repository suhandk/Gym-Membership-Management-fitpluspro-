import mongoose from 'mongoose';

const trainerSchema = new mongoose.Schema(
  {
    gym_id: { type: String, required: true, index: true, trim: true },
    trainerName: { type: String, required: true, trim: true },
    specialization: { type: String, required: true, trim: true },
    experienceYears: { type: Number, required: true, min: 0, max: 40 },
    salary: { type: Number, required: true, min: 0 },
    phone: { type: String, required: true, match: [/^[6-9]\d{9}$/, 'Enter a valid Indian phone number'] },
    email: { type: String, required: true, lowercase: true, trim: true },
    assignedMembers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Member' }]
  },
  { timestamps: true }
);

trainerSchema.index({ gym_id: 1, email: 1 }, { unique: true });
trainerSchema.index({ gym_id: 1, phone: 1 }, { unique: true });

export default mongoose.model('Trainer', trainerSchema);
