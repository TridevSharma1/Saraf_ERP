import { SECTION_LABEL_MAP } from '@/utils/permissions';
import { formatRelativeTime } from './idGenerator';
import { Activity } from './models/Entities';

const IGNORED_DIFF_KEYS = new Set([
  '_id',
  '__v',
  'createdAt',
  'updatedAt',
  'passwordHash',
  'passwordSource',
  'id',
  'paperId',
  'thesisId',
  'staffId',
  'totalChapters'
]);

const FIELD_LABELS = {
  title: 'Title',
  name: 'Name',
  email: 'Email',
  phone: 'Phone',
  designation: 'Designation',
  role: 'Role',
  department: 'Department',
  university: 'University',
  researchArea: 'Research Area',
  category: 'Category',
  publicationType: 'Publication Type',
  journalName: 'Journal Name',
  publicationName: 'Publication Name',
  publicationAgency: 'Publication Agency',
  issnNo: 'ISSN No.',
  researcherName: 'Researcher Name',
  coAuthor: 'Co-Author',
  researchScholar: 'Research Scholar',
  guideName: 'Guide Name',
  researchCentre: 'Research Centre',
  instituteOfEmployment: 'Institute of Employment',
  proposalForInterview: 'Proposal for Interview',
  proposalApproved: 'Proposal Approved',
  registrationNo: 'Registration No.',
  degreeAwardedDate: 'Degree Awarded Date',
  totalCharges: 'Total Charges',
  publicationDate: 'Publication Date',
  approvalDate: 'Approval Date',
  year: 'Year',
  keywords: 'Keywords',
  abstract: 'Abstract',
  status: 'Status',
  remarks: 'Remarks',
  pdf: 'Thesis PDF URL',
  pdfName: 'Thesis PDF File',
  paperPdf: 'Paper PDF URL',
  paperPdfName: 'Paper PDF File',
  joiningDate: 'Joining Date',
  address: 'Address',
  notes: 'Notes',
  permissions: 'Section Permissions',
  projectName: 'Project Name',
  clientName: 'Client Name',
  businessName: 'Business Name',
  businessType: 'Business Type',
  landmark: 'Landmark',
  primaryColor: 'Primary Color',
  darkMode: 'Dark Mode',
  logoUrl: 'Website Logo',
  avatarInitials: 'Avatar Initials',
  avatarUrl: 'Avatar URL',
  head: 'Department Head',
  code: 'Code',
  description: 'Description',
  location: 'Location',
  country: 'Country',
  website: 'Website',
  contact: 'Contact',
  publishedCount: 'Published Count',
  pendingCount: 'Pending Count'
};

function toLabel(field) {
  if (FIELD_LABELS[field]) return FIELD_LABELS[field];
  return String(field)
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (c) => c.toUpperCase())
    .trim();
}

function normalizeScalar(val) {
  if (val === undefined || val === null) return '';
  if (typeof val === 'boolean') return val ? 'Yes' : 'No';
  if (typeof val === 'number') return String(val);
  if (val instanceof Date) return val.toISOString();
  return String(val).trim();
}

function summarizeDocs(docs) {
  const arr = Array.isArray(docs) ? docs : [];
  if (arr.length === 0) return 'None';
  return arr.map((d) => d?.originalName || d?.url || 'Document').join(', ');
}

function formatPermissions(perms) {
  const arr = Array.isArray(perms) ? perms : [];
  if (arr.length === 0) return 'None';
  return arr.map((p) => SECTION_LABEL_MAP[p] || p).join(', ');
}

function pushIfChanged(changes, field, label, fromVal, toVal) {
  const fromStr = normalizeScalar(fromVal);
  const toStr = normalizeScalar(toVal);
  if (fromStr !== toStr) {
    changes.push({
      field,
      label,
      from: fromStr || '—',
      to: toStr || '—'
    });
  }
}

