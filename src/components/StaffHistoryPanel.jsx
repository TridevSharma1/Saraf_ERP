'use client';

import { useEffect, useState } from 'react';
import { useErp } from '../hooks/useErp';
import { apiService } from '../services/apiService';
import { exportToCsv } from '../utils/helpers';
import { SECTION_LABEL_MAP } from '../utils/permissions';
import { Icon } from './Icons';
import { EmptyState, Modal, Pagination } from './UiPrimitives';

const SECTION_OPTIONS = [
  { value: '', label: 'All Sections' },
  { value: 'papers', label: 'Research Papers' },
  { value: 'theses', label: 'Thesis Publication' },
  { value: 'researchers', label: 'Researchers' },
  { value: 'categories', label: 'Categories' },
  { value: 'departments', label: 'Departments' },
  { value: 'universities', label: 'Universities' },
  { value: 'journals', label: 'Journals' },
  { value: 'staff', label: 'Staff Management' },
  { value: 'settings', label: 'Settings' },
  { value: 'upload', label: 'Document Uploads' },
  { value: 'auth', label: 'Logins & Profiles' }
];

const TYPE_OPTIONS = [
  { value: '', label: 'All Actions' },
  { value: 'create', label: 'Created' },
  { value: 'update', label: 'Updated' },
  { value: 'approve', label: 'Approved / Published' },
  { value: 'reject', label: 'Rejected' },
  { value: 'delete', label: 'Deleted' },
  { value: 'upload', label: 'File Upload' },
  { value: 'login', label: 'Sign In' }
];

function getTypeBadgeClasses(type) {
  switch (type) {
    case 'create':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800';
    case 'update':
      return 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800';
    case 'approve':
      return 'bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/60 dark:text-teal-300 dark:border-teal-800';
    case 'reject':
    case 'delete':
      return 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800';
    case 'upload':
      return 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800';
    case 'login':
      return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800';
    default:
      return 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700';
  }
}

function formatDateTime(value) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
}

function formatSectionLabel(section) {
  if (!section) return 'General';
  if (SECTION_LABEL_MAP[section]) return SECTION_LABEL_MAP[section];
  const found = SECTION_OPTIONS.find((s) => s.value === section);
  return found ? found.label : section;
}

