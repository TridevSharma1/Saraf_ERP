'use client';

import { useErp } from '@/hooks/useErp';
import { ErpLayout } from '@/layouts/ErpLayout';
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
import { ThesisPage } from '@/views/ThesisPage';

export default function HomePage() {
  const { isAuthenticated, loading, activePage } = useErp();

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

  const renderPage = () => {
    switch (activePage) {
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
      case 'settings':
        return <SettingsPage />;
      case 'profile':
        return <ProfilePage />;
      default:
        return <DashboardPage />;
    }
  };

  return <ErpLayout>{renderPage()}</ErpLayout>;
}
