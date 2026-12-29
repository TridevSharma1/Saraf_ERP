'use client';

import { useState } from 'react';
import { useErp } from '../hooks/useErp';
import { getDocumentType } from '../utils/helpers';
import { Icon } from './Icons';
import { StoredDocumentLink } from './StoredDocumentLink';
import { ThesisDocumentsField } from './ThesisDocumentsField';
import { Modal } from './UiPrimitives';

function createDefaultChapters(count = 5) {
  return Array.from({ length: count }, (_, idx) => ({
    chapterName: `Chapter ${idx + 1}`,
    staffName: '',
    firstDraftStaff: '',
    finalDraftStaff: '',
    delivered: false,
    documents: []
  }));
}

function defaultDeliverables() {
  return {
    synopsis: { firstDraftStaff: '', finalDraftStaff: '', documents: [] },
    thesisDoc: { firstDraftStaff: '', finalDraftStaff: '', documents: [] },
    thesisForPrint: { firstDraftStaff: '', finalDraftStaff: '', documents: [] },
    ppt: { firstDraftStaff: '', finalDraftStaff: '', documents: [] }
  };
}

function buildInitialThesis(initialThesis, state) {
  const base = {
    thesisId: '',
    title: '',
    researchScholar: '',
    guideName: '',
    university: state.universities[0]?.name || '',
    researchCentre: '',
    instituteOfEmployment: '',
    department: state.departments[0]?.name || '',
    researchArea: state.categories[0]?.name || '',
    proposalForInterview: 'Pending',
    proposalApproved: 'No',
    registrationNo: '',
    totalChapters: 5,
    chapters: createDefaultChapters(5),
    rpPublications: [
      { title: '', publicationDate: '', journalName: '', doiLink: '', certificate: null, paper: null },
      { title: '', publicationDate: '', journalName: '', doiLink: '', certificate: null, paper: null }
    ],
    rpPresentations: [
      { title: '', conferenceDate: '', institutionName: '', doiLink: '', certificate: null, paper: null },
      { title: '', conferenceDate: '', institutionName: '', doiLink: '', certificate: null, paper: null }
    ],
    deliverables: defaultDeliverables(),
    degreeAwardedDate: '',
    totalCharges: 50000,
    payments: [{ amount: 0, date: '', mode: 'Gpay', beneficiaryDetails: 'Saraf Academy Research' }],
    year: new Date().getFullYear(),
    keywords: '',
    abstract: '',
    pdf: '',
    pdfPublicId: '',
    pdfName: '',
    status: 'Pending',
    approvalDate: '',
    remarks: ''
  };

  if (!initialThesis) return base;

  const deliv = initialThesis.deliverables || {};
  return {
    ...base,
    ...initialThesis,
    chapters: initialThesis.chapters?.length
      ? initialThesis.chapters.map((ch) => ({
          ...ch,
          documents: Array.isArray(ch.documents) ? ch.documents : []
        }))
      : createDefaultChapters(initialThesis.totalChapters || 5),
    rpPublications: initialThesis.rpPublications?.length
      ? initialThesis.rpPublications.map((p) => ({ certificate: null, paper: null, ...p }))
      : base.rpPublications,
    rpPresentations: initialThesis.rpPresentations?.length
      ? initialThesis.rpPresentations.map((p) => ({ certificate: null, paper: null, ...p }))
      : base.rpPresentations,
    deliverables: {
      synopsis: {
        ...base.deliverables.synopsis,
        ...(deliv.synopsis || {}),
        documents: Array.isArray(deliv.synopsis?.documents) ? deliv.synopsis.documents : []
      },
      thesisDoc: {
        ...base.deliverables.thesisDoc,
        ...(deliv.thesisDoc || {}),
        documents: Array.isArray(deliv.thesisDoc?.documents) ? deliv.thesisDoc.documents : []
      },
      thesisForPrint: {
        ...base.deliverables.thesisForPrint,
        ...(deliv.thesisForPrint || {}),
        documents: Array.isArray(deliv.thesisForPrint?.documents) ? deliv.thesisForPrint.documents : []
      },
      ppt: {
        ...base.deliverables.ppt,
        ...(deliv.ppt || {}),
        documents: Array.isArray(deliv.ppt?.documents) ? deliv.ppt.documents : []
      }
    },
    payments: initialThesis.payments?.length ? initialThesis.payments : base.payments
  };
}

