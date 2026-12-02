import { useMemo, useState } from 'react';
import { Icon } from '../components/Icons';
import { ThesisDetailsView } from '../components/ThesisDetailsView';
import {
  ConfirmDialog,
  EmptyState,
  Modal,
  PageHeader,
  Pagination,
  StatusBadge
} from '../components/UiPrimitives';
import { useErp } from '../hooks/useErp';
import { useTable } from '../hooks/useTable';

function createDefaultChapters(count = 5) {
  return Array.from({ length: count }, (_, idx) => ({
    chapterName: `Chapter ${idx + 1}`,
    staffName: '',
    firstDraftStaff: '',
    finalDraftStaff: '',
    delivered: false
  }));
}

const EMPTY_THESIS = {
  thesisId: '',
  title: '',
  researchScholar: '',
  guideName: '',
  university: '',
  researchCentre: '',
  instituteOfEmployment: '',
  department: '',
  researchArea: '',
  proposalForInterview: 'Pending',
  proposalApproved: 'No',
  registrationNo: '',
  totalChapters: 5,
  chapters: createDefaultChapters(5),
  rpPublications: [
    { title: '', publicationDate: '', journalName: '', doiLink: '' },
    { title: '', publicationDate: '', journalName: '', doiLink: '' }
  ],
  rpPresentations: [
    { title: '', conferenceDate: '', institutionName: '', doiLink: '' },
    { title: '', conferenceDate: '', institutionName: '', doiLink: '' }
  ],
  deliverables: {
    synopsis: { firstDraftStaff: '', finalDraftStaff: '' },
    thesisDoc: { firstDraftStaff: '', finalDraftStaff: '' },
    thesisForPrint: { firstDraftStaff: '', finalDraftStaff: '' },
    ppt: { firstDraftStaff: '', finalDraftStaff: '' }
  },
  degreeAwardedDate: '',
  totalCharges: 50000,
  payments: [{ amount: 0, date: '', mode: 'Gpay', beneficiaryDetails: '' }],
  year: 2026,
  keywords: '',
  abstract: '',
  pdf: '',
  status: 'Pending',
  approvalDate: '',
  remarks: ''
};

