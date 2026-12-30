'use client';

import { StoredDocumentLink } from './StoredDocumentLink';
import { StatusBadge } from './UiPrimitives';

/**
 * Comprehensive Research Paper detail renderer used in Research Paper Publication and Published Research Papers.
 */
export function PaperDetailsView({ paper }) {
  if (!paper) return null;

  const authors = (paper.authors || []).filter((a) => a.name?.trim() || a.affiliation?.trim());

  return (
    <div className="space-y-4 text-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold text-[#0F4C81] dark:text-sky-300">{paper.paperId}</span>
            {paper.publicationType && (
              <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#F4A300]/15 text-[#9a6700] dark:text-amber-300">
                {paper.publicationType}
              </span>
            )}
          </div>
          <h4 className="text-lg font-bold text-slate-900 dark:text-white">{paper.title}</h4>
        </div>
        <StatusBadge status={paper.status} />
      </div>

      {/* Journal & Publication Metadata */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-[#CBD5E1] dark:border-slate-700 text-xs">
        <p><strong>Type of Publication:</strong> {paper.publicationType || '—'}</p>
        <p><strong>ISSN No.:</strong> {paper.issnNo || '—'}</p>
        <p><strong>Journal Name:</strong> {paper.journalName || '—'}</p>
        <p><strong>Publication Name:</strong> {paper.publicationName || '—'}</p>
        <p><strong>Publication Agency:</strong> {paper.publicationAgency || '—'}</p>
        <p><strong>Category:</strong> {paper.category || '—'}</p>
        <p><strong>Research Area:</strong> {paper.researchArea || '—'}</p>
        <p><strong>Publication Date:</strong> {paper.publicationDate || '—'}</p>
        <p><strong>University:</strong> {paper.university || '—'}</p>
        <p><strong>Department:</strong> {paper.department || '—'}</p>
        <p><strong>Email:</strong> {paper.email}</p>
        <p><strong>Phone:</strong> {paper.phone || '—'}</p>
        <p>
          <strong>Document File:</strong>{' '}
          {paper.paperPdf ? (
            paper.paperPdf.startsWith('http') ? (
              <StoredDocumentLink
                url={paper.paperPdf}
                publicId={paper.paperPdfPublicId}
                fileName={paper.paperPdfName || 'paper-document'}
                label={paper.paperPdfName || 'View / Download Document'}
                className="text-[#0F4C81] dark:text-sky-300 underline font-medium"
              />
            ) : (
              paper.paperPdf
            )
          ) : (
            'N/A'
          )}
        </p>
        <p><strong>Keywords:</strong> {paper.keywords}</p>
      </div>

      {/* Authors 1-5 */}
      <div>
        <h5 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
          Authors &amp; Affiliations
        </h5>
        {authors.length > 0 ? (
          <div className="overflow-x-auto border border-[#CBD5E1] dark:border-slate-700 rounded-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300">
                <tr>
                  <th className="px-3 py-2 font-semibold">#</th>
                  <th className="px-3 py-2 font-semibold">Author Name</th>
                  <th className="px-3 py-2 font-semibold">Affiliation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                {authors.map((a, idx) => (
                  <tr key={idx}>
                    <td className="px-3 py-2 font-semibold text-[#0F4C81] dark:text-sky-300">
                      Author-{idx + 1}
                    </td>
                    <td className="px-3 py-2 font-medium">{a.name || '—'}</td>
                    <td className="px-3 py-2 text-slate-600 dark:text-slate-300">{a.affiliation || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-xs text-slate-500">
            Author-1: {paper.researcherName} {paper.coAuthor ? `| Co-Author: ${paper.coAuthor}` : ''}
          </p>
        )}
      </div>

      <div>
        <p className="text-xs font-semibold uppercase text-slate-500 mb-1">Abstract</p>
        <p className="text-slate-700 dark:text-slate-300 leading-relaxed text-xs">{paper.abstract}</p>
      </div>
      {paper.remarks && (
        <div>
          <p className="text-xs font-semibold uppercase text-slate-500 mb-1">Editorial Remarks</p>
          <p className="text-slate-700 dark:text-slate-300 text-xs">{paper.remarks}</p>
        </div>
      )}
    </div>
  );
}
