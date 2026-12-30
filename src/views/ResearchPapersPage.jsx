'use client';

import { useMemo, useState } from 'react';
import { Icon } from '../components/Icons';
import { PaperDetailsView } from '../components/PaperDetailsView';
import { PaperFormModal } from '../components/PaperFormModal';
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
import { PUBLICATION_TYPES } from '../utils/helpers';

const EMPTY_JOURNAL = {
  title: '',
  publicationType: 'Scopus',
  journalName: '',
  publicationName: '',
  publicationAgency: '',
  issnNo: '',
  category: ''
};

export function ResearchPapersPage() {
  const { state, deletePaper, setPaperStatus, journalsCrud } = useErp();

  const [sectionTab, setSectionTab] = useState('papers'); // 'papers' | 'journals'
  const [search, setSearch] = useState('');
  const [filterPubType, setFilterPubType] = useState('');
  const [filterArea, setFilterArea] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterUniversity, setFilterUniversity] = useState('');
  const [filterDepartment, setFilterDepartment] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterYear, setFilterYear] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editingPaper, setEditingPaper] = useState(null);
  const [prefillJournal, setPrefillJournal] = useState(null);

  const [journalModalOpen, setJournalModalOpen] = useState(false);
  const [editingJournalId, setEditingJournalId] = useState(null);
  const [journalForm, setJournalForm] = useState(EMPTY_JOURNAL);
  const [savingJournal, setSavingJournal] = useState(false);
  const [viewJournal, setViewJournal] = useState(null);
  const [confirmDeleteJournal, setConfirmDeleteJournal] = useState(null);
  const [journalSearch, setJournalSearch] = useState('');
  const [journalTypeFilter, setJournalTypeFilter] = useState('');

  const [viewPaper, setViewPaper] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const years = useMemo(
    () => [...new Set(state.papers.map((p) => p.year).filter(Boolean))].sort((a, b) => b - a),
    [state.papers]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.papers.filter((p) => {
      if (q) {
        const hit =
          (p.paperId || '').toLowerCase().includes(q) ||
          (p.title || '').toLowerCase().includes(q) ||
          (p.researcherName || '').toLowerCase().includes(q) ||
          (p.journalName || '').toLowerCase().includes(q) ||
          (p.issnNo || '').toLowerCase().includes(q) ||
          (p.keywords || '').toLowerCase().includes(q);
        if (!hit) return false;
      }
      if (filterPubType && p.publicationType !== filterPubType) return false;
      if (filterArea && p.researchArea !== filterArea) return false;
      if (filterCategory && p.category !== filterCategory) return false;
      if (filterUniversity && p.university !== filterUniversity) return false;
      if (filterDepartment && p.department !== filterDepartment) return false;
      if (filterStatus && p.status !== filterStatus) return false;
      if (filterYear && String(p.year) !== String(filterYear)) return false;
      return true;
    });
  }, [
    state.papers,
    search,
    filterPubType,
    filterArea,
    filterCategory,
    filterUniversity,
    filterDepartment,
    filterStatus,
    filterYear
  ]);

  const filteredJournals = useMemo(() => {
    const q = journalSearch.trim().toLowerCase();
    return (state.journals || []).filter((j) => {
      if (journalTypeFilter && j.publicationType !== journalTypeFilter) return false;
      if (!q) return true;
      return (
        (j.title || '').toLowerCase().includes(q) ||
        (j.journalName || '').toLowerCase().includes(q) ||
        (j.publicationAgency || '').toLowerCase().includes(q) ||
        (j.issnNo || '').toLowerCase().includes(q) ||
        (j.category || '').toLowerCase().includes(q)
      );
    });
  }, [state.journals, journalSearch, journalTypeFilter]);

  const table = useTable(filtered, 'paperId', 10);

  const openAddPaper = (journalToUse = null) => {
    setEditingPaper(null);
    setPrefillJournal(journalToUse);
    setFormOpen(true);
  };

  const openEditPaper = (paper) => {
    setPrefillJournal(null);
    setEditingPaper(paper);
    setFormOpen(true);
  };

  const openAddJournal = () => {
    setEditingJournalId(null);
    setJournalForm({ ...EMPTY_JOURNAL, category: state.categories[0]?.name || '' });
    setJournalModalOpen(true);
  };

  const openEditJournal = (journal) => {
    setEditingJournalId(journal.id || journal._id);
    setJournalForm({
      title: journal.title || '',
      publicationType: journal.publicationType || 'Scopus',
      journalName: journal.journalName || '',
      publicationName: journal.publicationName || '',
      publicationAgency: journal.publicationAgency || '',
      issnNo: journal.issnNo || '',
      category: journal.category || state.categories[0]?.name || ''
    });
    setJournalModalOpen(true);
  };

  const handleSaveJournal = async (e) => {
    e.preventDefault();
    setSavingJournal(true);
    const res = editingJournalId
      ? await journalsCrud.update(editingJournalId, journalForm)
      : await journalsCrud.add(journalForm);
    setSavingJournal(false);
    if (res?.ok) {
      setJournalModalOpen(false);
      setEditingJournalId(null);
      setJournalForm({ ...EMPTY_JOURNAL, category: state.categories[0]?.name || '' });
    }
  };

  const clearFilters = () => {
    setSearch('');
    setFilterPubType('');
    setFilterArea('');
    setFilterCategory('');
    setFilterUniversity('');
    setFilterDepartment('');
    setFilterStatus('');
    setFilterYear('');
  };

  const journalCategories = useMemo(() => {
    const names = (state.categories || []).map((c) => c.name);
    if (journalForm.category && !names.includes(journalForm.category)) {
      return [journalForm.category, ...names];
    }
    return names;
  }, [state.categories, journalForm.category]);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Research Paper Publication"
        subtitle="Manage Scopus, Peer Reviewed & ABDC manuscripts, 5-author affiliations, and available journals"
        actions={
          <>
            <div className="inline-flex rounded-lg border border-[#CBD5E1] dark:border-slate-700 bg-white dark:bg-slate-800 p-1 text-xs font-medium">
              <button
                type="button"
                onClick={() => setSectionTab('papers')}
                className={`px-3 py-1.5 rounded-md transition ${
                  sectionTab === 'papers' ? 'bg-[var(--erp-primary)] text-white' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                Research Papers ({filtered.length})
              </button>
              <button
                type="button"
                onClick={() => setSectionTab('journals')}
                className={`px-3 py-1.5 rounded-md transition ${
                  sectionTab === 'journals'
                    ? 'bg-[var(--erp-primary)] text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                List of Journals Available ({(state.journals || []).length})
              </button>
            </div>
            {sectionTab === 'papers' ? (
              <button
                type="button"
                onClick={() => openAddPaper()}
                className="px-4 py-2 rounded-lg bg-[var(--erp-primary)] hover:bg-[var(--erp-primary-hover)] text-white text-sm font-medium flex items-center gap-2 transition"
              >
                <Icon name="plus" className="w-4 h-4" /> Add Research Paper
              </button>
            ) : (
              <button
                type="button"
                onClick={openAddJournal}
                className="px-4 py-2 rounded-lg bg-[#2E8B57] hover:bg-[#246e44] text-white text-sm font-medium flex items-center gap-2 transition"
              >
                <Icon name="plus" className="w-4 h-4" /> Add Journal
              </button>
            )}
          </>
        }
      />

      {sectionTab === 'journals' ? (
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              value={journalSearch}
              onChange={(e) => setJournalSearch(e.target.value)}
              placeholder="Search journal title, name, agency, ISSN..."
              className="sm:col-span-2 px-3 py-2 text-sm rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-slate-50 dark:bg-slate-900"
            />
            <select
              value={journalTypeFilter}
              onChange={(e) => setJournalTypeFilter(e.target.value)}
              className="px-3 py-2 text-sm rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-slate-50 dark:bg-slate-900"
            >
              <option value="">All Publication Types</option>
              {PUBLICATION_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div className="bg-white dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 rounded-xl overflow-hidden shadow-xs">
            {filteredJournals.length === 0 ? (
              <EmptyState title="No journals match your filter" />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead className="bg-slate-100 dark:bg-slate-900 text-xs uppercase text-slate-600 dark:text-slate-300 border-b border-[#CBD5E1] dark:border-slate-700">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Title</th>
                      <th className="px-4 py-3 font-semibold">Type of Publication</th>
                      <th className="px-4 py-3 font-semibold">Journal Name</th>
                      <th className="px-4 py-3 font-semibold">Publication Name</th>
                      <th className="px-4 py-3 font-semibold">Publication Agency</th>
                      <th className="px-4 py-3 font-semibold">ISSN No</th>
                      <th className="px-4 py-3 font-semibold">Category</th>
                      <th className="px-4 py-3 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                    {filteredJournals.map((j) => {
                      const jId = j.id || j._id;
                      return (
                        <tr key={jId} className="hover:bg-slate-50 dark:hover:bg-slate-700/40">
                          <td className="px-4 py-3 font-medium">{j.title || '—'}</td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            {j.publicationType ? (
                              <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-[#0F4C81]/10 text-[var(--erp-primary)] dark:bg-sky-900/40 dark:text-sky-300">
                                {j.publicationType}
                              </span>
                            ) : (
                              <span className="text-xs text-slate-400">—</span>
                            )}
                          </td>
                          <td className="px-4 py-3">{j.journalName || '—'}</td>
                          <td className="px-4 py-3">{j.publicationName || '—'}</td>
                          <td className="px-4 py-3">{j.publicationAgency || '—'}</td>
                          <td className="px-4 py-3 font-mono text-xs whitespace-nowrap">{j.issnNo || '—'}</td>
                          <td className="px-4 py-3 whitespace-nowrap">{j.category || '—'}</td>
                          <td className="px-4 py-3 whitespace-nowrap text-right">
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => openAddPaper(j)}
                                className="px-2.5 py-1 rounded-lg bg-[#2E8B57] hover:bg-[#246e44] text-white text-xs font-medium mr-1"
                              >
                                Use Journal
                              </button>
                              <button
                                type="button"
                                onClick={() => setViewJournal(j)}
                                title="View Journal Details"
                                className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700"
                              >
                                <Icon name="eye" className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => openEditJournal(j)}
                                title="Edit Journal"
                                className="p-1.5 rounded-lg text-[var(--erp-primary)] hover:bg-sky-50 dark:text-sky-300 dark:hover:bg-slate-700"
                              >
                                <Icon name="pen" className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteJournal({ ...j, id: jId })}
                                title="Delete Journal"
                                className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-slate-700"
                              >
                                <Icon name="trash" className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      ) : (
        <>
          {/* Search & Filter Bar */}
          <div className="bg-white dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 rounded-xl p-4 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-slate-400">
                  <Icon name="search" className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search ID, title, journal, ISSN..."
                  className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-slate-50 dark:bg-slate-900"
                />
              </div>
              <select
                value={filterPubType}
                onChange={(e) => setFilterPubType(e.target.value)}
                className="px-3 py-2 text-sm rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-slate-50 dark:bg-slate-900"
              >
                <option value="">All Indexing Types</option>
                {PUBLICATION_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="px-3 py-2 text-sm rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-slate-50 dark:bg-slate-900"
              >
                <option value="">All Categories</option>
                {state.categories.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
              <select
                value={filterUniversity}
                onChange={(e) => setFilterUniversity(e.target.value)}
                className="px-3 py-2 text-sm rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-slate-50 dark:bg-slate-900"
              >
                <option value="">All Universities</option>
                {state.universities.map((u) => (
                  <option key={u.id} value={u.name}>
                    {u.name}
                  </option>
                ))}
              </select>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-3 py-2 text-sm rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-slate-50 dark:bg-slate-900"
              >
                <option value="">All Statuses</option>
                {[
                  'Published',
                  'Accepted',
                  'Pending',
                  'Under Review',
                  'Revision Required',
                  'Rejected',
                  'Not Given to Publication'
                ].map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <select
                value={filterArea}
                onChange={(e) => setFilterArea(e.target.value)}
                className="px-3 py-2 text-sm rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-slate-50 dark:bg-slate-900"
              >
                <option value="">All Research Areas</option>
                {state.categories.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
              <select
                value={filterDepartment}
                onChange={(e) => setFilterDepartment(e.target.value)}
                className="px-3 py-2 text-sm rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-slate-50 dark:bg-slate-900"
              >
                <option value="">All Departments</option>
                {state.departments.map((d) => (
                  <option key={d.id} value={d.name}>
                    {d.name}
                  </option>
                ))}
              </select>
              <select
                value={filterYear}
                onChange={(e) => setFilterYear(e.target.value)}
                className="px-3 py-2 text-sm rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-slate-50 dark:bg-slate-900"
              >
                <option value="">All Years</option>
                {years.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={clearFilters}
                className="px-3 py-2 text-sm rounded-lg border border-[#CBD5E1] dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700 font-medium transition"
              >
                Reset Filters
              </button>
            </div>
          </div>

          {/* Data Table */}
          <div className="bg-white dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 rounded-xl overflow-hidden shadow-xs">
            {table.paginatedItems.length === 0 ? (
              <EmptyState title="No research papers match your criteria" />
            ) : (
              <div className="overflow-x-auto max-h-[600px]">
                <table className="w-full text-left border-collapse text-sm">
                  <thead className="sticky top-0 z-10 bg-slate-100 dark:bg-slate-900 text-xs uppercase text-slate-600 dark:text-slate-300 border-b border-[#CBD5E1] dark:border-slate-700">
                    <tr>
                      {[
                        { key: 'paperId', label: 'Paper ID' },
                        { key: 'publicationType', label: 'Type' },
                        { key: 'title', label: 'Paper Title' },
                        { key: 'researcherName', label: 'Author-1' },
                        { key: 'journalName', label: 'Journal / ISSN' },
                        { key: 'category', label: 'Category' },
                        { key: 'status', label: 'Publication Status' }
                      ].map((col) => (
                        <th
                          key={col.key}
                          onClick={() => table.handleSort(col.key)}
                          className="px-4 py-3 font-semibold cursor-pointer hover:text-[var(--erp-primary)] whitespace-nowrap"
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
                    {table.paginatedItems.map((paper) => (
                      <tr key={paper.paperId} className="hover:bg-slate-50/80 dark:hover:bg-slate-700/40">
                        <td className="px-4 py-3 font-semibold text-[var(--erp-primary)] dark:text-sky-300 whitespace-nowrap">
                          {paper.paperId}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-xs font-medium">
                          {paper.publicationType || '—'}
                        </td>
                        <td className="px-4 py-3 max-w-xs">
                          <p className="font-medium text-slate-900 dark:text-slate-100 line-clamp-1">{paper.title}</p>
                          <p className="text-xs text-slate-500 truncate">{paper.publicationAgency}</p>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <p className="font-medium">{paper.researcherName}</p>
                          <p className="text-xs text-slate-500">{paper.university}</p>
                        </td>
                        <td className="px-4 py-3 max-w-[190px]">
                          <p className="truncate font-medium">{paper.journalName || '—'}</p>
                          <p className="text-xs text-slate-500 font-mono">ISSN: {paper.issnNo || '—'}</p>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">{paper.category}</td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <StatusBadge status={paper.status} />
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => setViewPaper(paper)}
                              title="View Details"
                              className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700"
                            >
                              <Icon name="eye" className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditPaper(paper)}
                              title="Edit"
                              className="p-1.5 rounded-lg text-[var(--erp-primary)] hover:bg-sky-50 dark:text-sky-300 dark:hover:bg-slate-700"
                            >
                              <Icon name="pen" className="w-4 h-4" />
                            </button>
                            {paper.status !== 'Published' && (
                              <button
                                type="button"
                                onClick={() => setPaperStatus(paper.paperId, 'Accepted')}
                                title="Mark as Accepted"
                                className="p-1.5 rounded-lg text-[#2E8B57] hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-slate-700"
                              >
                                <Icon name="check" className="w-4 h-4" />
                              </button>
                            )}
                            {paper.status !== 'Rejected' && (
                              <button
                                type="button"
                                onClick={() => setPaperStatus(paper.paperId, 'Rejected')}
                                title="Reject"
                                className="p-1.5 rounded-lg text-amber-600 hover:bg-amber-50 dark:text-amber-400 dark:hover:bg-slate-700"
                              >
                                <Icon name="x" className="w-4 h-4" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => setConfirmDelete(paper)}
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
        </>
      )}

      {/* Add / Edit Paper Modal */}
      <PaperFormModal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        initialPaper={editingPaper}
        prefillJournal={prefillJournal}
      />

      {/* Add / Edit Journal Modal */}
      <Modal
        isOpen={journalModalOpen}
        onClose={() => setJournalModalOpen(false)}
        title={editingJournalId ? `Edit Journal (${editingJournalId})` : 'Add Available Journal'}
        size="md"
      >
        <form onSubmit={handleSaveJournal} className="space-y-3 text-sm">
          <div>
            <label className="block text-xs font-semibold mb-1">Title *</label>
            <input
              required
              value={journalForm.title}
              onChange={(e) => setJournalForm({ ...journalForm, title: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Type of Publication</label>
              <select
                value={journalForm.publicationType}
                onChange={(e) => setJournalForm({ ...journalForm, publicationType: e.target.value })}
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
              <label className="block text-xs font-semibold mb-1">Category</label>
              {journalCategories.length > 0 ? (
                <select
                  value={journalForm.category}
                  onChange={(e) => setJournalForm({ ...journalForm, category: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
                >
                  <option value="">— Select Category —</option>
                  {journalCategories.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  value={journalForm.category}
                  onChange={(e) => setJournalForm({ ...journalForm, category: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
                />
              )}
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Journal Name</label>
            <input
              value={journalForm.journalName}
              onChange={(e) => setJournalForm({ ...journalForm, journalName: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Publication Name</label>
            <input
              value={journalForm.publicationName}
              onChange={(e) => setJournalForm({ ...journalForm, publicationName: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Publication Agency</label>
              <input
                value={journalForm.publicationAgency}
                onChange={(e) => setJournalForm({ ...journalForm, publicationAgency: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">ISSN No</label>
              <input
                value={journalForm.issnNo}
                onChange={(e) => setJournalForm({ ...journalForm, issnNo: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setJournalModalOpen(false)}
              className="px-4 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingJournal}
              className="px-4 py-2 rounded-lg bg-[#2E8B57] hover:bg-[#246e44] disabled:opacity-60 text-white font-medium"
            >
              {savingJournal ? 'Saving...' : editingJournalId ? 'Save Changes' : 'Save Journal'}
            </button>
          </div>
        </form>
      </Modal>

      {/* View Journal Details Modal */}
      <Modal
        isOpen={Boolean(viewJournal)}
        onClose={() => setViewJournal(null)}
        title={viewJournal ? `${viewJournal.id || viewJournal._id} — Journal Details` : ''}
        size="md"
      >
        {viewJournal && (
          <div className="space-y-4 text-sm">
            <div>
              {viewJournal.publicationType && (
                <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-[#0F4C81]/10 text-[var(--erp-primary)] dark:bg-sky-900/40 dark:text-sky-300">
                  {viewJournal.publicationType}
                </span>
              )}
              <h4 className="text-lg font-bold mt-2">{viewJournal.title}</h4>
              {viewJournal.journalName && (
                <p className="text-xs text-slate-500">{viewJournal.journalName}</p>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-[#CBD5E1] dark:border-slate-700 text-xs">
              <p>
                <strong>Journal ID:</strong> {viewJournal.id || viewJournal._id}
              </p>
              <p>
                <strong>Category:</strong> {viewJournal.category || '—'}
              </p>
              <p>
                <strong>Publication Name:</strong> {viewJournal.publicationName || '—'}
              </p>
              <p>
                <strong>Publication Agency:</strong> {viewJournal.publicationAgency || '—'}
              </p>
              <p>
                <strong>ISSN No.:</strong> {viewJournal.issnNo || '—'}
              </p>
              {viewJournal.status && (
                <p>
                  <strong>Status:</strong> {viewJournal.status}
                </p>
              )}
            </div>
            {(viewJournal.description || viewJournal.details) && (
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/40 border border-[#CBD5E1] dark:border-slate-700 text-xs space-y-1.5">
                {viewJournal.description && <p>{viewJournal.description}</p>}
                {viewJournal.details && <p className="text-slate-500">{viewJournal.details}</p>}
              </div>
            )}
            <div className="flex flex-wrap justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-700">
              <button
                type="button"
                onClick={() => {
                  const j = viewJournal;
                  setViewJournal(null);
                  openAddPaper(j);
                }}
                className="px-3.5 py-2 rounded-lg bg-[#2E8B57] text-white text-xs font-semibold"
              >
                Use Journal for Paper
              </button>
              <button
                type="button"
                onClick={() => {
                  const j = viewJournal;
                  setViewJournal(null);
                  openEditJournal(j);
                }}
                className="px-3.5 py-2 rounded-lg bg-[var(--erp-primary)] text-white text-xs font-semibold"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => {
                  const j = viewJournal;
                  setViewJournal(null);
                  setConfirmDeleteJournal({ ...j, id: j.id || j._id });
                }}
                className="px-3.5 py-2 rounded-lg bg-rose-600 text-white text-xs font-semibold"
              >
                Delete
              </button>
              <button
                type="button"
                onClick={() => setViewJournal(null)}
                className="px-3.5 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 text-xs font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* View Paper Details Modal */}
      <Modal
        isOpen={Boolean(viewPaper)}
        onClose={() => setViewPaper(null)}
        title={viewPaper ? `${viewPaper.paperId} — Paper Details` : ''}
        size="lg"
      >
        {viewPaper && (
          <div className="space-y-4">
            <PaperDetailsView paper={viewPaper} />
            <div className="flex flex-wrap justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-700">
              {viewPaper.status !== 'Published' && (
                <button
                  type="button"
                  onClick={() => {
                    setPaperStatus(viewPaper.paperId, 'Published');
                    setViewPaper(null);
                  }}
                  className="px-4 py-2 rounded-lg bg-[#2E8B57] text-white text-xs font-semibold"
                >
                  Publish Paper
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  const paper = viewPaper;
                  setViewPaper(null);
                  openEditPaper(paper);
                }}
                className="px-4 py-2 rounded-lg bg-[var(--erp-primary)] text-white text-xs font-semibold"
              >
                Edit Paper
              </button>
              <button
                type="button"
                onClick={() => {
                  const paper = viewPaper;
                  setViewPaper(null);
                  setConfirmDelete(paper);
                }}
                className="px-4 py-2 rounded-lg bg-rose-600 text-white text-xs font-semibold"
              >
                Delete
              </button>
              <button
                type="button"
                onClick={() => setViewPaper(null)}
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
        onConfirm={() => deletePaper(confirmDelete.paperId)}
        title="Delete Research Paper"
        message={`Are you sure you want to delete "${confirmDelete?.title}" (${confirmDelete?.paperId})?`}
        confirmText="Delete"
      />

      <ConfirmDialog
        isOpen={Boolean(confirmDeleteJournal)}
        onClose={() => setConfirmDeleteJournal(null)}
        onConfirm={() => journalsCrud.remove(confirmDeleteJournal.id || confirmDeleteJournal._id)}
        title="Delete Journal"
        message={`Are you sure you want to delete "${
          confirmDeleteJournal?.journalName || confirmDeleteJournal?.title
        }" (${confirmDeleteJournal?.id || confirmDeleteJournal?._id})?`}
        confirmText="Delete"
      />
    </div>
  );
}