export function ThesisPage() {
  const { state, addThesis, updateThesis, deleteThesis, setThesisStatus } = useErp();

  const [search, setSearch] = useState('');
  const [filterDepartment, setFilterDepartment] = useState('');
  const [filterUniversity, setFilterUniversity] = useState('');
  const [filterArea, setFilterArea] = useState('');
  const [filterYear, setFilterYear] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('basic'); // 'basic' | 'chapters' | 'rp' | 'deliverables'
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(EMPTY_THESIS);
  const [viewItem, setViewItem] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const years = useMemo(
    () => [...new Set(state.theses.map((t) => t.year).filter(Boolean))].sort((a, b) => b - a),
    [state.theses]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.theses.filter((t) => {
      if (q) {
        const hit =
          t.thesisId.toLowerCase().includes(q) ||
          t.title.toLowerCase().includes(q) ||
          t.researchScholar.toLowerCase().includes(q) ||
          t.guideName.toLowerCase().includes(q) ||
          (t.registrationNo || '').toLowerCase().includes(q);
        if (!hit) return false;
      }
      if (filterDepartment && t.department !== filterDepartment) return false;
      if (filterUniversity && t.university !== filterUniversity) return false;
      if (filterArea && t.researchArea !== filterArea) return false;
      if (filterYear && String(t.year) !== String(filterYear)) return false;
      if (filterStatus && t.status !== filterStatus) return false;
      return true;
    });
  }, [state.theses, search, filterDepartment, filterUniversity, filterArea, filterYear, filterStatus]);

  const table = useTable(filtered, 'thesisId', 10);

  const openAdd = () => {
    setEditingId(null);
    setActiveTab('basic');
    setFormData({
      ...EMPTY_THESIS,
      chapters: createDefaultChapters(5),
      rpPublications: [
        { title: '', publicationDate: '', journalName: '', doiLink: '' },
        { title: '', publicationDate: '', journalName: '', doiLink: '' }
      ],
      rpPresentations: [
        { title: '', conferenceDate: '', institutionName: '', doiLink: '' },
        { title: '', conferenceDate: '', institutionName: '', doiLink: '' }
      ],
      deliverables: {
        synopsis: { firstDraftStaff: '', finalDraftStaff: '' },
        thesisDoc: { firstDraftStaff: '', finalDraftStaff: '' },
        thesisForPrint: { firstDraftStaff: '', finalDraftStaff: '' },
        ppt: { firstDraftStaff: '', finalDraftStaff: '' }
      },
      payments: [{ amount: 0, date: '', mode: 'Gpay', beneficiaryDetails: 'Saraf Academy Research' }],
      university: state.universities[0]?.name || '',
      department: state.departments[0]?.name || '',
      researchArea: state.categories[0]?.name || ''
    });
    setFormOpen(true);
  };

  const openEdit = (item) => {
    setEditingId(item.thesisId);
    setActiveTab('basic');
    setFormData({
      ...EMPTY_THESIS,
      ...item,
      chapters: item.chapters?.length ? item.chapters : createDefaultChapters(item.totalChapters || 5),
      rpPublications: item.rpPublications?.length ? item.rpPublications : EMPTY_THESIS.rpPublications,
      rpPresentations: item.rpPresentations?.length ? item.rpPresentations : EMPTY_THESIS.rpPresentations,
      deliverables: item.deliverables || EMPTY_THESIS.deliverables,
      payments: item.payments?.length ? item.payments : EMPTY_THESIS.payments
    });
    setFormOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      ...formData,
      totalChapters: formData.chapters.length
    };
    if (editingId) {
      updateThesis(editingId, payload);
    } else {
      addThesis(payload);
    }
    setFormOpen(false);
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
            delivered: false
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
          ...prev.deliverables[docKey],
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

  const totalPaidInForm = (formData.payments || []).reduce((s, p) => s + (Number(p.amount) || 0), 0);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Thesis Publication"
        subtitle={`Manage doctoral thesis registration, chapter drafts, RP publications, deliverables, and payments (${filtered.length} matching)`}
        actions={
          <button
            type="button"
            onClick={openAdd}
            className="px-4 py-2 rounded-lg bg-[#2E8B57] hover:bg-[#246e44] text-white text-sm font-medium flex items-center gap-2 transition"
          >
            <Icon name="plus" className="w-4 h-4" /> Add Thesis
          </button>
        }
      />

      {/* Filter Bar */}
      <div className="bg-white dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search ID, title, reg no, scholar..."
          className="lg:col-span-2 px-3 py-2 text-sm rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-slate-50 dark:bg-slate-900"
        />
        <select
          value={filterArea}
          onChange={(e) => setFilterArea(e.target.value)}
          className="px-3 py-2 text-sm rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-slate-50 dark:bg-slate-900"
        >
          <option value="">All Research Areas</option>
          {state.categories.map((c) => (
            <option key={c.id} value={c.name}>{c.name}</option>
          ))}
        </select>
        <select
          value={filterDepartment}
          onChange={(e) => setFilterDepartment(e.target.value)}
          className="px-3 py-2 text-sm rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-slate-50 dark:bg-slate-900"
        >
          <option value="">All Departments</option>
          {state.departments.map((d) => (
            <option key={d.id} value={d.name}>{d.name}</option>
          ))}
        </select>
        <select
          value={filterUniversity}
          onChange={(e) => setFilterUniversity(e.target.value)}
          className="px-3 py-2 text-sm rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-slate-50 dark:bg-slate-900"
        >
          <option value="">All Universities</option>
          {state.universities.map((u) => (
            <option key={u.id} value={u.name}>{u.name}</option>
          ))}
        </select>
        <select
          value={filterYear}
          onChange={(e) => setFilterYear(e.target.value)}
          className="px-3 py-2 text-sm rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-slate-50 dark:bg-slate-900"
        >
          <option value="">All Years</option>
          {years.map((y) => (
            <option key={y} value={y}>{y}</option>
          ))}
        </select>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-3 py-2 text-sm rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-slate-50 dark:bg-slate-900"
        >
          <option value="">All Statuses</option>
          {['Published', 'Approved', 'Pending', 'Under Review', 'Rejected'].map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 rounded-xl overflow-hidden shadow-xs">
        {table.paginatedItems.length === 0 ? (
          <EmptyState title="No thesis records found" />
        ) : (
          <div className="overflow-x-auto max-h-[600px]">
            <table className="w-full text-left border-collapse text-sm">
              <thead className="sticky top-0 z-10 bg-slate-100 dark:bg-slate-900 text-xs uppercase text-slate-600 dark:text-slate-300 border-b border-[#CBD5E1] dark:border-slate-700">
                <tr>
                  {[
                    { key: 'thesisId', label: 'Thesis ID' },
                    { key: 'title', label: 'Thesis Title' },
                    { key: 'researchScholar', label: 'Researcher' },
                    { key: 'registrationNo', label: 'Reg. No.' },
                    { key: 'university', label: 'University' },
                    { key: 'totalChapters', label: 'Chapters' },
                    { key: 'status', label: 'Status' }
                  ].map((col) => (
                    <th
                      key={col.key}
                      onClick={() => table.handleSort(col.key)}
                      className="px-4 py-3 font-semibold cursor-pointer hover:text-[#0F4C81] whitespace-nowrap"
                    >
                      <span className="inline-flex items-center gap-1">
                        {col.label}
                        <Icon name="sort" className="w-3.5 h-3.5 opacity-60" />
                      </span>
                    </th>
                  ))}
                  <th className="px-4 py-3 font-semibold text-right whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                {table.paginatedItems.map((item) => (
                  <tr key={item.thesisId} className="hover:bg-slate-50/80 dark:hover:bg-slate-700/40">
                    <td className="px-4 py-3 font-semibold text-[#2E8B57] dark:text-emerald-300 whitespace-nowrap">
                      {item.thesisId}
                    </td>
                    <td className="px-4 py-3 max-w-xs">
                      <p className="font-medium line-clamp-1">{item.title}</p>
                      <p className="text-xs text-slate-500 truncate">Guide: {item.guideName}</p>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">{item.researchScholar}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-xs">{item.registrationNo || '—'}</td>
                    <td className="px-4 py-3 max-w-[170px] truncate">{item.university}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-center">
                      {item.totalChapters ?? item.chapters?.length ?? 5}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <StatusBadge status={item.status} />
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setViewItem(item)}
                          title="View Details"
                          className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700"
                        >
                          <Icon name="eye" className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(item)}
                          title="Edit"
                          className="p-1.5 rounded-lg text-[#0F4C81] hover:bg-sky-50 dark:text-sky-300 dark:hover:bg-slate-700"
                        >
                          <Icon name="pen" className="w-4 h-4" />
                        </button>
                        {item.status !== 'Published' && (
                          <button
                            type="button"
                            onClick={() => setThesisStatus(item.thesisId, 'Approved')}
                            title="Approve"
                            className="p-1.5 rounded-lg text-[#2E8B57] hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-slate-700"
                          >
                            <Icon name="check" className="w-4 h-4" />
                          </button>
                        )}
                        {item.status !== 'Rejected' && (
                          <button
                            type="button"
                            onClick={() => setThesisStatus(item.thesisId, 'Rejected')}
                            title="Reject"
                            className="p-1.5 rounded-lg text-amber-600 hover:bg-amber-50 dark:text-amber-400 dark:hover:bg-slate-700"
                          >
                            <Icon name="x" className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setConfirmDelete(item)}
                          title="Delete"
                          className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-slate-700"
                        >
                          <Icon name="trash" className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination
          currentPage={table.currentPage}
          totalPages={table.totalPages}
          totalItems={table.totalItems}
          pageSize={table.pageSize}
          onPageChange={table.setCurrentPage}
          onPageSizeChange={table.setPageSize}
        />
      </div>

      {/* Add/Edit Thesis Modal with 4 Structured Tabs */}
      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingId ? `Update Thesis (${editingId})` : 'Add New Thesis'}
        size="xl"
      >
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
                    ? 'bg-[#0F4C81] text-white'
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
                <label className="block text-xs font-semibold mb-1">Name of Researcher *</label>
                <input
                  required
                  value={formData.researchScholar}
                  onChange={(e) => setFormData({ ...formData, researchScholar: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Name of Guide *</label>
                <input
                  required
                  value={formData.guideName}
                  onChange={(e) => setFormData({ ...formData, guideName: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Name of University *</label>
                <select
                  value={formData.university}
                  onChange={(e) => setFormData({ ...formData, university: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
                >
                  {state.universities.map((u) => (
                    <option key={u.id} value={u.name}>{u.name}</option>
                  ))}
                </select>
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
                    <option key={opt} value={opt}>{opt}</option>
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
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Department</label>
                <select
                  value={formData.department}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
                >
                  {state.departments.map((d) => (
                    <option key={d.id} value={d.name}>{d.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Research Area</label>
                <select
                  value={formData.researchArea}
                  onChange={(e) => setFormData({ ...formData, researchArea: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
                >
                  {state.categories.map((c) => (
                    <option key={c.id} value={c.name}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
                >
                  {['Pending', 'Under Review', 'Approved', 'Published', 'Rejected'].map((s) => (
                    <option key={s} value={s}>{s}</option>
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
                  className="px-3 py-1.5 rounded-lg bg-[#0F4C81] text-white text-xs font-medium inline-flex items-center gap-1"
                >
                  <Icon name="plus" className="w-3.5 h-3.5" /> Add Chapter
                </button>
              </div>
              <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                {formData.chapters.map((ch, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-1 sm:grid-cols-5 gap-2 p-3 rounded-xl border border-[#CBD5E1] dark:border-slate-700 bg-slate-50 dark:bg-slate-900/40 items-center"
                  >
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
                ))}
              </div>
            </div>
          )}

          {activeTab === 'rp' && (
            <div className="space-y-4">
              <div>
                <h4 className="text-xs font-bold uppercase text-[#0F4C81] dark:text-sky-300 mb-2">
                  RP Publications (1 &amp; 2)
                </h4>
                <div className="space-y-2.5">
                  {formData.rpPublications.map((pub, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-1 sm:grid-cols-4 gap-2 p-3 rounded-xl border border-[#CBD5E1] dark:border-slate-700 bg-slate-50 dark:bg-slate-900/40"
                    >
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
                      className="grid grid-cols-1 sm:grid-cols-4 gap-2 p-3 rounded-xl border border-[#CBD5E1] dark:border-slate-700 bg-slate-50 dark:bg-slate-900/40"
                    >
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
                  <span>Paid: <strong>₹{totalPaidInForm.toLocaleString('en-IN')}</strong></span>
                  <span>Balance: <strong>₹{Math.max(0, (Number(formData.totalCharges) || 0) - totalPaidInForm).toLocaleString('en-IN')}</strong></span>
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
                      className="grid grid-cols-1 sm:grid-cols-4 gap-2 p-2.5 rounded-xl border border-[#CBD5E1] dark:border-slate-700 bg-slate-50 dark:bg-slate-900/40"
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
                          <option key={m} value={m}>{m}</option>
                        ))}
                      </select>
                      <input
                        value={pay.beneficiaryDetails}
                        onChange={(e) => updatePayment(idx, 'beneficiaryDetails', e.target.value)}
                        placeholder="Beneficiary Details"
                        className="px-2.5 py-1.5 text-xs rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-3 border-t border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="px-4 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-[#2E8B57] hover:bg-[#246e44] text-white font-medium"
            >
              {editingId ? 'Update Thesis' : 'Submit Thesis'}
            </button>
          </div>
        </form>
      </Modal>

      {/* View Details Modal */}
      <Modal
        isOpen={Boolean(viewItem)}
        onClose={() => setViewItem(null)}
        title={viewItem ? `${viewItem.thesisId} — Complete Thesis Record` : ''}
        size="xl"
      >
        {viewItem && (
          <div className="space-y-4">
            <ThesisDetailsView thesis={viewItem} />
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-700">
              {viewItem.status !== 'Published' && (
                <button
                  type="button"
                  onClick={() => {
                    setThesisStatus(viewItem.thesisId, 'Published');
                    setViewItem(null);
                  }}
                  className="px-4 py-2 rounded-lg bg-[#2E8B57] text-white text-xs font-semibold"
                >
                  Publish Thesis
                </button>
              )}
              <button
                type="button"
                onClick={() => setViewItem(null)}
                className="px-4 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 text-xs font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(confirmDelete)}
        onClose={() => setConfirmDelete(null)}
        onConfirm={() => deleteThesis(confirmDelete.thesisId)}
        title="Delete Thesis"
        message={`Are you sure you want to delete "${confirmDelete?.title}" (${confirmDelete?.thesisId})?`}
        confirmText="Delete"
      />
    </div>
  );
}
