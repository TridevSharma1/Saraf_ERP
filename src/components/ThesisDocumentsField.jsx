'use client';

import { getDocumentBadgeClasses, getDocumentType } from '../utils/helpers';
import { Icon } from './Icons';
import { StoredDocumentLink } from './StoredDocumentLink';

/**
 * Displays uploaded documents as clickable badges/links and optionally provides a multi-file uploader.
 */
export function ThesisDocumentsField({
  documents = [],
  readOnly = false,
  accept = '',
  uploadLabel = 'Upload Document',
  uploading = false,
  onFilesSelected,
  onRemove,
  emptyText = 'No documents uploaded'
}) {
  const docs = Array.isArray(documents) ? documents : [];

  const handleFileChange = (e) => {
    const files = e.target.files;
    if (files && files.length > 0 && onFilesSelected) {
      onFilesSelected(files);
    }
    e.target.value = '';
  };

  return (
    <div className="space-y-1.5">
      {!readOnly && (
        <div className="flex flex-wrap items-center gap-2">
          <label
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-dashed border-[#0F4C81]/50 dark:border-sky-500/50 bg-white dark:bg-slate-900 text-[11px] font-semibold text-[var(--erp-primary)] dark:text-sky-300 hover:bg-sky-50 dark:hover:bg-slate-800 transition ${
              uploading ? 'opacity-60 pointer-events-none' : 'cursor-pointer'
            }`}
          >
            <Icon name="plus" className="w-3 h-3" />
            <span>{uploading ? 'Uploading...' : uploadLabel}</span>
            <input
              type="file"
              multiple
              accept={accept || undefined}
              disabled={uploading}
              onChange={handleFileChange}
              className="hidden"
            />
          </label>
          {docs.length > 0 && (
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              {docs.length} file{docs.length === 1 ? '' : 's'} attached
            </span>
          )}
        </div>
      )}

      {docs.length > 0 ? (
        <div className="flex flex-wrap gap-1.5">
          {docs.map((doc, idx) => {
            const docType = doc.fileType || getDocumentType(doc.originalName || doc.url);
            const badgeCls = getDocumentBadgeClasses(docType);
            const name = doc.originalName || `Document ${idx + 1}`;
            return (
              <div
                key={`${doc.publicId || doc.url || name}-${idx}`}
                className="inline-flex items-center gap-1.5 max-w-full px-2 py-1 rounded-lg border border-[#CBD5E1] dark:border-slate-700 bg-white dark:bg-slate-900 text-[11px]"
              >
                <span className={`px-1.5 py-0.2 rounded text-[10px] font-bold border shrink-0 ${badgeCls}`}>
                  {docType}
                </span>
                {doc.url ? (
                  <StoredDocumentLink
                    url={doc.url}
                    publicId={doc.publicId}
                    fileName={name}
                    label={name}
                    className="text-slate-700 dark:text-slate-200 hover:text-[var(--erp-primary)] dark:hover:text-sky-300 underline truncate max-w-[180px]"
                  />
                ) : (
                  <span className="text-slate-700 dark:text-slate-200 truncate max-w-[180px]" title={name}>
                    {name}
                  </span>
                )}
                {!readOnly && onRemove && (
                  <button
                    type="button"
                    onClick={() => onRemove(idx)}
                    title="Remove document"
                    className="p-0.5 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 shrink-0"
                  >
                    <Icon name="x" className="w-3 h-3" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        readOnly && <span className="text-[11px] text-slate-400">{emptyText}</span>
      )}
    </div>
  );
}
