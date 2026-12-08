'use client';

import { useState } from 'react';
import { useErp } from '../hooks/useErp';
import { PUBLICATION_TYPES } from '../utils/helpers';
import { StoredDocumentLink } from './StoredDocumentLink';
import { Modal } from './UiPrimitives';

function createDefaultAuthors() {
  return Array.from({ length: 5 }, () => ({ name: '', affiliation: '' }));
}

function buildInitialPaper(initialPaper, prefillJournal, state) {
  const base = {
    paperId: '',
    title: '',
    publicationType: prefillJournal?.publicationType || 'Scopus',
    journalName: prefillJournal?.journalName || '',
    publicationName: prefillJournal?.publicationName || '',
    publicationAgency: prefillJournal?.publicationAgency || '',
    issnNo: prefillJournal?.issnNo || '',
    authors: createDefaultAuthors(),
    researchArea: prefillJournal?.category || state.categories[0]?.name || '',
    category: prefillJournal?.category || state.categories[0]?.name || '',
    researcherName: '',
    coAuthor: '',
    university: state.universities[0]?.name || '',
    department: state.departments[0]?.name || '',
    email: '',
    phone: '',
    keywords: '',
    abstract: '',
    publicationDate: new Date().toISOString().slice(0, 10),
    paperPdf: '',
    paperPdfPublicId: '',
    paperPdfName: '',
    status: 'Pending',
    remarks: ''
  };

  if (!initialPaper) return base;

  const paddedAuthors = Array.from({ length: 5 }, (_, idx) => ({
    name: initialPaper.authors?.[idx]?.name || (idx === 0 ? initialPaper.researcherName || '' : ''),
    affiliation: initialPaper.authors?.[idx]?.affiliation || ''
  }));

  return {
    ...base,
    ...initialPaper,
    authors: paddedAuthors
  };
}

function mergeOptions(items, currentValue) {
  const names = items.map((x) => x.name).filter(Boolean);
  if (currentValue && !names.includes(currentValue)) {
    return [currentValue, ...names];
  }
  return names;
}

