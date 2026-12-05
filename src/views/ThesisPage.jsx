'use client';

import { useMemo, useState } from 'react';
import { Icon } from '../components/Icons';
import { ThesisDetailsView } from '../components/ThesisDetailsView';
import { ThesisFormModal } from '../components/ThesisFormModal';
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

export function ThesisPage() {
  const { state, deleteThesis, setThesisStatus } = useErp();

  const [search, setSearch] = useState('');
  const [filterDepartment, setFilterDepartment] = useState('');
  const [filterUniversity, setFilterUniversity] = useState('');
  const [filterArea, setFilterArea] = useState('');
  const [filterYear, setFilterYear] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editingThesis, setEditingThesis] = useState(null);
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
          (t.thesisId || '').toLowerCase().includes(q) ||
          (t.title || '').toLowerCase().includes(q) ||
          (t.researchScholar || '').toLowerCase().includes(q) ||
          (t.guideName || '').toLowerCase().includes(q) ||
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
    setEditingThesis(null);
    setFormOpen(true);
  };

  const openEdit = (item) => {
    setEditingThesis(item);
    setFormOpen(true);
  };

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
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-3 py-2 text-sm rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-slate-50 dark:bg-slate-900"
        >
          <option value="">All Statuses</option>
          {['Published', 'Approved', 'Pending', 'Under Review', 'Revision Required', 'Rejected'].map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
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
                          className="p-1.5 rounded-lg text-[var(--erp-primary)] hover:bg-sky-50 dark:text-sky-300 dark:hover:bg-slate-700"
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

      {/* Add/Edit Thesis Modal */}
      <ThesisFormModal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        initialThesis={editingThesis}
      />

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
            <div className="flex flex-wrap justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-700">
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
                onClick={() => {
                  const item = viewItem;
                  setViewItem(null);
                  openEdit(item);
                }}
                className="px-4 py-2 rounded-lg bg-[var(--erp-primary)] text-white text-xs font-semibold"
              >
                Edit Thesis
              </button>
              <button
                type="button"
                onClick={() => {
                  const item = viewItem;
                  setViewItem(null);
                  setConfirmDelete(item);
                }}
                className="px-4 py-2 rounded-lg bg-rose-600 text-white text-xs font-semibold"
              >
                Delete
              </button>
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