export function StaffHistoryPanel({ staffList = [], initialStaffFilter = '' }) {
  const { addToast } = useErp();

  const [staffFilter, setStaffFilter] = useState(initialStaffFilter);
  const [accountType, setAccountType] = useState('');
  const [section, setSection] = useState('');
  const [type, setType] = useState('');
  const [search, setSearch] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);

  const [reloadTick, setReloadTick] = useState(0);
  const [loading, setLoading] = useState(true);
  const [activities, setActivities] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [summary, setSummary] = useState({ total: 0, staffActions: 0, updates: 0, creates: 0, deletes: 0 });
  const [selectedActivity, setSelectedActivity] = useState(null);

  useEffect(() => {
    let cancelled = false;
    apiService
      .getActivities({
        staffId: staffFilter,
        accountType: staffFilter ? '' : accountType,
        section,
        type,
        search,
        fromDate,
        toDate,
        page,
        limit
      })
      .then((res) => {
        if (cancelled) return;
        setActivities(res.activities || []);
        setTotal(res.total || 0);
        setTotalPages(res.totalPages || 1);
        setSummary(res.summary || { total: 0, staffActions: 0, updates: 0, creates: 0, deletes: 0 });
      })
      .catch((err) => {
        if (!cancelled) {
          addToast(err.message || 'Failed to load activity history.', 'error');
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [staffFilter, accountType, section, type, search, fromDate, toDate, page, limit, reloadTick, addToast]);

  const triggerRefresh = () => {
    setLoading(true);
    setReloadTick((t) => t + 1);
  };

  const resetFilters = () => {
    setLoading(true);
    setStaffFilter('');
    setAccountType('');
    setSection('');
    setType('');
    setSearch('');
    setFromDate('');
    setToDate('');
    setPage(1);
  };

  const handleExportCsv = () => {
    if (activities.length === 0) {
      addToast('No activity records on this page to export.', 'info');
      return;
    }
    const rows = activities.map((act) => ({
      Timestamp: formatDateTime(act.createdAt),
      User: act.user,
      Role: act.accountType === 'staff' ? `Staff (${act.staffId || '—'})` : 'Admin',
      Email: act.userEmail || '',
      Section: formatSectionLabel(act.section),
      ActionType: act.type,
      Action: act.action,
      TargetID: act.targetId || '',
      TargetTitle: act.targetTitle || '',
      ChangesCount: (act.changes || []).length,
      ChangesSummary: (act.changes || [])
        .map((c) => `${c.label || c.field}: "${c.from}" -> "${c.to}"`)
        .join(' | ')
    }));
    exportToCsv(`staff_work_history_${new Date().toISOString().slice(0, 10)}.csv`, rows);
    addToast(`Exported ${rows.length} history entries to CSV.`);
  };

  return (
    <div className="space-y-4">
      {/* Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[
          { label: 'Total Events', val: summary.total, cls: 'text-[var(--erp-primary)] dark:text-sky-300' },
          { label: 'Staff Actions', val: summary.staffActions, cls: 'text-[#2E8B57] dark:text-emerald-300' },
          { label: 'Created', val: summary.creates, cls: 'text-emerald-600 dark:text-emerald-400' },
          { label: 'Updated', val: summary.updates, cls: 'text-sky-600 dark:text-sky-400' },
          { label: 'Deleted / Rejected', val: summary.deletes, cls: 'text-rose-600 dark:text-rose-400' }
        ].map((card) => (
          <div
            key={card.label}
            className="bg-white dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 rounded-xl p-3.5"
          >
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">{card.label}</p>
            <p className={`text-xl font-bold mt-1 ${card.cls}`}>{card.val}</p>
          </div>
        ))}
      </div>

      {/* Filters Bar */}
      <div className="bg-white dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 rounded-xl p-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <div className="relative lg:col-span-2">
            <span className="absolute left-3 top-2.5 text-slate-400">
              <Icon name="search" className="w-4 h-4" />
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search action, target ID, changed field or value..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-slate-50 dark:bg-slate-900"
            />
          </div>

          <select
            value={staffFilter}
            onChange={(e) => {
              setStaffFilter(e.target.value);
              if (e.target.value) setAccountType('');
              setPage(1);
            }}
            className="px-3 py-2 text-xs rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-slate-50 dark:bg-slate-900"
          >
            <option value="">All Staff &amp; Admin</option>
            {staffList.map((s) => (
              <option key={s.staffId} value={s.staffId}>
                {s.name} ({s.staffId})
              </option>
            ))}
          </select>

          <select
            value={staffFilter ? '' : accountType}
            disabled={Boolean(staffFilter)}
            onChange={(e) => {
              setAccountType(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 text-xs rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-slate-50 dark:bg-slate-900 disabled:opacity-60"
          >
            <option value="">All Account Types</option>
            <option value="staff">Staff Only</option>
            <option value="admin">Admin Only</option>
          </select>

          <select
            value={section}
            onChange={(e) => {
              setSection(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 text-xs rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-slate-50 dark:bg-slate-900"
          >
            {SECTION_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <select
            value={type}
            onChange={(e) => {
              setType(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 text-xs rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-slate-50 dark:bg-slate-900"
          >
            {TYPE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <label className="text-slate-500 font-medium">From:</label>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => {
                setFromDate(e.target.value);
                setPage(1);
              }}
              className="px-2.5 py-1.5 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-slate-50 dark:bg-slate-900"
            />
            <label className="text-slate-500 font-medium">To:</label>
            <input
              type="date"
              value={toDate}
              onChange={(e) => {
                setToDate(e.target.value);
                setPage(1);
              }}
              className="px-2.5 py-1.5 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-slate-50 dark:bg-slate-900"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={triggerRefresh}
              className="px-3 py-1.5 rounded-lg border border-[#CBD5E1] dark:border-slate-600 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-700"
            >
              Refresh
            </button>
            <button
              type="button"
              onClick={resetFilters}
              className="px-3 py-1.5 rounded-lg border border-[#CBD5E1] dark:border-slate-600 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-700"
            >
              Reset Filters
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              className="px-3 py-1.5 rounded-lg bg-[#2E8B57] hover:bg-[#246e44] text-white text-xs font-medium inline-flex items-center gap-1.5"
            >
              <Icon name="download" className="w-3.5 h-3.5" /> Export CSV
            </button>
          </div>
        </div>
      </div>

      {/* History List */}
      <div className="bg-white dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 rounded-xl overflow-hidden shadow-xs">
        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">Loading work &amp; change history...</div>
        ) : activities.length === 0 ? (
          <EmptyState
            title="No matching history records"
            description="No staff or admin actions match the selected filters."
          />
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-slate-700">
            {activities.map((act) => {
              const changes = act.changes || [];
              const previewChanges = changes.slice(0, 3);
              const hasMoreChanges = changes.length > 3;
              const isStaffActor = act.accountType === 'staff';
              return (
                <div key={act.id} className="p-4 hover:bg-slate-50/70 dark:hover:bg-slate-700/20 space-y-2.5">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border uppercase ${getTypeBadgeClasses(
                            act.type
                          )}`}
                        >
                          {act.type}
                        </span>
                        {act.section && (
                          <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-200">
                            {formatSectionLabel(act.section)}
                          </span>
                        )}
                        <span className="text-sm font-bold text-slate-900 dark:text-white">{act.action}</span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                        <span>
                          By <strong className="text-slate-800 dark:text-slate-200">{act.user}</strong>{' '}
                          <span
                            className={`ml-1 px-1.5 py-0.2 rounded text-[10px] font-semibold ${
                              isStaffActor
                                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                                : 'bg-sky-100 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300'
                            }`}
                          >
                            {isStaffActor ? `Staff${act.staffId ? ` • ${act.staffId}` : ''}` : 'Admin'}
                          </span>
                        </span>
                        {act.userEmail && <span>({act.userEmail})</span>}
                        {act.targetTitle && (
                          <span className="truncate max-w-md">
                            Target: <strong className="text-slate-700 dark:text-slate-300">{act.targetTitle}</strong>
                          </span>
                        )}
                        {act.details && <span>• {act.details}</span>}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <div className="text-right">
                        <p className="text-xs font-medium text-slate-700 dark:text-slate-300">
                          {formatDateTime(act.createdAt)}
                        </p>
                        <p className="text-[11px] text-slate-400">{act.time}</p>
                      </div>
                      {changes.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setSelectedActivity(act)}
                          className="px-2.5 py-1.5 rounded-lg border border-[#CBD5E1] dark:border-slate-600 text-xs font-semibold text-[var(--erp-primary)] dark:text-sky-300 hover:bg-sky-50 dark:hover:bg-slate-700"
                        >
                          View Changes ({changes.length})
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Inline preview of changes */}
                  {previewChanges.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2 pt-1">
                      {previewChanges.map((ch, idx) => (
                        <div
                          key={`${ch.field}-${idx}`}
                          className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-900/50 text-[11px] space-y-0.5"
                        >
                          <p className="font-semibold text-slate-700 dark:text-slate-200 truncate">
                            {ch.label || ch.field}
                          </p>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="px-1.5 py-0.5 rounded bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 line-through truncate max-w-[140px]">
                              {String(ch.from ?? '—')}
                            </span>
                            <span className="text-slate-400">→</span>
                            <span className="px-1.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-medium truncate max-w-[140px]">
                              {String(ch.to ?? '—')}
                            </span>
                          </div>
                        </div>
                      ))}
                      {hasMoreChanges && (
                        <button
                          type="button"
                          onClick={() => setSelectedActivity(act)}
                          className="text-left text-[11px] font-semibold text-[var(--erp-primary)] dark:text-sky-300 hover:underline md:col-span-3"
                        >
                          + {changes.length - 3} more field changes — click to inspect full diff
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <Pagination
          currentPage={page}
          totalPages={totalPages}
          totalItems={total}
          pageSize={limit}
          onPageChange={setPage}
          onPageSizeChange={(nextLimit) => {
            setLimit(nextLimit);
            setPage(1);
          }}
        />
      </div>

      {/* Full Diff Modal */}
      <Modal
        isOpen={Boolean(selectedActivity)}
        onClose={() => setSelectedActivity(null)}
        title={selectedActivity ? `Change Details — ${selectedActivity.action}` : ''}
        size="xl"
      >
        {selectedActivity && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-[#CBD5E1] dark:border-slate-700">
              <p>
                <strong>Performed By:</strong> {selectedActivity.user}{' '}
                ({selectedActivity.accountType === 'staff' ? selectedActivity.staffId || 'Staff' : 'Admin'})
              </p>
              <p><strong>Email:</strong> {selectedActivity.userEmail || '—'}</p>
              <p><strong>Section:</strong> {formatSectionLabel(selectedActivity.section)}</p>
              <p><strong>Timestamp:</strong> {formatDateTime(selectedActivity.createdAt)}</p>
              {selectedActivity.targetId && (
                <p><strong>Target ID:</strong> {selectedActivity.targetId}</p>
              )}
              {selectedActivity.targetTitle && (
                <p className="sm:col-span-3"><strong>Target:</strong> {selectedActivity.targetTitle}</p>
              )}
            </div>

            <div className="overflow-x-auto border border-[#CBD5E1] dark:border-slate-700 rounded-xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300">
                  <tr>
                    <th className="px-3 py-2 font-semibold">Field</th>
                    <th className="px-3 py-2 font-semibold">Previous Value (Before)</th>
                    <th className="px-3 py-2 font-semibold">New Value (After)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                  {(selectedActivity.changes || []).map((ch, idx) => (
                    <tr key={`${ch.field}-${idx}`}>
                      <td className="px-3 py-2 font-semibold text-slate-800 dark:text-slate-100 whitespace-nowrap">
                        {ch.label || ch.field}
                      </td>
                      <td className="px-3 py-2 text-rose-700 dark:text-rose-300 bg-rose-50/40 dark:bg-rose-950/20 break-words max-w-xs">
                        {String(ch.from ?? '—')}
                      </td>
                      <td className="px-3 py-2 text-emerald-700 dark:text-emerald-300 bg-emerald-50/40 dark:bg-emerald-950/20 font-medium break-words max-w-xs">
                        {String(ch.to ?? '—')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedActivity(null)}
                className="px-4 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
