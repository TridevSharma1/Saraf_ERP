'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Icon } from '../components/Icons';
import { ToastContainer } from '../components/UiPrimitives';
import { useErp } from '../hooks/useErp';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
  { id: 'papers', label: 'Research Paper Publication', icon: 'document' },
  { id: 'theses', label: 'Thesis Publication', icon: 'book' },
  { id: 'published-papers', label: 'Published Research Papers', icon: 'publication' },
  { id: 'published-theses', label: 'Published Thesis', icon: 'certificate' },
  { id: 'researchers', label: 'Researchers', icon: 'users' },
  { id: 'categories', label: 'Categories', icon: 'tag' },
  { id: 'departments', label: 'Departments', icon: 'building' },
  { id: 'universities', label: 'Universities', icon: 'university' },
  { id: 'staff', label: 'Staff Management', icon: 'shield-check', adminOnly: true },
  { id: 'settings', label: 'Settings', icon: 'settings' },
  { id: 'profile', label: 'Profile', icon: 'user' }
];

export function ErpLayout({ children }) {
  const {
    state,
    activePage,
    setActivePage,
    globalSearch,
    setGlobalSearch,
    isAdmin,
    canAccessPage,
    logout,
    toggleDarkMode,
    toasts,
    dismissToast
  } = useErp();

  const visibleNavItems = useMemo(
    () => NAV_ITEMS.filter((item) => (item.adminOnly ? isAdmin : canAccessPage(item.id))),
    [isAdmin, canAccessPage]
  );

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);

  useEffect(() => {
    if (!profileOpen) return;
    const handleOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [profileOpen]);

  const currentNav = visibleNavItems.find((n) => n.id === activePage) || visibleNavItems[0] || NAV_ITEMS[0];

  // Global search results across permitted sections
  const searchResults = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    if (q.length < 2) return null;

    const papers = canAccessPage('papers') || canAccessPage('published-papers')
      ? state.papers
          .filter(
            (p) =>
              (p.title || '').toLowerCase().includes(q) ||
              (p.paperId || '').toLowerCase().includes(q) ||
              (p.researcherName || '').toLowerCase().includes(q)
          )
          .slice(0, 4)
      : [];

    const theses = canAccessPage('theses') || canAccessPage('published-theses')
      ? state.theses
          .filter(
            (t) =>
              (t.title || '').toLowerCase().includes(q) ||
              (t.thesisId || '').toLowerCase().includes(q) ||
              (t.researchScholar || '').toLowerCase().includes(q)
          )
          .slice(0, 4)
      : [];

    const researchers = canAccessPage('researchers')
      ? state.researchers
          .filter(
            (r) =>
              (r.name || '').toLowerCase().includes(q) ||
              (r.researchArea || '').toLowerCase().includes(q)
          )
          .slice(0, 3)
      : [];

    const universities = canAccessPage('universities')
      ? state.universities
          .filter(
            (u) =>
              (u.name || '').toLowerCase().includes(q) ||
              (u.location || '').toLowerCase().includes(q)
          )
          .slice(0, 3)
      : [];

    const departments = canAccessPage('departments')
      ? state.departments
          .filter(
            (d) =>
              (d.name || '').toLowerCase().includes(q) ||
              (d.head || '').toLowerCase().includes(q)
          )
          .slice(0, 3)
      : [];

    return { papers, theses, researchers, universities, departments };
  }, [globalSearch, state, canAccessPage]);

  const handleNavClick = (id) => {
    setActivePage(id);
    setMobileMenuOpen(false);
    setGlobalSearch('');
  };

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] dark:bg-slate-950 text-[#1E293B] dark:text-slate-100">
      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/50 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Left Sidebar */}
      <aside
        style={{ backgroundColor: 'var(--erp-primary)' }}
        className={`fixed lg:sticky top-0 left-0 z-40 h-screen flex flex-col text-white transition-all duration-200 shrink-0 ${
          sidebarCollapsed ? 'w-20' : 'w-72'
        } ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        {/* Brand Header */}
        <div className="flex items-center gap-3 px-4 h-16 border-b border-white/15 shrink-0">
          {state.organization.logoUrl ? (
            <img
              src={state.organization.logoUrl}
              alt={state.organization.businessName || 'Logo'}
              className="w-10 h-10 rounded-xl object-contain bg-white p-0.5 shadow-sm shrink-0"
            />
          ) : (
            <div className="w-10 h-10 rounded-xl bg-[#F4A300] text-slate-950 flex items-center justify-center font-bold shadow-sm shrink-0">
              <Icon name="research" className="w-6 h-6" />
            </div>
          )}
          {!sidebarCollapsed && (
            <div className="min-w-0">
              <p className="text-sm font-bold tracking-tight truncate">
                {state.organization.businessName || 'Saraf Academy'}
              </p>
              <p className="text-[11px] text-sky-200 truncate">
                {state.organization.projectName || 'Research ERP v2.0'}
              </p>
            </div>
          )}
        </div>

        {/* Sidebar Global Search */}
        {!sidebarCollapsed && (
          <div className="p-3 border-b border-white/10 relative">
            <div className="relative">
              <span className="absolute left-3 top-2.5 text-sky-200">
                <Icon name="search" className="w-4 h-4" />
              </span>
              <input
                type="text"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Global search..."
                className="w-full pl-9 pr-8 py-2 text-xs rounded-lg bg-white/10 border border-white/15 text-white placeholder-sky-200/80 focus:outline-none focus:bg-white/15 focus:border-[#F4A300]"
              />
              {globalSearch && (
                <button
                  type="button"
                  onClick={() => setGlobalSearch('')}
                  className="absolute right-2.5 top-2 text-sky-200 hover:text-white"
                >
                  <Icon name="x" className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Global Search Dropdown */}
            {searchResults && (
              <div className="absolute left-3 right-3 top-14 z-50 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-xl shadow-2xl border border-[#CBD5E1] dark:border-slate-700 max-h-80 overflow-y-auto p-2 space-y-2">
                {searchResults.papers.length === 0 &&
                searchResults.theses.length === 0 &&
                searchResults.researchers.length === 0 &&
                searchResults.universities.length === 0 &&
                searchResults.departments.length === 0 ? (
                  <p className="text-xs text-slate-500 p-3 text-center">No matching records found.</p>
                ) : (
                  <>
                    {searchResults.papers.length > 0 && (
                      <div>
                        <p className="text-[10px] font-bold uppercase text-slate-400 px-2 py-1">Research Papers</p>
                        {searchResults.papers.map((p) => (
                          <button
                            key={p.paperId}
                            type="button"
                            onClick={() => handleNavClick(canAccessPage('papers') ? 'papers' : 'published-papers')}
                            className="w-full text-left px-2 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-xs"
                          >
                            <span className="font-semibold text-[#0F4C81] dark:text-sky-300">{p.paperId}</span> —{' '}
                            <span className="truncate">{p.title}</span>
                          </button>
                        ))}
                      </div>
                    )}
                    {searchResults.theses.length > 0 && (
                      <div>
                        <p className="text-[10px] font-bold uppercase text-slate-400 px-2 py-1">Thesis</p>
                        {searchResults.theses.map((t) => (
                          <button
                            key={t.thesisId}
                            type="button"
                            onClick={() => handleNavClick(canAccessPage('theses') ? 'theses' : 'published-theses')}
                            className="w-full text-left px-2 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-xs"
                          >
                            <span className="font-semibold text-[#2E8B57] dark:text-emerald-300">{t.thesisId}</span> —{' '}
                            <span className="truncate">{t.title}</span>
                          </button>
                        ))}
                      </div>
                    )}
                    {searchResults.researchers.length > 0 && (
                      <div>
                        <p className="text-[10px] font-bold uppercase text-slate-400 px-2 py-1">Researchers</p>
                        {searchResults.researchers.map((r) => (
                          <button
                            key={r.id}
                            type="button"
                            onClick={() => handleNavClick('researchers')}
                            className="w-full text-left px-2 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-xs"
                          >
                            {r.name} ({r.researchArea})
                          </button>
                        ))}
                      </div>
                    )}
                    {searchResults.universities.length > 0 && (
                      <div>
                        <p className="text-[10px] font-bold uppercase text-slate-400 px-2 py-1">Universities</p>
                        {searchResults.universities.map((u) => (
                          <button
                            key={u.id}
                            type="button"
                            onClick={() => handleNavClick('universities')}
                            className="w-full text-left px-2 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-xs"
                          >
                            {u.name}
                          </button>
                        ))}
                      </div>
                    )}
                    {searchResults.departments.length > 0 && (
                      <div>
                        <p className="text-[10px] font-bold uppercase text-slate-400 px-2 py-1">Departments</p>
                        {searchResults.departments.map((d) => (
                          <button
                            key={d.id}
                            type="button"
                            onClick={() => handleNavClick('departments')}
                            className="w-full text-left px-2 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-xs"
                          >
                            {d.name}
                          </button>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        )}

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto py-3 px-2.5 space-y-1">
          {visibleNavItems.map((item) => {
            const isActive = activePage === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                title={sidebarCollapsed ? item.label : undefined}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-white text-[var(--erp-primary)] shadow-sm'
                    : 'text-sky-100 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon name={item.icon} className="w-5 h-5 shrink-0" />
                {!sidebarCollapsed && <span className="truncate flex-1 text-left">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {/* Logout Button */}
        <div className="p-2.5 border-t border-white/15 shrink-0">
          <button
            type="button"
            onClick={logout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-rose-200 hover:bg-rose-500/20 hover:text-white transition"
          >
            <Icon name="logout" className="w-5 h-5 shrink-0" />
            {!sidebarCollapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navbar */}
        <header className="sticky top-0 z-20 h-16 bg-white dark:bg-slate-900 border-b border-[#CBD5E1] dark:border-slate-800 px-4 lg:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Open menu"
            >
              <Icon name="menu" className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => setSidebarCollapsed((c) => !c)}
              className="hidden lg:flex p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Toggle sidebar"
            >
              <Icon name="menu" className="w-5 h-5" />
            </button>

            {/* Breadcrumb Navigation */}
            <div className="flex items-center gap-2 text-sm truncate">
              <span className="text-slate-400 dark:text-slate-500 hidden sm:inline">
                {state.organization.businessName}
              </span>
              <span className="text-slate-300 dark:text-slate-600 hidden sm:inline">/</span>
              <span className="font-semibold text-[var(--erp-primary)] dark:text-sky-300 truncate">
                {currentNav.label}
              </span>
            </div>
          </div>

          {/* Right Navbar Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Dark Mode Toggle */}
            <button
              type="button"
              onClick={toggleDarkMode}
              className="p-2 rounded-lg border border-[#CBD5E1] dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              title="Toggle Dark Mode"
            >
              <Icon name={state.organization.darkMode ? 'sun' : 'moon'} className="w-4 h-4" />
            </button>

            {/* Profile Dropdown */}
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => setProfileOpen((o) => !o)}
                className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-xl border border-[#CBD5E1] dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              >
                {state.adminProfile.avatarUrl ? (
                  <img
                    src={state.adminProfile.avatarUrl}
                    alt={state.adminProfile.name || 'Admin'}
                    className="w-7 h-7 rounded-full object-cover border border-slate-200 dark:border-slate-700"
                  />
                ) : (
                  <div className="w-7 h-7 rounded-full bg-[var(--erp-primary)] text-white text-xs font-bold flex items-center justify-center">
                    {state.adminProfile.avatarInitials}
                  </div>
                )}
                <div className="hidden sm:block text-left">
                  <p className="text-xs font-semibold leading-tight">{state.adminProfile.name}</p>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">
                    {state.adminProfile.role}
                  </p>
                </div>
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-52 bg-white dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 rounded-xl shadow-xl z-50 py-1.5 text-sm">
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      setActivePage('profile');
                    }}
                    className="w-full px-4 py-2 text-left hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center gap-2.5"
                  >
                    <Icon name="user" className="w-4 h-4" /> {isAdmin ? 'Admin Profile' : 'My Profile'}
                  </button>
                  {canAccessPage('settings') && (
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        setActivePage('settings');
                      }}
                      className="w-full px-4 py-2 text-left hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center gap-2.5"
                    >
                      <Icon name="settings" className="w-4 h-4" /> ERP Settings
                    </button>
                  )}
                  <div className="my-1 border-t border-slate-200 dark:border-slate-700" />
                  <button
                    type="button"
                    onClick={logout}
                    className="w-full px-4 py-2 text-left text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center gap-2.5"
                  >
                    <Icon name="logout" className="w-4 h-4" /> Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 p-4 lg:p-6 max-w-[1600px] w-full mx-auto">{children}</main>
      </div>

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
