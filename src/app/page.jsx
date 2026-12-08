'use client';

import { useErp } from '@/hooks/useErp';
import { ErpLayout } from '@/layouts/ErpLayout';
import { getDefaultAllowedPage } from '@/utils/permissions';
import { ProfilePage, SettingsPage } from '@/views/AdminModulesPages';
import { DashboardPage } from '@/views/DashboardPage';
import {
  CategoriesPage,
  DepartmentsPage,
  ResearchersPage,
  UniversitiesPage
} from '@/views/EntitiesPages';
import { LoginPage } from '@/views/LoginPage';
import { PublishedRepositoryPage } from '@/views/PublishedRepositoryPage';
import { ResearchPapersPage } from '@/views/ResearchPapersPage';
import { StaffPage } from '@/views/StaffPage';
import { ThesisPage } from '@/views/ThesisPage';

export default function HomePage() {
  const { isAuthenticated, loading, activePage, state, isAdmin, canAccessPage } = useErp();

  if (loading && !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] dark:bg-slate-950 text-slate-600 dark:text-slate-300 text-sm font-medium">
        Loading Saraf Academy Research ERP...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  const effectivePage = canAccessPage(activePage)
    ? activePage
    : getDefaultAllowedPage(state.adminProfile);

  const renderPage = () => {
    switch (effectivePage) {
      case 'dashboard':
        return <DashboardPage />;
      case 'papers':
        return <ResearchPapersPage />;
      case 'theses':
        return <ThesisPage />;
      case 'published-papers':
        return <PublishedRepositoryPage key="papers" mode="papers" />;
      case 'published-theses':
        return <PublishedRepositoryPage key="theses" mode="theses" />;
      case 'researchers':
        return <ResearchersPage />;
      case 'categories':
        return <CategoriesPage />;
      case 'departments':
        return <DepartmentsPage />;
      case 'universities':
        return <UniversitiesPage />;
      case 'staff':
        return isAdmin ? <StaffPage /> : <ProfilePage />;
      case 'settings':
        return <SettingsPage />;
      case 'profile':
        return <ProfilePage />;
      default:
        return <ProfilePage />;
    }
  };

  return <ErpLayout>{renderPage()}</ErpLayout>;
}
