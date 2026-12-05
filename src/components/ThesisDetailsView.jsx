'use client';

import { StatusBadge } from './UiPrimitives';

/**
 * Comprehensive Thesis Detail renderer used in Thesis Management and Published Thesis Repository.
 */
export function ThesisDetailsView({ thesis }) {
  if (!thesis) return null;

  const chapters = thesis.chapters || [];
  const rpPubs = thesis.rpPublications || [];
  const rpPres = thesis.rpPresentations || [];
  const deliv = thesis.deliverables || {};
  const payments = thesis.payments || [];

  const totalPaid = payments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
  const totalCharges = Number(thesis.totalCharges) || 0;
  const balance = Math.max(0, totalCharges - totalPaid);

  const deliverableRows = [
    { label: 'Synopsis', data: deliv.synopsis },
    { label: 'Thesis', data: deliv.thesisDoc },
    { label: 'Thesis for Print', data: deliv.thesisForPrint },
    { label: 'PPT', data: deliv.ppt }
  ];

  return (
    <div className="space-y-5 text-sm">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="text-xs font-bold text-[#2E8B57] dark:text-emerald-300">{thesis.thesisId}</span>
          <h4 className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">{thesis.title}</h4>
        </div>
        <StatusBadge status={thesis.status} />
      </div>

      {/* Section 1: Core & Registration Details */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-[#CBD5E1] dark:border-slate-700 text-xs">
        <p><strong>Name of Researcher:</strong> {thesis.researchScholar}</p>
        <p><strong>Name of University:</strong> {thesis.university}</p>
        <p><strong>Research Centre:</strong> {thesis.researchCentre || '—'}</p>
        <p><strong>Name of Guide:</strong> {thesis.guideName}</p>
        <p><strong>Institute of Employment:</strong> {thesis.instituteOfEmployment || '—'}</p>
        <p><strong>Department:</strong> {thesis.department}</p>
        <p><strong>Registration No.:</strong> {thesis.registrationNo || '—'}</p>
        <p><strong>Proposal for Interview:</strong> {thesis.proposalForInterview || '—'}</p>
        <p><strong>Proposal Approved:</strong> {thesis.proposalApproved || '—'}</p>
        <p><strong>Research Area:</strong> {thesis.researchArea}</p>
        <p><strong>Total Chapters:</strong> {thesis.totalChapters ?? chapters.length}</p>
        <p><strong>Degree Awarded Date:</strong> {thesis.degreeAwardedDate || 'Pending'}</p>
        <p><strong>Approval Date:</strong> {thesis.approvalDate || 'Pending'}</p>
        <p><strong>Year:</strong> {thesis.year}</p>
        <p>
          <strong>PDF File:</strong>{' '}
          {thesis.pdf ? (
            thesis.pdf.startsWith('http') ? (
              <a
                href={thesis.pdf}
                target="_blank"
                rel="noreferrer"
                className="text-[#2E8B57] dark:text-emerald-300 underline font-medium"
              >
                {thesis.pdfName || 'View / Download PDF'}
              </a>
            ) : (
              thesis.pdf
            )
          ) : (
            'N/A'
          )}
        </p>
      </div>

      {/* Section 2: Chapters Tracking */}
      {chapters.length > 0 && (
        <div>
          <h5 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
            Chapter-Wise Progress ({chapters.length} Chapters)
          </h5>
          <div className="overflow-x-auto border border-[#CBD5E1] dark:border-slate-700 rounded-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300">
                <tr>
                  <th className="px-3 py-2 font-semibold">Chapter</th>
                  <th className="px-3 py-2 font-semibold">Staff Name</th>
                  <th className="px-3 py-2 font-semibold">Draft (Staff)</th>
                  <th className="px-3 py-2 font-semibold">Final Draft (Staff)</th>
                  <th className="px-3 py-2 font-semibold">Delivered</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                {chapters.map((ch, idx) => (
                  <tr key={idx}>
                    <td className="px-3 py-2 font-medium">{ch.chapterName || `Chapter ${idx + 1}`}</td>
                    <td className="px-3 py-2">{ch.staffName || '—'}</td>
                    <td className="px-3 py-2">{ch.firstDraftStaff || '—'}</td>
                    <td className="px-3 py-2">{ch.finalDraftStaff || '—'}</td>
                    <td className="px-3 py-2">
                      <StatusBadge status={ch.delivered ? 'Delivered' : 'Pending'} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Section 3: RP Publications & Presentations */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-3.5 rounded-xl border border-[#CBD5E1] dark:border-slate-700 space-y-2">
          <h5 className="text-xs font-bold uppercase tracking-wider text-[#0F4C81] dark:text-sky-300">
            RP Publications
          </h5>
          {rpPubs.length === 0 ? (
            <p className="text-xs text-slate-500">No RP publications recorded.</p>
          ) : (
            rpPubs.map((pub, i) => (
              <div key={i} className="text-xs p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900/50 space-y-0.5">
                <p className="font-semibold">RP Publication-{i + 1}: {pub.title || '—'}</p>
                <p className="text-slate-500">
                  Journal: {pub.journalName || '—'} | Date: {pub.publicationDate || '—'}
                </p>
                {pub.doiLink && (
                  <p className="text-[#0F4C81] dark:text-sky-300 truncate">DOI: {pub.doiLink}</p>
                )}
              </div>
            ))
          )}
        </div>

        <div className="p-3.5 rounded-xl border border-[#CBD5E1] dark:border-slate-700 space-y-2">
          <h5 className="text-xs font-bold uppercase tracking-wider text-[#2E8B57] dark:text-emerald-300">
            RP Presentations
          </h5>
          {rpPres.length === 0 ? (
            <p className="text-xs text-slate-500">No RP presentations recorded.</p>
          ) : (
            rpPres.map((pres, i) => (
              <div key={i} className="text-xs p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900/50 space-y-0.5">
                <p className="font-semibold">RP Presentation-{i + 1}: {pres.title || '—'}</p>
                <p className="text-slate-500">
                  Institution: {pres.institutionName || '—'} | Date: {pres.conferenceDate || '—'}
                </p>
                {pres.doiLink && (
                  <p className="text-[#2E8B57] dark:text-emerald-300 truncate">DOI: {pres.doiLink}</p>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Section 4: Deliverables (Synopsis, Thesis, Thesis for Print, PPT) */}
      <div>
        <h5 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
          Document Deliverables &amp; Staff Assignment
        </h5>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          {deliverableRows.map((row) => (
            <div
              key={row.label}
              className="p-3 rounded-xl border border-[#CBD5E1] dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/40 space-y-1"
            >
              <p className="font-bold text-slate-800 dark:text-slate-100">{row.label}</p>
              <p className="text-slate-500">1st Draft: {row.data?.firstDraftStaff || '—'}</p>
              <p className="text-slate-500">Final Draft: {row.data?.finalDraftStaff || '—'}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Section 5: Charges & Payments */}
      <div className="p-4 rounded-xl border border-[#CBD5E1] dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/40 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <p>
            <strong>Total Charges:</strong>{' '}
            <span className="text-sm font-bold text-[#0F4C81] dark:text-sky-300">
              ₹{totalCharges.toLocaleString('en-IN')}
            </span>
          </p>
          <p>
            <strong>Amount Paid:</strong>{' '}
            <span className="text-sm font-bold text-[#2E8B57] dark:text-emerald-300">
              ₹{totalPaid.toLocaleString('en-IN')}
            </span>
          </p>
          <p>
            <strong>Balance Due:</strong>{' '}
            <span className="text-sm font-bold text-amber-600 dark:text-amber-300">
              ₹{balance.toLocaleString('en-IN')}
            </span>
          </p>
        </div>

        {payments.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-slate-500 border-b border-slate-200 dark:border-slate-700">
                <tr>
                  <th className="py-1.5 pr-3">Amount Paid</th>
                  <th className="py-1.5 pr-3">Date</th>
                  <th className="py-1.5 pr-3">Mode</th>
                  <th className="py-1.5">Beneficiary Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                {payments.map((pay, idx) => (
                  <tr key={idx}>
                    <td className="py-1.5 pr-3 font-semibold">₹{Number(pay.amount || 0).toLocaleString('en-IN')}</td>
                    <td className="py-1.5 pr-3">{pay.date || '—'}</td>
                    <td className="py-1.5 pr-3">{pay.mode || '—'}</td>
                    <td className="py-1.5">{pay.beneficiaryDetails || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Abstract & Remarks */}
      <div>
        <p className="text-xs font-semibold uppercase text-slate-500 mb-1">Abstract</p>
        <p className="leading-relaxed text-slate-700 dark:text-slate-300 text-xs">{thesis.abstract}</p>
      </div>
      {thesis.remarks && (
        <div>
          <p className="text-xs font-semibold uppercase text-slate-500 mb-1">Remarks</p>
          <p className="text-slate-700 dark:text-slate-300 text-xs">{thesis.remarks}</p>
        </div>
      )}
    </div>
  );
}
