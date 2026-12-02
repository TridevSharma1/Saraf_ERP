import { ErpProvider } from './contexts/ErpContext';
import { useErp } from './hooks/useErp';
import { ErpLayout } from './layouts/ErpLayout';
import { ProfilePage, SettingsPage } from './pages/AdminModulesPages';
import { DashboardPage } from './pages/DashboardPage';
import {
  CategoriesPage,
  DepartmentsPage,
  ResearchersPage,
  UniversitiesPage
} from './pages/EntitiesPages';
import { LoginPage } from './pages/LoginPage';
import { PublishedRepositoryPage } from './pages/PublishedRepositoryPage';
import { ResearchPapersPage } from './pages/ResearchPapersPage';
import { ThesisPage } from './pages/ThesisPage';

function ErpRouter() {
  const { isAuthenticated, activePage } = useErp();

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

export default function App() {
  return (
    <ErpProvider>
      <ErpRouter />
    </ErpProvider>
  );
}
