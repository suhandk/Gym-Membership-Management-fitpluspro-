import mongoose from 'mongoose';

const attendanceSchema = new mongoose.Schema(
  {
    gym_id: { type: String, required: true, index: true, trim: true },
    memberId: { type: mongoose.Schema.Types.ObjectId, ref: 'Member', required: true },
    checkInTime: { type: Date, required: true, default: Date.now },
    checkOutTime: { type: Date },
    attendanceDate: { type: Date, required: true, default: Date.now },
    workoutDuration: { type: Number, default: 0 }
  },
  { timestamps: true }
);

attendanceSchema.index({ gym_id: 1, memberId: 1, attendanceDate: 1 });

attendanceSchema.pre('save', function calculateDuration(next) {
  if (this.checkInTime && this.checkOutTime) {
    const minutes = Math.max(0, Math.round((this.checkOutTime - this.checkInTime) / 60000));
    this.workoutDuration = minutes;
  }
  next();
});

export default mongoose.model('Attendance', attendanceSchema);
