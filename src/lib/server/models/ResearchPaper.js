import mongoose from 'mongoose';

const authorSchema = new mongoose.Schema(
  {
    name: { type: String, default: '' },
    affiliation: { type: String, default: '' }
  },
  { _id: false }
);

const researchPaperSchema = new mongoose.Schema(
  {
    paperId: { type: String, required: true, unique: true, trim: true },
    title: { type: String, required: true, trim: true },
    publicationType: { type: String, default: '' },
    journalName: { type: String, default: '' },
    publicationName: { type: String, default: '' },
    publicationAgency: { type: String, default: '' },
    issnNo: { type: String, default: '' },
    authors: { type: [authorSchema], default: [] },
    researchArea: { type: String, default: '' },
    category: { type: String, default: '' },
    researcherName: { type: String, default: '' },
    coAuthor: { type: String, default: '' },
    university: { type: String, default: '' },
    department: { type: String, default: '' },
    email: { type: String, default: '' },
    phone: { type: String, default: '' },
    keywords: { type: String, default: '' },
    abstract: { type: String, default: '' },
    publicationDate: { type: String, default: '' },
    year: { type: Number, default: () => new Date().getFullYear() },
    paperPdf: { type: String, default: '' },
    paperPdfPublicId: { type: String, default: '' },
    paperPdfName: { type: String, default: '' },
    status: {
      type: String,
      enum: ['Pending', 'Under Review', 'Revision Required', 'Accepted', 'Published', 'Rejected', 'Not Given to Publication'],
      default: 'Pending'
    },
    reviewer: { type: String, default: '' },
    remarks: { type: String, default: '' }
  },
  { timestamps: true }
);

export const ResearchPaper =
  mongoose.models.ResearchPaper || mongoose.model('ResearchPaper', researchPaperSchema);
