import mongoose from 'mongoose';

const researcherSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    researchArea: { type: String, default: '' },
    university: { type: String, default: '' },
    department: { type: String, default: '' },
    publishedCount: { type: Number, default: 0 },
    pendingCount: { type: Number, default: 0 },
    email: { type: String, default: '' },
    phone: { type: String, default: '' },
    status: { type: String, default: 'Active' }
  },
  { timestamps: true }
);

const categorySchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    code: { type: String, default: '' },
    description: { type: String, default: '' },
    status: { type: String, default: 'Active' }
  },
  { timestamps: true }
);

const departmentSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    head: { type: String, default: '' },
    description: { type: String, default: '' }
  },
  { timestamps: true }
);

const universitySchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    location: { type: String, default: '' },
    country: { type: String, default: 'India' },
    website: { type: String, default: '' },
    contact: { type: String, default: '' }
  },
  { timestamps: true }
);

const journalSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, trim: true },
    title: { type: String, required: true, trim: true },
    publicationType: { type: String, default: 'Scopus' },
    journalName: { type: String, default: '' },
    publicationName: { type: String, default: '' },
    publicationAgency: { type: String, default: '' },
    issnNo: { type: String, default: '' },
    category: { type: String, default: '' }
  },
  { timestamps: true }
);

const changeItemSchema = new mongoose.Schema(
  {
    field: { type: String, default: '' },
    label: { type: String, default: '' },
    from: { type: mongoose.Schema.Types.Mixed, default: null },
    to: { type: mongoose.Schema.Types.Mixed, default: null }
  },
  { _id: false }
);

const activitySchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    action: { type: String, required: true },
    user: { type: String, default: 'Administrator' },
    userId: { type: String, default: '' },
    staffId: { type: String, default: '' },
    userEmail: { type: String, default: '' },
    accountType: { type: String, enum: ['admin', 'staff', 'system'], default: 'admin' },
    section: { type: String, default: '' },
    targetId: { type: String, default: '' },
    targetTitle: { type: String, default: '' },
    type: { type: String, default: 'update' },
    details: { type: String, default: '' },
    changes: { type: [changeItemSchema], default: [] }
  },
  { timestamps: true }
);

export const Researcher =
  mongoose.models.Researcher || mongoose.model('Researcher', researcherSchema);
export const Category =
  mongoose.models.Category || mongoose.model('Category', categorySchema);
export const Department =
  mongoose.models.Department || mongoose.model('Department', departmentSchema);
export const University =
  mongoose.models.University || mongoose.model('University', universitySchema);
export const Journal =
  mongoose.models.Journal || mongoose.model('Journal', journalSchema);
export const Activity =
  mongoose.models.Activity || mongoose.model('Activity', activitySchema);
