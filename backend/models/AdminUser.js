import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';

const adminUserSchema = new mongoose.Schema(
  {
    gym_id: { type: String, required: true, index: true, trim: true },
    username: { type: String, required: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['admin', 'manager', 'trainer'], default: 'admin' },
    lastLogin: { type: Date }
  },
  { timestamps: true }
);

adminUserSchema.index({ gym_id: 1, username: 1 }, { unique: true });

adminUserSchema.methods.matchPassword = function matchPassword(password) {
  return bcrypt.compare(password, this.passwordHash);
};

adminUserSchema.statics.hashPassword = (password) => bcrypt.hash(password, 12);

export default mongoose.model('AdminUser', adminUserSchema);
