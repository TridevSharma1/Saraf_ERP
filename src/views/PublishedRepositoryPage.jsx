'use client';

import { useMemo, useState } from 'react';
import { Icon } from '../components/Icons';
import { PaperDetailsView } from '../components/PaperDetailsView';
import { PaperFormModal } from '../components/PaperFormModal';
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
import { exportToCsv } from '../utils/helpers';

export function PublishedRepositoryPage({ mode = 'papers' }) {
  const { state, addToast, deletePaper, deleteThesis } = useErp();
  const isPapers = mode === 'papers';

  const sourceList = useMemo(
    () => (isPapers ? state.papers : state.theses).filter((x) => x.status === 'Published'),
    [isPapers, state.papers, state.theses]
  );

  const [viewMode, setViewMode] = useState('table'); // 'table' | 'cards' | 'grid' | 'list'
  const [searchTitle, setSearchTitle] = useState('');
  const [searchAuthor, setSearchAuthor] = useState('');
  const [year, setYear] = useState('');
  const [researchArea, setResearchArea] = useState('');
  const [university, setUniversity] = useState('');
  const [department, setDepartment] = useState('');
  const [category, setCategory] = useState('');
  const [guideOrResearcher, setGuideOrResearcher] = useState('');

  const [selectedItem, setSelectedItem] = useState(null);
  const [editingItem, setEditingItem] = useState(null);
  const [confirmDeleteItem, setConfirmDeleteItem] = useState(null);

  const years = useMemo(
    () => [...new Set(sourceList.map((i) => i.year).filter(Boolean))].sort((a, b) => b - a),
    [sourceList]
  );

  const filtered = useMemo(() => {
    const tq = searchTitle.trim().toLowerCase();
    const aq = searchAuthor.trim().toLowerCase();
    const gq = guideOrResearcher.trim().toLowerCase();

    return sourceList.filter((item) => {
      if (tq && !(item.title || '').toLowerCase().includes(tq)) return false;
      if (aq) {
        const authorVal = isPapers
          ? `${item.researcherName || ''} ${item.coAuthor || ''}`.toLowerCase()
          : `${item.researchScholar || ''} ${item.guideName || ''}`.toLowerCase();
        if (!authorVal.includes(aq)) return false;
      }
      if (gq) {
        const target = (isPapers ? item.researcherName : item.guideName || '').toLowerCase();
        if (!target.includes(gq)) return false;
      }
      if (year && String(item.year) !== String(year)) return false;
      if (researchArea && item.researchArea !== researchArea) return false;
      if (university && item.university !== university) return false;
      if (department && item.department !== department) return false;
      if (isPapers && category && item.category !== category) return false;
      return true;
    });
  }, [
    sourceList,
    searchTitle,
    searchAuthor,
    guideOrResearcher,
    year,
    researchArea,
    university,
    department,
    category,
    isPapers
  ]);

  const table = useTable(filtered, isPapers ? 'paperId' : 'thesisId', 12);

  const handleExport = () => {
    exportToCsv(
      isPapers ? 'published_research_papers.csv' : 'published_thesis.csv',
      filtered
    );
    addToast(`Exported ${filtered.length} published ${isPapers ? 'papers' : 'theses'} to CSV.`);
  };

  const resetFilters = () => {
    setSearchTitle('');
    setSearchAuthor('');
    setYear('');
    setResearchArea('');
    setUniversity('');
    setDepartment('');
    setCategory('');
    setGuideOrResearcher('');
  };

  const renderItemActions = (item) => (
    <div className="inline-flex items-center gap-1">
      <button
        type="button"
        onClick={() => setSelectedItem(item)}
        title="View Details"
        className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700"
      >
        <Icon name="eye" className="w-4 h-4" />
      </button>
      <button
        type="button"
        onClick={() => setEditingItem(item)}
        title="Edit"
        className="p-1.5 rounded-lg text-[var(--erp-primary)] hover:bg-sky-50 dark:text-sky-300 dark:hover:bg-slate-700"
      >
        <Icon name="pen" className="w-4 h-4" />
      </button>
      <button
        type="button"
        onClick={() => setConfirmDeleteItem(item)}
        title="Delete"
        className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-slate-700"
      >
        <Icon name="trash" className="w-4 h-4" />
      </button>
    </div>
  );

  return (
    <div className="space-y-5">
      <PageHeader
        title={isPapers ? 'Published Research Papers' : 'Published Thesis'}
        subtitle={`Verified archival repository (${filtered.length} published records)`}
        actions={
          <>
            <div className="inline-flex rounded-lg border border-[#CBD5E1] dark:border-slate-700 bg-white dark:bg-slate-800 p-1">
              {[
                { id: 'table', icon: 'sort', label: 'Table' },
                { id: 'cards', icon: 'cards', label: 'Cards' },
                { id: 'grid', icon: 'grid', label: 'Grid' },
                { id: 'list', icon: 'list', label: 'List' }
              ].map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setViewMode(v.id)}
                  className={`px-2.5 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition ${
                    viewMode === v.id
                      ? 'bg-[var(--erp-primary)] text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                  }`}
                >
                  <Icon name={v.icon} className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{v.label}</span>
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={handleExport}
              className="px-4 py-2 rounded-lg bg-[#2E8B57] hover:bg-[#246e44] text-white text-sm font-medium flex items-center gap-2 transition"
            >
              <Icon name="download" className="w-4 h-4" /> Export CSV
            </button>
          </>
        }
      />

      {/* Advanced Filters */}
      <div className="bg-white dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 rounded-xl p-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <input
            type="text"
            value={searchTitle}
            onChange={(e) => setSearchTitle(e.target.value)}
            placeholder="Search by Title..."
            className="px-3 py-2 text-sm rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-slate-50 dark:bg-slate-900"
          />
          <input
            type="text"
            value={searchAuthor}
            onChange={(e) => setSearchAuthor(e.target.value)}
            placeholder={isPapers ? 'Search by Author...' : 'Search by Scholar...'}
            className="px-3 py-2 text-sm rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-slate-50 dark:bg-slate-900"
          />
          <input
            type="text"
            value={guideOrResearcher}
            onChange={(e) => setGuideOrResearcher(e.target.value)}
            placeholder={isPapers ? 'Filter Researcher...' : 'Filter Guide Name...'}
            className="px-3 py-2 text-sm rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-slate-50 dark:bg-slate-900"
          />
          <select
            value={year}
            onChange={(e) => setYear(e.target.value)}
            className="px-3 py-2 text-sm rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-slate-50 dark:bg-slate-900"
          >
            <option value="">All Publication Years</option>
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <select
            value={researchArea}
            onChange={(e) => setResearchArea(e.target.value)}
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
            value={university}
            onChange={(e) => setUniversity(e.target.value)}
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
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            className="px-3 py-2 text-sm rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-slate-50 dark:bg-slate-900"
          >
            <option value="">All Departments</option>
            {state.departments.map((d) => (
              <option key={d.id} value={d.name}>
                {d.name}
              </option>
            ))}
          </select>
          {isPapers && (
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="px-3 py-2 text-sm rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-slate-50 dark:bg-slate-900"
            >
              <option value="">All Categories</option>
              {state.categories.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          )}
          <button
            type="button"
            onClick={resetFilters}
            className="px-3 py-2 text-sm rounded-lg border border-[#CBD5E1] dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700 font-medium"
          >
            Clear Filters
          </button>
        </div>
      </div>

      {/* Content Views */}
      {table.paginatedItems.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 rounded-xl">
          <EmptyState title="No published records match your filters" />
        </div>
      ) : (
        <>
          {viewMode === 'table' && (
            <div className="bg-white dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 rounded-xl overflow-hidden shadow-xs">
              <div className="overflow-x-auto max-h-[580px]">
                <table className="w-full text-left border-collapse text-sm">
                  <thead className="sticky top-0 z-10 bg-slate-100 dark:bg-slate-900 text-xs uppercase text-slate-600 dark:text-slate-300 border-b border-[#CBD5E1] dark:border-slate-700">
                    <tr>
                      <th className="px-4 py-3 font-semibold">ID</th>
                      <th className="px-4 py-3 font-semibold">Title</th>
                      <th className="px-4 py-3 font-semibold">{isPapers ? 'Researcher' : 'Scholar & Guide'}</th>
                      <th className="px-4 py-3 font-semibold">Research Area</th>
                      <th className="px-4 py-3 font-semibold">University</th>
                      <th className="px-4 py-3 font-semibold">Year</th>
                      <th className="px-4 py-3 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                    {table.paginatedItems.map((item) => {
                      const id = isPapers ? item.paperId : item.thesisId;
                      return (
                        <tr key={id} className="hover:bg-slate-50 dark:hover:bg-slate-700/40">
                          <td className="px-4 py-3 font-semibold text-[var(--erp-primary)] dark:text-sky-300 whitespace-nowrap">
                            {id}
                          </td>
                          <td className="px-4 py-3 max-w-sm">
                            <p className="font-medium line-clamp-1">{item.title}</p>
                            <p className="text-xs text-slate-500">{item.department}</p>
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            {isPapers ? item.researcherName : `${item.researchScholar} (Guide: ${item.guideName})`}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">{item.researchArea}</td>
                          <td className="px-4 py-3 max-w-[180px] truncate">{item.university}</td>
                          <td className="px-4 py-3 whitespace-nowrap">{item.year}</td>
                          <td className="px-4 py-3 text-right whitespace-nowrap">{renderItemActions(item)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <Pagination
                currentPage={table.currentPage}
                totalPages={table.totalPages}
                totalItems={table.totalItems}
                pageSize={table.pageSize}
                onPageChange={table.setCurrentPage}
                onPageSizeChange={table.setPageSize}
              />
            </div>
          )}

          {(viewMode === 'grid' || viewMode === 'cards') && (
            <div className="space-y-4">
              <div
                className={`grid gap-4 ${
                  viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3' : 'grid-cols-1 md:grid-cols-2'
                }`}
              >
                {table.paginatedItems.map((item) => {
                  const id = isPapers ? item.paperId : item.thesisId;
                  return (
                    <div
                      key={id}
                      className="bg-white dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 rounded-xl p-5 flex flex-col justify-between shadow-xs hover:shadow-md transition"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="text-xs font-bold text-[var(--erp-primary)] dark:text-sky-300">{id}</span>
                          <StatusBadge status={item.status} />
                        </div>
                        <h3 className="font-bold text-slate-900 dark:text-white line-clamp-2 mb-2">{item.title}</h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mb-3">{item.abstract}</p>
                      </div>
                      <div className="pt-3 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between gap-2 text-xs">
                        <span className="font-medium truncate max-w-[55%]">
                          {isPapers ? item.researcherName : item.researchScholar} • {item.year}
                        </span>
                        {renderItemActions(item)}
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="bg-white dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 rounded-xl overflow-hidden">
                <Pagination
                  currentPage={table.currentPage}
                  totalPages={table.totalPages}
                  totalItems={table.totalItems}
                  pageSize={table.pageSize}
                  onPageChange={table.setCurrentPage}
                  onPageSizeChange={table.setPageSize}
                />
              </div>
            </div>
          )}

          {viewMode === 'list' && (
            <div className="bg-white dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 rounded-xl overflow-hidden divide-y divide-slate-200 dark:divide-slate-700">
              {table.paginatedItems.map((item) => {
                const id = isPapers ? item.paperId : item.thesisId;
                return (
                  <div
                    key={id}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-700/40"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-bold text-[var(--erp-primary)] dark:text-sky-300">{id}</span>
                        <span className="text-xs text-slate-400">•</span>
                        <span className="text-xs font-medium text-[#2E8B57]">{item.researchArea}</span>
                        <span className="text-xs text-slate-400">•</span>
                        <span className="text-xs text-slate-500">{item.year}</span>
                      </div>
                      <h4 className="font-semibold text-sm text-slate-900 dark:text-white truncate">{item.title}</h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {isPapers ? item.researcherName : `${item.researchScholar} (Guide: ${item.guideName})`} —{' '}
                        {item.university}
                      </p>
                    </div>
                    <div className="shrink-0">{renderItemActions(item)}</div>
                  </div>
                );
              })}
              <Pagination
                currentPage={table.currentPage}
                totalPages={table.totalPages}
                totalItems={table.totalItems}
                pageSize={table.pageSize}
                onPageChange={table.setCurrentPage}
                onPageSizeChange={table.setPageSize}
              />
            </div>
          )}
        </>
      )}

      {/* View Modal */}
      <Modal
        isOpen={Boolean(selectedItem)}
        onClose={() => setSelectedItem(null)}
        title={selectedItem ? `${isPapers ? selectedItem.paperId : selectedItem.thesisId} — Published Record` : ''}
        size={isPapers ? 'lg' : 'xl'}
      >
        {selectedItem && (
          <div className="space-y-4">
            {isPapers ? <PaperDetailsView paper={selectedItem} /> : <ThesisDetailsView thesis={selectedItem} />}
            <div className="flex flex-wrap justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-700">
              <button
                type="button"
                onClick={() => {
                  const target = selectedItem;
                  setSelectedItem(null);
                  setEditingItem(target);
                }}
                className="px-4 py-2 rounded-lg bg-[var(--erp-primary)] text-white text-xs font-semibold"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = selectedItem;
                  setSelectedItem(null);
                  setConfirmDeleteItem(target);
                }}
                className="px-4 py-2 rounded-lg bg-rose-600 text-white text-xs font-semibold"
              >
                Delete
              </button>
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                className="px-4 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 text-xs font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Edit Modal */}
      {isPapers ? (
        <PaperFormModal
          isOpen={Boolean(editingItem)}
          onClose={() => setEditingItem(null)}
          initialPaper={editingItem}
        />
      ) : (
        <ThesisFormModal
          isOpen={Boolean(editingItem)}
          onClose={() => setEditingItem(null)}
          initialThesis={editingItem}
        />
      )}

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(confirmDeleteItem)}
        onClose={() => setConfirmDeleteItem(null)}
        onConfirm={() =>
          isPapers
            ? deletePaper(confirmDeleteItem.paperId)
            : deleteThesis(confirmDeleteItem.thesisId)
        }
        title={isPapers ? 'Delete Published Paper' : 'Delete Published Thesis'}
        message={`Are you sure you want to delete "${confirmDeleteItem?.title}" (${
          isPapers ? confirmDeleteItem?.paperId : confirmDeleteItem?.thesisId
        })?`}
        confirmText="Delete"
      />
    </div>
  );
}
