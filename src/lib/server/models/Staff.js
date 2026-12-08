import mongoose from 'mongoose';

const staffSchema = new mongoose.Schema(
  {
    staffId: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    phone: { type: String, default: '', trim: true },
    designation: { type: String, default: 'Staff Member', trim: true },
    department: { type: String, default: '', trim: true },
    joiningDate: { type: String, default: '' },
    address: { type: String, default: '', trim: true },
    notes: { type: String, default: '', trim: true },
    avatarInitials: { type: String, default: '' },
    avatarUrl: { type: String, default: '' },
    permissions: { type: [String], default: [] },
    status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' }
  },
  { timestamps: true }
);

export const Staff = mongoose.models.Staff || mongoose.model('Staff', staffSchema);
