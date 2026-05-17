import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema(
  {
    gym_id: { type: String, required: true, index: true, trim: true },
    memberId: { type: mongoose.Schema.Types.ObjectId, ref: 'Member', required: true },
    amount: { type: Number, required: true, min: 0 },
    paymentDate: { type: Date, required: true, default: Date.now },
    paymentMethod: { type: String, enum: ['UPI', 'Cash', 'Card', 'Net Banking'], required: true },
    paymentStatus: { type: String, enum: ['Paid', 'Pending', 'Failed', 'Refund'], default: 'Paid' },
    nextDueDate: { type: Date, required: true }
  },
  { timestamps: true }
);

export default mongoose.model('Payment', paymentSchema);
