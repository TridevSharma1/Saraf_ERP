import mongoose from 'mongoose';

const uploadedDocSchema = new mongoose.Schema(
  {
    url: { type: String, default: '' },
    publicId: { type: String, default: '' },
    originalName: { type: String, default: '' },
    fileType: { type: String, default: '' },
    uploadedAt: { type: String, default: '' }
  },
  { _id: false }
);

const chapterSchema = new mongoose.Schema(
  {
    chapterName: { type: String, default: '' },
    staffName: { type: String, default: '' },
    firstDraftStaff: { type: String, default: '' },
    finalDraftStaff: { type: String, default: '' },
    delivered: { type: Boolean, default: false },
    documents: { type: [uploadedDocSchema], default: [] }
  },
  { _id: false }
);

const rpPublicationSchema = new mongoose.Schema(
  {
    title: { type: String, default: '' },
    publicationDate: { type: String, default: '' },
    journalName: { type: String, default: '' },
    doiLink: { type: String, default: '' },
    certificate: { type: uploadedDocSchema, default: () => ({}) },
    paper: { type: uploadedDocSchema, default: () => ({}) }
  },
  { _id: false }
);

const rpPresentationSchema = new mongoose.Schema(
  {
    title: { type: String, default: '' },
    conferenceDate: { type: String, default: '' },
    institutionName: { type: String, default: '' },
    doiLink: { type: String, default: '' },
    certificate: { type: uploadedDocSchema, default: () => ({}) },
    paper: { type: uploadedDocSchema, default: () => ({}) }
  },
  { _id: false }
);

const deliverableSlotSchema = new mongoose.Schema(
  {
    firstDraftStaff: { type: String, default: '' },
    finalDraftStaff: { type: String, default: '' },
    documents: { type: [uploadedDocSchema], default: [] }
  },
  { _id: false }
);

const paymentSchema = new mongoose.Schema(
  {
    amount: { type: Number, default: 0 },
    date: { type: String, default: '' },
    mode: { type: String, default: 'Gpay' },
    beneficiaryDetails: { type: String, default: '' }
  },
  { _id: false }
);

const thesisSchema = new mongoose.Schema(
  {
    thesisId: { type: String, required: true, unique: true, trim: true },
    title: { type: String, required: true, trim: true },
    researchScholar: { type: String, default: '' },
    guideName: { type: String, default: '' },
    university: { type: String, default: '' },
    researchCentre: { type: String, default: '' },
    instituteOfEmployment: { type: String, default: '' },
    department: { type: String, default: '' },
    researchArea: { type: String, default: '' },
    proposalForInterview: { type: String, default: 'Pending' },
    proposalApproved: { type: String, default: 'No' },
    registrationNo: { type: String, default: '' },
    totalChapters: { type: Number, default: 5 },
    chapters: { type: [chapterSchema], default: [] },
    rpPublications: { type: [rpPublicationSchema], default: [] },
    rpPresentations: { type: [rpPresentationSchema], default: [] },
    deliverables: {
      synopsis: { type: deliverableSlotSchema, default: () => ({}) },
      thesisDoc: { type: deliverableSlotSchema, default: () => ({}) },
      thesisForPrint: { type: deliverableSlotSchema, default: () => ({}) },
      ppt: { type: deliverableSlotSchema, default: () => ({}) }
    },
    degreeAwardedDate: { type: String, default: '' },
    totalCharges: { type: Number, default: 0 },
    payments: { type: [paymentSchema], default: [] },
    year: { type: Number, default: () => new Date().getFullYear() },
    keywords: { type: String, default: '' },
    abstract: { type: String, default: '' },
    pdf: { type: String, default: '' },
    pdfPublicId: { type: String, default: '' },
    pdfName: { type: String, default: '' },
    status: {
      type: String,
      enum: ['Pending', 'Under Review', 'Revision Required', 'Approved', 'Published', 'Rejected'],
      default: 'Pending'
    },
    approvalDate: { type: String, default: '' },
    remarks: { type: String, default: '' }
  },
  { timestamps: true }
);

export const Thesis = mongoose.models.Thesis || mongoose.model('Thesis', thesisSchema);