function PaperFormContent({ initialPaper, prefillJournal, onClose }) {
  const { state, addPaper, updatePaper, uploadDocument } = useErp();
  const [formData, setFormData] = useState(() => buildInitialPaper(initialPaper, prefillJournal, state));
  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [saving, setSaving] = useState(false);

  const editingId = initialPaper?.paperId || null;

  const categoryOptions = mergeOptions(state.categories || [], formData.category);
  const universityOptions = mergeOptions(state.universities || [], formData.university);
  const departmentOptions = mergeOptions(state.departments || [], formData.department);

  const handlePdfUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPdf(true);
    try {
      const uploaded = await uploadDocument(file, 'saraf-erp/papers');
      setFormData((prev) => ({
        ...prev,
        paperPdf: uploaded.url,
        paperPdfPublicId: uploaded.publicId,
        paperPdfName: uploaded.originalName
      }));
    } catch {
      // Toast handled in context
    } finally {
      setUploadingPdf(false);
    }
  };

  const applyJournalToForm = (journalId) => {
    const found = (state.journals || []).find((j) => j.id === journalId);
    if (!found) return;
    setFormData((prev) => ({
      ...prev,
      publicationType: found.publicationType,
      journalName: found.journalName,
      publicationName: found.publicationName,
      publicationAgency: found.publicationAgency,
      issnNo: found.issnNo,
      category: found.category || prev.category,
      researchArea: found.category || prev.researchArea
    }));
  };

  const updateAuthor = (index, field, value) => {
    setFormData((prev) => {
      const next = prev.authors.map((a, i) => (i === index ? { ...a, [field]: value } : a));
      return {
        ...prev,
        authors: next,
        researcherName: next[0]?.name || prev.researcherName,
        coAuthor: next[1]?.name || prev.coAuthor
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      ...formData,
      researcherName: formData.authors[0]?.name || formData.researcherName,
      coAuthor: formData.authors[1]?.name || formData.coAuthor
    };
    const res = editingId ? await updatePaper(editingId, payload) : await addPaper(payload);
    setSaving(false);
    if (res?.ok) {
      onClose();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 text-sm">
      {/* Quick Select from Available Journals */}
      <div className="p-3 rounded-xl bg-sky-50/70 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800">
        <label className="block text-xs font-bold text-[var(--erp-primary)] dark:text-sky-300 mb-1">
          Quick-Fill from List of Journals Available (Optional)
        </label>
        <select
          defaultValue=""
          onChange={(e) => applyJournalToForm(e.target.value)}
          className="w-full px-3 py-2 text-xs rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
        >
          <option value="">-- Select a Journal to auto-fill Journal, Agency &amp; ISSN --</option>
          {(state.journals || []).map((j) => (
            <option key={j.id} value={j.id}>
              [{j.publicationType}] {j.journalName} — ISSN: {j.issnNo} ({j.publicationAgency})
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="md:col-span-2">
          <label className="block text-xs font-semibold mb-1">Paper Title *</label>
          <input
            required
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1">Type of Publication *</label>
          <select
            required
            value={formData.publicationType}
            onChange={(e) => setFormData({ ...formData, publicationType: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
          >
            {PUBLICATION_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Category *</label>
          {categoryOptions.length > 0 ? (
            <select
              required
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value, researchArea: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
            >
              {categoryOptions.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          ) : (
            <input
              required
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value, researchArea: e.target.value })}
              placeholder="Enter category"
              className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
            />
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1">Journal Name *</label>
          <input
            required
            value={formData.journalName}
            onChange={(e) => setFormData({ ...formData, journalName: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Publication Name</label>
          <input
            value={formData.publicationName}
            onChange={(e) => setFormData({ ...formData, publicationName: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Publication Agency</label>
          <input
            value={formData.publicationAgency}
            onChange={(e) => setFormData({ ...formData, publicationAgency: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">ISSN No.</label>
          <input
            value={formData.issnNo}
            onChange={(e) => setFormData({ ...formData, issnNo: e.target.value })}
            placeholder="e.g. 2169-3536"
            className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
          />
        </div>
      </div>

      {/* Authors 1 - 5 */}
      <div className="space-y-2">
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
          Authors (Author-1 to Author-5 Name &amp; Affiliation)
        </label>
        <div className="space-y-2">
          {formData.authors.map((auth, idx) => (
            <div key={idx} className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                required={idx === 0}
                value={auth.name}
                onChange={(e) => updateAuthor(idx, 'name', e.target.value)}
                placeholder={`Author-${idx + 1} Name${idx === 0 ? ' *' : ''}`}
                className="px-3 py-1.5 text-xs rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
              />
              <input
                value={auth.affiliation}
                onChange={(e) => updateAuthor(idx, 'affiliation', e.target.value)}
                placeholder={`Author-${idx + 1} Affiliation`}
                className="px-3 py-1.5 text-xs rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
              />
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold mb-1">University *</label>
          {universityOptions.length > 0 ? (
            <select
              required
              value={formData.university}
              onChange={(e) => setFormData({ ...formData, university: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
            >
              {universityOptions.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          ) : (
            <input
              required
              value={formData.university}
              onChange={(e) => setFormData({ ...formData, university: e.target.value })}
              placeholder="Enter university"
              className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
            />
          )}
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Department *</label>
          {departmentOptions.length > 0 ? (
            <select
              required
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
              required
              value={formData.department}
              onChange={(e) => setFormData({ ...formData, department: e.target.value })}
              placeholder="Enter department"
              className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
            />
          )}
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Email *</label>
          <input
            type="email"
            required
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Phone</label>
          <input
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Publication Date</label>
          <input
            type="date"
            value={formData.publicationDate}
            onChange={(e) => setFormData({ ...formData, publicationDate: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Status</label>
          <select
            value={formData.status}
            onChange={(e) => setFormData({ ...formData, status: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
          >
            {['Pending', 'Under Review', 'Approved', 'Published', 'Revision Required', 'Rejected'].map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs font-semibold mb-1">Keywords</label>
          <input
            value={formData.keywords}
            onChange={(e) => setFormData({ ...formData, keywords: e.target.value })}
            placeholder="Comma-separated keywords"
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
          <label className="block text-xs font-semibold mb-1">Editorial Remarks</label>
          <input
            value={formData.remarks}
            onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
            placeholder="Optional review or editorial notes"
            className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
          />
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs font-semibold mb-1">Research Paper Document</label>
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="file"
              disabled={uploadingPdf}
              onChange={handlePdfUpload}
              className="text-xs file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-[#0F4C81]/10 file:text-[#0F4C81] hover:file:bg-[#0F4C81]/20 cursor-pointer"
            />
            {uploadingPdf && <span className="text-xs text-amber-600 font-medium">Uploading document...</span>}
            {formData.paperPdf && !uploadingPdf && (
              <StoredDocumentLink
                url={formData.paperPdf}
                publicId={formData.paperPdfPublicId}
                fileName={formData.paperPdfName || 'paper-document'}
                label={formData.paperPdfName || 'View Uploaded Document'}
                className="text-xs text-[var(--erp-primary)] dark:text-sky-300 underline font-medium"
              />
            )}
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-2 border-t border-slate-200 dark:border-slate-700">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 font-medium"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving || uploadingPdf}
          className="px-5 py-2 rounded-lg bg-[var(--erp-primary)] hover:bg-[var(--erp-primary-hover)] disabled:opacity-60 text-white font-medium"
        >
          {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Submit Paper'}
        </button>
      </div>
    </form>
  );
}

export function PaperFormModal({ isOpen, onClose, initialPaper = null, prefillJournal = null }) {
  const editingId = initialPaper?.paperId || null;
  const formKey = `${editingId || 'new'}-${prefillJournal?.id || ''}-${isOpen ? 'open' : 'closed'}`;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingId ? `Edit Research Paper (${editingId})` : 'Add New Research Paper'}
      size="xl"
    >
      {isOpen && (
        <PaperFormContent
          key={formKey}
          initialPaper={initialPaper}
          prefillJournal={prefillJournal}
          onClose={onClose}
        />
      )}
    </Modal>
  );
}
