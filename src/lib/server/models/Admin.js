import mongoose from 'mongoose';

const adminSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    passwordSource: { type: String, enum: ['env', 'custom'], default: 'env' },
    name: { type: String, default: 'Ajay Saraf' },
    role: { type: String, default: 'Chief Administrator' },
    phone: { type: String, default: '+91 98198 18171' },
    avatarInitials: { type: String, default: 'AS' },
    avatarUrl: { type: String, default: '' }
  },
  { timestamps: true }
);

export const Admin = mongoose.models.Admin || mongoose.model('Admin', adminSchema);