function diffChapters(prevChapters = [], nextChapters = []) {
  const changes = [];
  const maxLen = Math.max(prevChapters.length, nextChapters.length);
  for (let i = 0; i < maxLen; i += 1) {
    const prev = prevChapters[i];
    const next = nextChapters[i];
    const prefix = next?.chapterName || prev?.chapterName || `Chapter ${i + 1}`;
    if (!prev && next) {
      changes.push({
        field: `chapters[${i}]`,
        label: `${prefix}`,
        from: '—',
        to: `Added chapter (Staff: ${next.staffName || '—'})`
      });
      continue;
    }
    if (prev && !next) {
      changes.push({
        field: `chapters[${i}]`,
        label: `${prefix}`,
        from: prev.chapterName || `Chapter ${i + 1}`,
        to: 'Removed'
      });
      continue;
    }

    pushIfChanged(changes, `chapters[${i}].chapterName`, `${prefix} — Name`, prev.chapterName, next.chapterName);
    pushIfChanged(changes, `chapters[${i}].staffName`, `${prefix} — Staff`, prev.staffName, next.staffName);
    pushIfChanged(
      changes,
      `chapters[${i}].firstDraftStaff`,
      `${prefix} — 1st Draft`,
      prev.firstDraftStaff,
      next.firstDraftStaff
    );
    pushIfChanged(
      changes,
      `chapters[${i}].finalDraftStaff`,
      `${prefix} — Final Draft`,
      prev.finalDraftStaff,
      next.finalDraftStaff
    );
    pushIfChanged(changes, `chapters[${i}].delivered`, `${prefix} — Delivered`, Boolean(prev.delivered), Boolean(next.delivered));
    pushIfChanged(
      changes,
      `chapters[${i}].documents`,
      `${prefix} — Documents`,
      summarizeDocs(prev.documents),
      summarizeDocs(next.documents)
    );
  }
  return changes;
}

function diffDeliverables(prevDeliv = {}, nextDeliv = {}) {
  const changes = [];
  const slots = [
    { key: 'synopsis', label: 'Synopsis' },
    { key: 'thesisDoc', label: 'Thesis' },
    { key: 'thesisForPrint', label: 'Thesis for Print' },
    { key: 'ppt', label: 'PPT' }
  ];
  for (const slot of slots) {
    const prev = prevDeliv?.[slot.key] || {};
    const next = nextDeliv?.[slot.key] || {};
    pushIfChanged(
      changes,
      `deliverables.${slot.key}.firstDraftStaff`,
      `Deliverable (${slot.label}) — 1st Draft`,
      prev.firstDraftStaff,
      next.firstDraftStaff
    );
    pushIfChanged(
      changes,
      `deliverables.${slot.key}.finalDraftStaff`,
      `Deliverable (${slot.label}) — Final Draft`,
      prev.finalDraftStaff,
      next.finalDraftStaff
    );
    pushIfChanged(
      changes,
      `deliverables.${slot.key}.documents`,
      `Deliverable (${slot.label}) — Documents`,
      summarizeDocs(prev.documents),
      summarizeDocs(next.documents)
    );
  }
  return changes;
}

function diffArrayRows(field, labelPrefix, prevRows = [], nextRows = [], formatter) {
  const changes = [];
  const maxLen = Math.max(prevRows.length, nextRows.length);
  for (let i = 0; i < maxLen; i += 1) {
    const prevStr = prevRows[i] ? formatter(prevRows[i]) : '';
    const nextStr = nextRows[i] ? formatter(nextRows[i]) : '';
    pushIfChanged(changes, `${field}[${i}]`, `${labelPrefix} #${i + 1}`, prevStr, nextStr);
  }
  return changes;
}

