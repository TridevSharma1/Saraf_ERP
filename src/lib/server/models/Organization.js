import mongoose from 'mongoose';

const organizationSchema = new mongoose.Schema(
  {
    projectName: { type: String, default: 'Saraf Academy Research ERP' },
    clientName: { type: String, default: 'Ajay Saraf' },
    businessName: { type: String, default: 'Saraf Academy Research' },
    businessType: { type: String, default: 'Research Paper & Thesis Publication Organization' },
    address: {
      type: String,
      default:
        'Flat No.603/604, A-Wing, 6th Floor, Jangid Heights, Next to Cinemax Wonder Mall, Kapurbawdi, Thane West - 400607'
    },
    landmark: { type: String, default: 'Near Tatvagyan Vidyapeeth' },
    phone: { type: String, default: '+91 98198 18171' },
    email: { type: String, default: 'ajayacademy@gmail.com' },
    primaryColor: { type: String, default: '#0F4C81' },
    darkMode: { type: Boolean, default: false },
    logoUrl: { type: String, default: '' },
    logoPublicId: { type: String, default: '' }
  },
  { timestamps: true }
);

export const Organization =
  mongoose.models.Organization || mongoose.model('Organization', organizationSchema);
