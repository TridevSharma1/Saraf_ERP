'use client';

import { useState } from 'react';
import { getStatusBadgeClasses } from '../utils/helpers';
import { Icon } from './Icons';

export function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusBadgeClasses(
        status
      )}`}
    >
      {status}
    </span>
  );
}

export function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">{title}</h1>
        {subtitle && <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
    </div>
  );
}

export function StatCard({ title, value, subtitle, icon, accent = 'blue', onClick }) {
  const accentMap = {
    blue: 'bg-[#0F4C81]/10 text-[#0F4C81] dark:bg-sky-900/40 dark:text-sky-300',
    green: 'bg-[#2E8B57]/10 text-[#2E8B57] dark:bg-emerald-900/40 dark:text-emerald-300',
    gold: 'bg-[#F4A300]/15 text-[#b57700] dark:bg-amber-900/40 dark:text-amber-300',
    rose: 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300'
  };

  return (
    <div
      onClick={onClick}
      className={`bg-white dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 rounded-xl p-5 shadow-xs transition-all ${
        onClick ? 'cursor-pointer hover:shadow-md hover:border-[#0F4C81]/50' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {title}
          </p>
          <p className="text-2xl font-bold text-slate-900 dark:text-white mt-2">{value}</p>
          {subtitle && <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{subtitle}</p>}
        </div>
        <div className={`p-3 rounded-lg ${accentMap[accent] || accentMap.blue}`}>
          <Icon name={icon} className="w-6 h-6" />
        </div>
      </div>
    </div>
  );
}

export function Modal({ isOpen, onClose, title, children, size = 'lg' }) {
  if (!isOpen) return null;
  const maxW =
    size === 'sm' ? 'max-w-md' : size === 'md' ? 'max-w-xl' : size === 'xl' ? 'max-w-4xl' : 'max-w-2xl';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div
        className={`w-full ${maxW} bg-white dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 rounded-2xl shadow-2xl max-h-[90vh] flex flex-col overflow-hidden`}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#CBD5E1] dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/40">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-700 hover:bg-slate-200/70 dark:hover:bg-slate-700 dark:text-slate-400 transition"
            aria-label="Close modal"
          >
            <Icon name="x" className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}

export function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm Action',
  message = 'Are you sure you want to proceed?',
  confirmText = 'Confirm',
  variant = 'danger'
}) {
  const [confirming, setConfirming] = useState(false);

  if (!isOpen) return null;
  const btnCls =
    variant === 'danger'
      ? 'bg-rose-600 hover:bg-rose-700 text-white'
      : variant === 'success'
      ? 'bg-[#2E8B57] hover:bg-[#246e44] text-white'
      : 'bg-[#0F4C81] hover:bg-[#0b3a63] text-white';

  const handleConfirm = async () => {
    setConfirming(true);
    try {
      await onConfirm();
    } finally {
      setConfirming(false);
      onClose();
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="sm">
      <p className="text-sm text-slate-600 dark:text-slate-300 mb-6">{message}</p>
      <div className="flex justify-end gap-3">
        <button
          type="button"
          disabled={confirming}
          onClick={onClose}
          className="px-4 py-2 text-sm font-medium rounded-lg border border-[#CBD5E1] dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition"
        >
          Cancel
        </button>
        <button
          type="button"
          disabled={confirming}
          onClick={handleConfirm}
          className={`px-4 py-2 text-sm font-medium rounded-lg disabled:opacity-60 transition ${btnCls}`}
        >
          {confirming ? 'Please wait...' : confirmText}
        </button>
      </div>
    </Modal>
  );
}

export function Pagination({ currentPage, totalPages, totalItems, pageSize, onPageChange, onPageSizeChange }) {
  const start = totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const end = Math.min(currentPage * pageSize, totalItems);

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 border-t border-[#CBD5E1] dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/30 text-xs text-slate-600 dark:text-slate-400">
      <div className="flex items-center gap-3">
        <span>
          Showing <strong className="text-slate-900 dark:text-slate-200">{start}</strong>–
          <strong className="text-slate-900 dark:text-slate-200">{end}</strong> of{' '}
          <strong className="text-slate-900 dark:text-slate-200">{totalItems}</strong> records
        </span>
        {onPageSizeChange && (
          <select
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            className="rounded-md border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-800 px-2 py-1 text-xs"
          >
            {[10, 20, 50].map((size) => (
              <option key={size} value={size}>
                {size} / page
              </option>
            ))}
          </select>
        )}
      </div>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(1)}
          className="px-2.5 py-1 rounded-md border border-[#CBD5E1] dark:border-slate-600 disabled:opacity-40 hover:bg-white dark:hover:bg-slate-700 transition"
        >
          First
        </button>
        <button
          type="button"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
          className="px-2.5 py-1 rounded-md border border-[#CBD5E1] dark:border-slate-600 disabled:opacity-40 hover:bg-white dark:hover:bg-slate-700 transition"
        >
          Prev
        </button>
        <span className="px-2 font-medium text-slate-800 dark:text-slate-200">
          Page {currentPage} of {totalPages}
        </span>
        <button
          type="button"
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          className="px-2.5 py-1 rounded-md border border-[#CBD5E1] dark:border-slate-600 disabled:opacity-40 hover:bg-white dark:hover:bg-slate-700 transition"
        >
          Next
        </button>
        <button
          type="button"
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(totalPages)}
          className="px-2.5 py-1 rounded-md border border-[#CBD5E1] dark:border-slate-600 disabled:opacity-40 hover:bg-white dark:hover:bg-slate-700 transition"
        >
          Last
        </button>
      </div>
    </div>
  );
}

export function TableSkeleton({ rows = 6, cols = 6 }) {
  return (
    <div className="p-4 space-y-3">
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="grid gap-3" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
          {Array.from({ length: cols }).map((__, c) => (
            <div key={c} className="h-5 rounded skeleton-shimmer" />
          ))}
        </div>
      ))}
    </div>
  );
}

export function EmptyState({ title = 'No records found', description = 'Try adjusting your search or filter criteria.', action }) {
  return (
    <div className="flex flex-col items-center justify-center py-14 px-4 text-center">
      <div className="w-14 h-14 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 mb-3">
        <Icon name="document" className="w-7 h-7" />
      </div>
      <h4 className="text-base font-semibold text-slate-800 dark:text-slate-100">{title}</h4>
      <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-md">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ToastContainer({ toasts, onDismiss }) {
  if (!toasts.length) return null;
  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none">
      {toasts.map((t) => {
        const bg =
          t.type === 'error'
            ? 'bg-rose-600 text-white'
            : t.type === 'info'
            ? 'bg-[#0F4C81] text-white'
            : 'bg-[#2E8B57] text-white';
        return (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-center justify-between gap-3 px-4 py-3 rounded-xl shadow-lg text-sm font-medium ${bg}`}
          >
            <span>{t.message}</span>
            <button type="button" onClick={() => onDismiss(t.id)} className="opacity-80 hover:opacity-100">
              <Icon name="x" className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