export function computeFieldChanges(prevObj = {}, nextObj = {}, extraIgnored = []) {
  const changes = [];
  const ignored = new Set([
    ...IGNORED_DIFF_KEYS,
    ...extraIgnored,
    'pdfPublicId',
    'paperPdfPublicId',
    'logoPublicId'
  ]);
  const keys = new Set([...Object.keys(prevObj || {}), ...Object.keys(nextObj || {})]);

  for (const key of keys) {
    if (ignored.has(key)) continue;
    const prevVal = prevObj?.[key];
    const nextVal = nextObj?.[key];

    if (key === 'chapters') {
      changes.push(...diffChapters(prevVal, nextVal));
      continue;
    }
    if (key === 'deliverables') {
      changes.push(...diffDeliverables(prevVal, nextVal));
      continue;
    }
    if (key === 'permissions') {
      pushIfChanged(changes, 'permissions', 'Section Permissions', formatPermissions(prevVal), formatPermissions(nextVal));
      continue;
    }
    if (key === 'payments') {
      changes.push(
        ...diffArrayRows(
          'payments',
          'Payment Entry',
          prevVal,
          nextVal,
          (p) => `₹${Number(p.amount || 0)} | ${p.date || 'No date'} | ${p.mode || ''} | ${p.beneficiaryDetails || ''}`
        )
      );
      continue;
    }
    if (key === 'authors') {
      changes.push(
        ...diffArrayRows(
          'authors',
          'Author',
          prevVal,
          nextVal,
          (a) => `${a.name || ''}${a.affiliation ? ` (${a.affiliation})` : ''}`.trim()
        )
      );
      continue;
    }
    if (key === 'rpPublications') {
      changes.push(
        ...diffArrayRows(
          'rpPublications',
          'RP Publication',
          prevVal,
          nextVal,
          (p) =>
            [
              p.title,
              p.journalName,
              p.publicationDate,
              p.doiLink,
              p.certificate?.originalName ? `Cert: ${p.certificate.originalName}` : '',
              p.paper?.originalName ? `Paper: ${p.paper.originalName}` : ''
            ]
              .filter(Boolean)
              .join(' | ')
        )
      );
      continue;
    }
    if (key === 'rpPresentations') {
      changes.push(
        ...diffArrayRows(
          'rpPresentations',
          'RP Presentation',
          prevVal,
          nextVal,
          (p) =>
            [
              p.title,
              p.institutionName,
              p.conferenceDate,
              p.doiLink,
              p.certificate?.originalName ? `Cert: ${p.certificate.originalName}` : '',
              p.paper?.originalName ? `Paper: ${p.paper.originalName}` : ''
            ]
              .filter(Boolean)
              .join(' | ')
        )
      );
      continue;
    }

    if (typeof prevVal === 'object' && prevVal !== null && !(prevVal instanceof Date)) continue;
    if (typeof nextVal === 'object' && nextVal !== null && !(nextVal instanceof Date)) continue;

    pushIfChanged(changes, key, toLabel(key), prevVal, nextVal);
  }

  return changes;
}

function resolveActor(userOrActor) {
  if (!userOrActor) {
    return {
      user: 'Administrator',
      userId: '',
      staffId: '',
      userEmail: '',
      accountType: 'admin'
    };
  }
  if (typeof userOrActor === 'string') {
    return {
      user: userOrActor,
      userId: '',
      staffId: '',
      userEmail: '',
      accountType: 'admin'
    };
  }
  return {
    user: userOrActor.name || userOrActor.email || 'Administrator',
    userId: userOrActor.id ? String(userOrActor.id) : '',
    staffId: userOrActor.staffId || '',
    userEmail: userOrActor.email || '',
    accountType: userOrActor.accountType === 'staff' ? 'staff' : 'admin'
  };
}

export async function logActivity(action, userOrActor = 'Administrator', type = 'update', meta = {}) {
  try {
    const actor = resolveActor(userOrActor);
    await Activity.create({
      id: `ACT-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      action,
      ...actor,
      type,
      section: meta.section || '',
      targetId: meta.targetId || '',
      targetTitle: meta.targetTitle || '',
      details: meta.details || '',
      changes: Array.isArray(meta.changes) ? meta.changes : []
    });
  } catch (err) {
    console.error('Activity log error:', err.message);
  }
}

export function formatActivityDoc(d) {
  return {
    id: d.id,
    action: d.action,
    user: d.user,
    userId: d.userId || '',
    staffId: d.staffId || '',
    userEmail: d.userEmail || '',
    accountType: d.accountType || 'admin',
    section: d.section || '',
    targetId: d.targetId || '',
    targetTitle: d.targetTitle || '',
    type: d.type || 'update',
    details: d.details || '',
    changes: Array.isArray(d.changes) ? d.changes : [],
    createdAt: d.createdAt,
    time: formatRelativeTime(d.createdAt)
  };
}

export async function getRecentActivities(limit = 20) {
  const docs = await Activity.find().sort({ createdAt: -1 }).limit(limit).lean();
  return docs.map(formatActivityDoc);
}
