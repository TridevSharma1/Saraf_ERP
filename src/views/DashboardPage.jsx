'use client';

import { useMemo } from 'react';
import { Icon } from '../components/Icons';
import { PageHeader, StatCard } from '../components/UiPrimitives';
import { useErp } from '../hooks/useErp';

const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function DashboardPage() {
  const { state, setActivePage, canAccessPage, isAdmin, openStaffHistory } = useErp();
  const currentYear = new Date().getFullYear();
  const todayStr = new Date().toISOString().slice(0, 10);
  const navigateIfAllowed = (sectionId) => (canAccessPage(sectionId) ? () => setActivePage(sectionId) : undefined);

  const stats = useMemo(() => {
    const publishedPapers = state.papers.filter((p) => p.status === 'Published');
    const pendingPapers = state.papers.filter((p) => p.status === 'Pending' || p.status === 'Under Review');
    const publishedTheses = state.theses.filter((t) => t.status === 'Published');
    const pendingTheses = state.theses.filter((t) => t.status === 'Pending' || t.status === 'Under Review');
    const todaysPublications =
      publishedPapers.filter((p) => p.publicationDate === todayStr).length +
      publishedTheses.filter((t) => t.approvalDate === todayStr).length;

    return {
      totalPapers: state.papers.length,
      totalTheses: state.theses.length,
      publishedPapers: publishedPapers.length,
      publishedTheses: publishedTheses.length,
      pendingPapers: pendingPapers.length,
      pendingTheses: pendingTheses.length,
      researchers: state.researchers.length,
      todaysPublications
    };
  }, [state, todayStr]);

  const monthlyAnalytics = useMemo(() => {
    const counts = MONTH_LABELS.map((month) => ({ month, papers: 0, theses: 0 }));

    state.papers.forEach((p) => {
      if (p.status !== 'Published') return;
      const dateStr = p.publicationDate || '';
      const year = Number(dateStr.slice(0, 4)) || p.year;
      if (year !== currentYear) return;
      const monthIdx = Number(dateStr.slice(5, 7)) - 1;
      if (monthIdx >= 0 && monthIdx < 12) counts[monthIdx].papers += 1;
    });

    state.theses.forEach((t) => {
      if (t.status !== 'Published') return;
      const dateStr = t.approvalDate || '';
      const year = Number(dateStr.slice(0, 4)) || t.year;
      if (year !== currentYear) return;
      const monthIdx = Number(dateStr.slice(5, 7)) - 1;
      if (monthIdx >= 0 && monthIdx < 12) counts[monthIdx].theses += 1;
    });

    return counts;
  }, [state.papers, state.theses, currentYear]);

  const submissionBreakdown = useMemo(() => {
    const statuses = [
      'Published',
      'Accepted',
      'Approved',
      'Pending',
      'Under Review',
      'Revision Required',
      'Rejected',
      'Not Given to Publication'
    ];
    return statuses.map((s) => ({
      label: s,
      papers: state.papers.filter((p) => p.status === s).length,
      theses: state.theses.filter((t) => t.status === s).length
    }));
  }, [state.papers, state.theses]);

  const maxGraphVal = Math.max(
    1,
    ...monthlyAnalytics.map((m) => Math.max(m.papers, m.theses))
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Executive Research Dashboard"
        subtitle={`Welcome back, ${state.adminProfile.name} — ${state.organization.businessName}`}
        actions={
          <>
            {canAccessPage('papers') && (
              <button
                type="button"
                onClick={() => setActivePage('papers')}
                className="px-4 py-2 rounded-lg bg-[var(--erp-primary)] hover:bg-[var(--erp-primary-hover)] text-white text-sm font-medium flex items-center gap-2 transition"
              >
                <Icon name="plus" className="w-4 h-4" /> New Research Paper
              </button>
            )}
            {canAccessPage('theses') && (
              <button
                type="button"
                onClick={() => setActivePage('theses')}
                className="px-4 py-2 rounded-lg bg-[#2E8B57] hover:bg-[#246e44] text-white text-sm font-medium flex items-center gap-2 transition"
              >
                <Icon name="plus" className="w-4 h-4" /> New Thesis
              </button>
            )}
          </>
        }
      />

      {/* 8 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Research Papers"
          value={stats.totalPapers}
          subtitle="All submitted manuscripts"
          icon="document"
          accent="blue"
          onClick={navigateIfAllowed('papers')}
        />
        <StatCard
          title="Total Thesis"
          value={stats.totalTheses}
          subtitle="Doctoral & master theses"
          icon="book"
          accent="blue"
          onClick={navigateIfAllowed('theses')}
        />
        <StatCard
          title="Published Papers"
          value={stats.publishedPapers}
          subtitle="Live in research repository"
          icon="publication"
          accent="green"
          onClick={navigateIfAllowed('published-papers')}
        />
        <StatCard
          title="Published Thesis"
          value={stats.publishedTheses}
          subtitle="Certified & archived"
          icon="certificate"
          accent="green"
          onClick={navigateIfAllowed('published-theses')}
        />
        <StatCard
          title="Pending Papers"
          value={stats.pendingPapers}
          subtitle="Awaiting review or approval"
          icon="inbox"
          accent="gold"
          onClick={navigateIfAllowed('papers')}
        />
        <StatCard
          title="Pending Thesis"
          value={stats.pendingTheses}
          subtitle="Committee review queue"
          icon="inbox"
          accent="gold"
          onClick={navigateIfAllowed('theses')}
        />
        <StatCard
          title="Researchers"
          value={stats.researchers}
          subtitle={`Across ${state.universities.length} universities`}
          icon="users"
          accent="blue"
          onClick={navigateIfAllowed('researchers')}
        />
        <StatCard
          title="Today's Publications"
          value={stats.todaysPublications}
          subtitle={`Published on ${todayStr}`}
          icon="star"
          accent="gold"
          onClick={navigateIfAllowed('published-papers')}
        />
      </div>

      {/* Graph + Submission Statistics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Publication Graph */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 rounded-xl p-5 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Monthly Publication Analytics ({currentYear})
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Research Papers vs. Doctoral Thesis published per month
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-xs bg-[var(--erp-primary)]" /> Research Papers
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-xs bg-[#2E8B57]" /> Thesis
              </span>
            </div>
          </div>

          <div className="h-64 flex items-end justify-between gap-2 pt-4 pb-2 border-b border-slate-200 dark:border-slate-700">
            {monthlyAnalytics.map((m) => {
              const paperH = Math.round((m.papers / maxGraphVal) * 100);
              const thesisH = Math.round((m.theses / maxGraphVal) * 100);
              return (
                <div key={m.month} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                  <div className="w-full flex items-end justify-center gap-1 h-full">
                    <div
                      style={{ height: `${paperH}%` }}
                      title={`${m.month} Papers: ${m.papers}`}
                      className="w-2.5 sm:w-3.5 rounded-t-md bg-[var(--erp-primary)] group-hover:bg-[var(--erp-primary-hover)] transition-all"
                    />
                    <div
                      style={{ height: `${thesisH}%` }}
                      title={`${m.month} Thesis: ${m.theses}`}
                      className="w-2.5 sm:w-3.5 rounded-t-md bg-[#2E8B57] group-hover:bg-[#246e44] transition-all"
                    />
                  </div>
                  <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">{m.month}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Submission Statistics */}
        <div className="bg-white dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 rounded-xl p-5 shadow-xs">
          <h2 className="text-base font-bold text-slate-900 dark:text-white mb-1">Submission Statistics</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            Status distribution across {stats.totalPapers + stats.totalTheses} total submissions
          </p>
          <div className="space-y-3.5">
            {submissionBreakdown.map((item) => {
              const total = item.papers + item.theses;
              const pct = Math.round((total / Math.max(1, stats.totalPapers + stats.totalTheses)) * 100);
              return (
                <div key={item.label}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-medium text-slate-700 dark:text-slate-200">{item.label}</span>
                    <span className="text-slate-500 dark:text-slate-400">
                      {item.papers}P / {item.theses}T ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-700 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[var(--erp-primary)]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent Activities + Quick Directory Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 rounded-xl p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Recent Activities</h2>
            {isAdmin && (
              <button
                type="button"
                onClick={() => openStaffHistory('')}
                className="text-xs font-semibold text-[var(--erp-primary)] dark:text-sky-300 hover:underline"
              >
                View Full History →
              </button>
            )}
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-700">
            {state.activities.slice(0, 6).map((act) => (
              <div key={act.id} className="py-3 flex items-start justify-between gap-3 text-sm">
                <div className="flex items-start gap-3">
                  <span className="w-2 h-2 rounded-full bg-[#F4A300] mt-2 shrink-0" />
                  <div>
                    <p className="font-medium text-slate-800 dark:text-slate-100">{act.action}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">By {act.user}</p>
                  </div>
                </div>
                <span className="text-xs text-slate-400 whitespace-nowrap">{act.time}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Organization & Ecosystem Summary */}
        <div className="bg-white dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 rounded-xl p-5 shadow-xs flex flex-col justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white mb-1">Academic Network Overview</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              Active entities managed under {state.organization.businessName}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                { label: 'Universities', count: state.universities.length, page: 'universities' },
                { label: 'Departments', count: state.departments.length, page: 'departments' },
                { label: 'Categories', count: state.categories.length, page: 'categories' },
                { label: 'Researchers', count: state.researchers.length, page: 'researchers' }
              ].map((box) => (
                <button
                  key={box.label}
                  type="button"
                  onClick={() => setActivePage(box.page)}
                  className="p-3.5 rounded-xl border border-[#CBD5E1] dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/40 hover:border-[#0F4C81] text-left transition"
                >
                  <p className="text-xl font-bold text-[var(--erp-primary)] dark:text-sky-300">{box.count}</p>
                  <p className="text-xs font-medium text-slate-600 dark:text-slate-300 mt-0.5">{box.label}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5 p-3.5 rounded-xl bg-[#0F4C81]/5 dark:bg-sky-950/30 border border-[#0F4C81]/20 text-xs text-slate-600 dark:text-slate-300">
            <p className="font-semibold text-[var(--erp-primary)] dark:text-sky-300">
              {state.organization.businessName} — {state.organization.clientName}
            </p>
            <p className="mt-0.5">{state.organization.address}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