function mergeOptions(items, currentValue) {
  const names = items.map((x) => x.name).filter(Boolean);
  if (currentValue && !names.includes(currentValue)) {
    return [currentValue, ...names];
  }
  return names;
}

function ThesisFormContent({ initialThesis, onClose }) {
  const { state, addThesis, updateThesis, uploadDocument } = useErp();
  const [activeTab, setActiveTab] = useState('basic');
  const [formData, setFormData] = useState(() => buildInitialThesis(initialThesis, state));
  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [uploadingTargets, setUploadingTargets] = useState({});
  const [saving, setSaving] = useState(false);

  const editingId = initialThesis?.thesisId || null;
  const isAnyDocUploading = Object.values(uploadingTargets).some(Boolean);

  const universityOptions = mergeOptions(state.universities || [], formData.university);
  const departmentOptions = mergeOptions(state.departments || [], formData.department);
  const areaOptions = mergeOptions(state.categories || [], formData.researchArea);

  const handlePdfUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPdf(true);
    try {
      const uploaded = await uploadDocument(file, 'saraf-erp/theses');
      setFormData((prev) => ({
        ...prev,
        pdf: uploaded.url,
        pdfPublicId: uploaded.publicId,
        pdfName: uploaded.originalName
      }));
    } catch {
      // Toast handled in context
    } finally {
      setUploadingPdf(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      ...formData,
      totalChapters: formData.chapters.length
    };
    const res = editingId ? await updateThesis(editingId, payload) : await addThesis(payload);
    setSaving(false);
    if (res?.ok) {
      onClose();
    }
  };

  const updateChapter = (index, field, value) => {
    setFormData((prev) => ({
      ...prev,
      chapters: prev.chapters.map((ch, i) => (i === index ? { ...ch, [field]: value } : ch))
    }));
  };

  const addChapter = () => {
    setFormData((prev) => {
      const nextNum = prev.chapters.length + 1;
      return {
        ...prev,
        totalChapters: nextNum,
        chapters: [
          ...prev.chapters,
          {
            chapterName: `Chapter ${nextNum}`,
            staffName: '',
            firstDraftStaff: '',
            finalDraftStaff: '',
            delivered: false,
            documents: []
          }
        ]
      };
    });
  };

  const removeChapter = (index) => {
    setFormData((prev) => {
      const next = prev.chapters.filter((_, i) => i !== index);
      return { ...prev, totalChapters: next.length, chapters: next };
    });
  };

  const uploadMultipleDocuments = async (targetKey, fileList, folder, appendDocs) => {
    const selected = Array.from(fileList || []);
    if (selected.length === 0) return;

    setUploadingTargets((prev) => ({ ...prev, [targetKey]: true }));
    try {
      const results = await Promise.allSettled(selected.map((file) => uploadDocument(file, folder)));
      const newDocs = results
        .filter((res) => res.status === 'fulfilled' && res.value?.url)
        .map((res) => ({
          url: res.value.url,
          publicId: res.value.publicId,
          originalName: res.value.originalName,
          fileType: getDocumentType(res.value.originalName),
          uploadedAt: new Date().toISOString()
        }));

      if (newDocs.length > 0) {
        appendDocs(newDocs);
      }
    } finally {
      setUploadingTargets((prev) => ({ ...prev, [targetKey]: false }));
    }
  };

  const handleChapterDocsUpload = (chapterIdx, fileList) => {
    uploadMultipleDocuments(
      `chapter-${chapterIdx}`,
      fileList,
      'saraf-erp/theses/chapters',
      (newDocs) => {
        setFormData((prev) => ({
          ...prev,
          chapters: prev.chapters.map((ch, i) =>
            i === chapterIdx ? { ...ch, documents: [...(ch.documents || []), ...newDocs] } : ch
          )
        }));
      }
    );
  };

  const removeChapterDocument = (chapterIdx, docIdx) => {
    setFormData((prev) => ({
      ...prev,
      chapters: prev.chapters.map((ch, i) =>
        i === chapterIdx
          ? { ...ch, documents: (ch.documents || []).filter((_, dIdx) => dIdx !== docIdx) }
          : ch
      )
    }));
  };

  const handleRpFileUpload = async (listKey, index, field, file) => {
    if (!file) return;
    const isCert = field === 'certificate';
    const targetKey = `${listKey}-${index}-${field}`;
    setUploadingTargets((prev) => ({ ...prev, [targetKey]: true }));
    try {
      const folder = isCert ? 'saraf-erp/theses/certificates' : 'saraf-erp/theses/rp-papers';
      const uploaded = await uploadDocument(file, folder);
      const docPayload = {
        url: uploaded.url,
        publicId: uploaded.publicId,
        originalName: uploaded.originalName,
        fileType: getDocumentType(uploaded.originalName),
        uploadedAt: new Date().toISOString()
      };
      updateRpItem(listKey, index, field, docPayload);
    } catch {
      // Toast handled in context
    } finally {
      setUploadingTargets((prev) => ({ ...prev, [targetKey]: false }));
    }
  };

  const renderRpAttachmentSlot = (listKey, index, item, field, label) => {
    const targetKey = `${listKey}-${index}-${field}`;
    const isUploading = Boolean(uploadingTargets[targetKey]);
    const doc = item?.[field];
    const hasDoc = Boolean(doc?.url);

    return (
      <div className="flex flex-wrap items-center gap-2 p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
        <label
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-dashed border-[#0F4C81]/50 dark:border-sky-500/50 bg-[#0F4C81]/5 dark:bg-sky-950/30 text-[11px] font-semibold text-[var(--erp-primary)] dark:text-sky-300 hover:bg-[#0F4C81]/10 transition ${
            isUploading ? 'opacity-60 pointer-events-none' : 'cursor-pointer'
          }`}
        >
          <Icon name="plus" className="w-3 h-3" />
          <span>{isUploading ? 'Uploading...' : label}</span>
          <input
            type="file"
            disabled={isUploading}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleRpFileUpload(listKey, index, field, file);
              e.target.value = '';
            }}
            className="hidden"
          />
        </label>

        {hasDoc ? (
          <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[11px] max-w-full">
            <StoredDocumentLink
              url={doc.url}
              publicId={doc.publicId}
              fileName={doc.originalName || label}
              label={doc.originalName || 'View File'}
              className="text-[#2E8B57] dark:text-emerald-300 underline font-medium truncate max-w-[160px]"
            />
            <button
              type="button"
              onClick={() => updateRpItem(listKey, index, field, null)}
              title={`Remove ${field}`}
              className="p-0.5 rounded text-slate-400 hover:text-rose-600"
            >
              <Icon name="x" className="w-3 h-3" />
            </button>
          </div>
        ) : (
          <span className="text-[11px] text-slate-400">No file uploaded</span>
        )}
      </div>
    );
  };

  const handleDeliverableDocsUpload = (docKey, fileList) => {
    uploadMultipleDocuments(
      `deliverable-${docKey}`,
      fileList,
      'saraf-erp/theses/deliverables',
      (newDocs) => {
        setFormData((prev) => ({
          ...prev,
          deliverables: {
            ...prev.deliverables,
            [docKey]: {
              ...(prev.deliverables?.[docKey] || {}),
              documents: [...(prev.deliverables?.[docKey]?.documents || []), ...newDocs]
            }
          }
        }));
      }
    );
  };

  const removeDeliverableDocument = (docKey, docIdx) => {
    setFormData((prev) => ({
      ...prev,
      deliverables: {
        ...prev.deliverables,
        [docKey]: {
          ...(prev.deliverables?.[docKey] || {}),
          documents: (prev.deliverables?.[docKey]?.documents || []).filter((_, dIdx) => dIdx !== docIdx)
        }
      }
    }));
  };

  const updateRpItem = (listKey, index, field, value) => {
    setFormData((prev) => ({
      ...prev,
      [listKey]: prev[listKey].map((item, i) => (i === index ? { ...item, [field]: value } : item))
    }));
  };

  const updateDeliverable = (docKey, field, value) => {
    setFormData((prev) => ({
      ...prev,
      deliverables: {
        ...prev.deliverables,
        [docKey]: {
          ...(prev.deliverables?.[docKey] || {}),
          [field]: value
        }
      }
    }));
  };

  const updatePayment = (index, field, value) => {
    setFormData((prev) => ({
      ...prev,
      payments: prev.payments.map((p, i) => (i === index ? { ...p, [field]: value } : p))
    }));
  };

  const addPaymentRow = () => {
    setFormData((prev) => ({
      ...prev,
      payments: [
        ...prev.payments,
        { amount: 0, date: '', mode: 'Gpay', beneficiaryDetails: 'Saraf Academy Research' }
      ]
    }));
  };

  const removePaymentRow = (index) => {
    setFormData((prev) => ({
      ...prev,
      payments: prev.payments.filter((_, i) => i !== index)
    }));
  };

  const totalPaidInForm = (formData.payments || []).reduce((s, p) => s + (Number(p.amount) || 0), 0);

  return (
    <form onSubmit={handleSubmit} className="space-y-4 text-sm">
      {/* Form Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#CBD5E1] dark:border-slate-700 pb-3">
        {[
          { id: 'basic', label: '1. Basic & Registration' },
          { id: 'chapters', label: `2. Chapters (${formData.chapters.length})` },
          { id: 'rp', label: '3. RP Publications & Presentations' },
          { id: 'deliverables', label: '4. Deliverables & Payments' }
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              activeTab === t.id
                ? 'bg-[var(--erp-primary)] text-white'
                : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {activeTab === 'basic' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold mb-1">Thesis Title *</label>
            <input
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Name of Researcher</label>
            <input
              value={formData.researchScholar}
              onChange={(e) => setFormData({ ...formData, researchScholar: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Name of Guide</label>
            <input
              value={formData.guideName}
              onChange={(e) => setFormData({ ...formData, guideName: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Name of University</label>
            {universityOptions.length > 0 ? (
              <select
                value={formData.university}
                onChange={(e) => setFormData({ ...formData, university: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
              >
                <option value="">— Select University —</option>
                {universityOptions.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            ) : (
              <input
                value={formData.university}
                onChange={(e) => setFormData({ ...formData, university: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
              />
            )}
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Research Centre</label>
            <input
              value={formData.researchCentre}
              onChange={(e) => setFormData({ ...formData, researchCentre: e.target.value })}
              placeholder="e.g. Centre for Advanced Studies"
              className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Institute of Employment</label>
            <input
              value={formData.instituteOfEmployment}
              onChange={(e) => setFormData({ ...formData, instituteOfEmployment: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Registration No.</label>
            <input
              value={formData.registrationNo}
              onChange={(e) => setFormData({ ...formData, registrationNo: e.target.value })}
              placeholder="e.g. REG-2026-1001"
              className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Proposal for Interview</label>
            <select
              value={formData.proposalForInterview}
              onChange={(e) => setFormData({ ...formData, proposalForInterview: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
            >
              {['Pending', 'Scheduled', 'Completed'].map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Proposal Approved</label>
            <select
              value={formData.proposalApproved}
              onChange={(e) => setFormData({ ...formData, proposalApproved: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
            >
              {['Yes', 'No', 'In Review'].map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Department</label>
            {departmentOptions.length > 0 ? (
              <select
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
              >
                {departmentOptions.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            ) : (
              <input
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
              />
            )}
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Research Area</label>
            {areaOptions.length > 0 ? (
              <select
                value={formData.researchArea}
                onChange={(e) => setFormData({ ...formData, researchArea: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
              >
                {areaOptions.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            ) : (
              <input
                value={formData.researchArea}
                onChange={(e) => setFormData({ ...formData, researchArea: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
              />
            )}
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Status</label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
            >
              {['Pending', 'Under Review', 'Revision Required', 'Approved', 'Published', 'Rejected'].map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Year</label>
            <input
              type="number"
              value={formData.year}
              onChange={(e) => setFormData({ ...formData, year: Number(e.target.value) })}
              className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold mb-1">Abstract</label>
            <textarea
              rows={2}
              value={formData.abstract}
              onChange={(e) => setFormData({ ...formData, abstract: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold mb-1">Remarks</label>
            <input
              value={formData.remarks}
              onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
              placeholder="Optional committee or editorial remarks"
              className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold mb-1">Thesis Document</label>
            <div className="flex flex-wrap items-center gap-3">
              <input
                type="file"
                disabled={uploadingPdf}
                onChange={handlePdfUpload}
                className="text-xs file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-[#2E8B57]/10 file:text-[#2E8B57] hover:file:bg-[#2E8B57]/20 cursor-pointer"
              />
              {uploadingPdf && <span className="text-xs text-amber-600 font-medium">Uploading document...</span>}
              {formData.pdf && !uploadingPdf && (
                <StoredDocumentLink
                  url={formData.pdf}
                  publicId={formData.pdfPublicId}
                  fileName={formData.pdfName || 'thesis-document'}
                  label={formData.pdfName || 'View Uploaded Document'}
                  className="text-xs text-[#2E8B57] dark:text-emerald-300 underline font-medium"
                />
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'chapters' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-slate-500">
              Total Chapters: <strong className="text-slate-900 dark:text-white">{formData.chapters.length}</strong>
            </p>
            <button
              type="button"
              onClick={addChapter}
              className="px-3 py-1.5 rounded-lg bg-[var(--erp-primary)] text-white text-xs font-medium inline-flex items-center gap-1"
            >
              <Icon name="plus" className="w-3.5 h-3.5" /> Add Chapter
            </button>
          </div>
          <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
            {formData.chapters.map((ch, idx) => (
              <div
                key={idx}
                className="p-3 rounded-xl border border-[#CBD5E1] dark:border-slate-700 bg-slate-50 dark:bg-slate-900/40 space-y-2.5"
              >
                <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 items-center">
                  <input
                    value={ch.chapterName}
                    onChange={(e) => updateChapter(idx, 'chapterName', e.target.value)}
                    placeholder={`Chapter ${idx + 1}`}
                    className="px-2.5 py-1.5 text-xs rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900 font-semibold"
                  />
                  <input
                    value={ch.staffName}
                    onChange={(e) => updateChapter(idx, 'staffName', e.target.value)}
                    placeholder="Name of Staff"
                    className="px-2.5 py-1.5 text-xs rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
                  />
                  <input
                    value={ch.firstDraftStaff}
                    onChange={(e) => updateChapter(idx, 'firstDraftStaff', e.target.value)}
                    placeholder={`${idx + 1}st/nd Draft (Staff)`}
                    className="px-2.5 py-1.5 text-xs rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
                  />
                  <input
                    value={ch.finalDraftStaff}
                    onChange={(e) => updateChapter(idx, 'finalDraftStaff', e.target.value)}
                    placeholder="Final Draft (Staff)"
                    className="px-2.5 py-1.5 text-xs rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
                  />
                  <div className="flex items-center justify-between gap-2">
                    <label className="inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(ch.delivered)}
                        onChange={(e) => updateChapter(idx, 'delivered', e.target.checked)}
                      />
                      Delivered
                    </label>
                    {formData.chapters.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeChapter(idx)}
                        className="p-1 text-rose-600 hover:bg-rose-50 rounded"
                        title="Remove chapter"
                      >
                        <Icon name="trash" className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200/80 dark:border-slate-700/80">
                  <ThesisDocumentsField
                    documents={ch.documents}
                    uploadLabel="Upload Documents (Multiple)"
                    uploading={Boolean(uploadingTargets[`chapter-${idx}`])}
                    onFilesSelected={(files) => handleChapterDocsUpload(idx, files)}
                    onRemove={(docIdx) => removeChapterDocument(idx, docIdx)}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'rp' && (
        <div className="space-y-4">
          <div>
            <h4 className="text-xs font-bold uppercase text-[var(--erp-primary)] dark:text-sky-300 mb-2">
              RP Publications (1 &amp; 2)
            </h4>
            <div className="space-y-2.5">
              {formData.rpPublications.map((pub, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl border border-[#CBD5E1] dark:border-slate-700 bg-slate-50 dark:bg-slate-900/40 space-y-2.5"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                    <input
                      value={pub.title}
                      onChange={(e) => updateRpItem('rpPublications', idx, 'title', e.target.value)}
                      placeholder={`RP Publication-${idx + 1} Title`}
                      className="px-2.5 py-1.5 text-xs rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
                    />
                    <input
                      type="date"
                      value={pub.publicationDate}
                      onChange={(e) => updateRpItem('rpPublications', idx, 'publicationDate', e.target.value)}
                      className="px-2.5 py-1.5 text-xs rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
                    />
                    <input
                      value={pub.journalName}
                      onChange={(e) => updateRpItem('rpPublications', idx, 'journalName', e.target.value)}
                      placeholder="Journal Name"
                      className="px-2.5 py-1.5 text-xs rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
                    />
                    <input
                      value={pub.doiLink}
                      onChange={(e) => updateRpItem('rpPublications', idx, 'doiLink', e.target.value)}
                      placeholder="Link (DOI)"
                      className="px-2.5 py-1.5 text-xs rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {renderRpAttachmentSlot(
                      'rpPublications',
                      idx,
                      pub,
                      'certificate',
                      'Upload Certificate'
                    )}
                    {renderRpAttachmentSlot(
                      'rpPublications',
                      idx,
                      pub,
                      'paper',
                      'Upload Paper'
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase text-[#2E8B57] dark:text-emerald-300 mb-2">
              RP Presentations (1 &amp; 2)
            </h4>
            <div className="space-y-2.5">
              {formData.rpPresentations.map((pres, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl border border-[#CBD5E1] dark:border-slate-700 bg-slate-50 dark:bg-slate-900/40 space-y-2.5"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                    <input
                      value={pres.title}
                      onChange={(e) => updateRpItem('rpPresentations', idx, 'title', e.target.value)}
                      placeholder={`RP Presentation-${idx + 1} Title`}
                      className="px-2.5 py-1.5 text-xs rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
                    />
                    <input
                      type="date"
                      value={pres.conferenceDate}
                      onChange={(e) => updateRpItem('rpPresentations', idx, 'conferenceDate', e.target.value)}
                      className="px-2.5 py-1.5 text-xs rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
                    />
                    <input
                      value={pres.institutionName}
                      onChange={(e) => updateRpItem('rpPresentations', idx, 'institutionName', e.target.value)}
                      placeholder="Institution Name"
                      className="px-2.5 py-1.5 text-xs rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
                    />
                    <input
                      value={pres.doiLink}
                      onChange={(e) => updateRpItem('rpPresentations', idx, 'doiLink', e.target.value)}
                      placeholder="Link (DOI)"
                      className="px-2.5 py-1.5 text-xs rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {renderRpAttachmentSlot(
                      'rpPresentations',
                      idx,
                      pres,
                      'certificate',
                      'Upload Certificate'
                    )}
                    {renderRpAttachmentSlot(
                      'rpPresentations',
                      idx,
                      pres,
                      'paper',
                      'Upload Paper'
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'deliverables' && (
        <div className="space-y-4">
          <div>
            <h4 className="text-xs font-bold uppercase text-slate-500 mb-2">
              Deliverables (1st Draft &amp; Final Draft Staff)
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { key: 'synopsis', label: 'Synopsis' },
                { key: 'thesisDoc', label: 'Thesis' },
                { key: 'thesisForPrint', label: 'Thesis for Print' },
                { key: 'ppt', label: 'PPT' }
              ].map((d) => (
                <div
                  key={d.key}
                  className="p-3 rounded-xl border border-[#CBD5E1] dark:border-slate-700 bg-slate-50 dark:bg-slate-900/40 space-y-2"
                >
                  <p className="text-xs font-bold">{d.label}</p>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      value={formData.deliverables?.[d.key]?.firstDraftStaff || ''}
                      onChange={(e) => updateDeliverable(d.key, 'firstDraftStaff', e.target.value)}
                      placeholder="1st draft (Staff)"
                      className="px-2.5 py-1.5 text-xs rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
                    />
                    <input
                      value={formData.deliverables?.[d.key]?.finalDraftStaff || ''}
                      onChange={(e) => updateDeliverable(d.key, 'finalDraftStaff', e.target.value)}
                      placeholder="Final draft (Staff)"
                      className="px-2.5 py-1.5 text-xs rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
                    />
                  </div>
                  <div className="pt-1.5 border-t border-slate-200/80 dark:border-slate-700/80">
                    <ThesisDocumentsField
                      documents={formData.deliverables?.[d.key]?.documents}
                      uploadLabel="Upload Documents (Multiple)"
                      uploading={Boolean(uploadingTargets[`deliverable-${d.key}`])}
                      onFilesSelected={(files) => handleDeliverableDocsUpload(d.key, files)}
                      onRemove={(docIdx) => removeDeliverableDocument(d.key, docIdx)}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Degree Awarded Date</label>
              <input
                type="date"
                value={formData.degreeAwardedDate}
                onChange={(e) => setFormData({ ...formData, degreeAwardedDate: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Total Charges (₹)</label>
              <input
                type="number"
                value={formData.totalCharges}
                onChange={(e) => setFormData({ ...formData, totalCharges: Number(e.target.value) })}
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
              />
            </div>
            <div className="flex flex-col justify-end p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 text-xs">
              <span>
                Paid: <strong>₹{totalPaidInForm.toLocaleString('en-IN')}</strong>
              </span>
              <span>
                Balance:{' '}
                <strong>₹{Math.max(0, (Number(formData.totalCharges) || 0) - totalPaidInForm).toLocaleString('en-IN')}</strong>
              </span>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-xs font-bold uppercase text-slate-500">Amount Paid Entries</h4>
              <button
                type="button"
                onClick={addPaymentRow}
                className="px-2.5 py-1 rounded-lg bg-[#2E8B57] text-white text-xs font-medium inline-flex items-center gap-1"
              >
                <Icon name="plus" className="w-3 h-3" /> Add Payment
              </button>
            </div>
            <div className="space-y-2">
              {(formData.payments || []).map((pay, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-1 sm:grid-cols-5 gap-2 p-2.5 rounded-xl border border-[#CBD5E1] dark:border-slate-700 bg-slate-50 dark:bg-slate-900/40 items-center"
                >
                  <input
                    type="number"
                    value={pay.amount}
                    onChange={(e) => updatePayment(idx, 'amount', Number(e.target.value))}
                    placeholder="Amount"
                    className="px-2.5 py-1.5 text-xs rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
                  />
                  <input
                    type="date"
                    value={pay.date}
                    onChange={(e) => updatePayment(idx, 'date', e.target.value)}
                    className="px-2.5 py-1.5 text-xs rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
                  />
                  <select
                    value={pay.mode}
                    onChange={(e) => updatePayment(idx, 'mode', e.target.value)}
                    className="px-2.5 py-1.5 text-xs rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
                  >
                    {['Gpay', 'Online', 'NEFT/RTGS', 'Cheque', 'Cash'].map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                  <input
                    value={pay.beneficiaryDetails}
                    onChange={(e) => updatePayment(idx, 'beneficiaryDetails', e.target.value)}
                    placeholder="Beneficiary Details"
                    className="px-2.5 py-1.5 text-xs rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
                  />
                  <div className="flex justify-end">
                    {formData.payments.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removePaymentRow(idx)}
                        className="p-1 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded"
                        title="Remove payment entry"
                      >
                        <Icon name="trash" className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="flex justify-end gap-3 pt-3 border-t border-slate-200 dark:border-slate-700">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 font-medium"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving || uploadingPdf || isAnyDocUploading}
          className="px-5 py-2 rounded-lg bg-[#2E8B57] hover:bg-[#246e44] disabled:opacity-60 text-white font-medium"
        >
          {saving ? 'Saving...' : editingId ? 'Update Thesis' : 'Submit Thesis'}
        </button>
      </div>
    </form>
  );
}

export function ThesisFormModal({ isOpen, onClose, initialThesis = null }) {
  const editingId = initialThesis?.thesisId || null;
  const formKey = `${editingId || 'new'}-${isOpen ? 'open' : 'closed'}`;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingId ? `Update Thesis (${editingId})` : 'Add New Thesis'}
      size="xl"
    >
      {isOpen && <ThesisFormContent key={formKey} initialThesis={initialThesis} onClose={onClose} />}
    </Modal>
  );
}
