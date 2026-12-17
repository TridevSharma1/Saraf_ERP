'use client';

import { useCallback, useEffect, useState } from 'react';
import { apiService, getAuthToken, setAuthToken } from '../services/apiService';
import { exportToJson } from '../utils/helpers';
import { getDefaultAllowedPage, hasSectionPermission, isAdminUser } from '../utils/permissions';
import { ErpContext } from './erpContextInstance';

const INITIAL_STATE = {
  papers: [],
  theses: [],
  researchers: [],
  categories: [],
  departments: [],
  universities: [],
  journals: [],
  staff: [],
  organization: {
    projectName: 'Saraf Academy Research ERP',
    clientName: 'Ajay Saraf',
    businessName: 'Saraf Academy Research',
    businessType: 'Research Paper & Thesis Publication Organization',
    address: '',
    landmark: '',
    phone: '',
    email: '',
    primaryColor: '#0F4C81',
    darkMode: false,
    logoUrl: '',
    logoPublicId: ''
  },
  adminProfile: {
    name: '',
    role: 'Chief Administrator',
    email: '',
    phone: '',
    avatarInitials: 'AS',
    avatarUrl: ''
  },
  activities: [],
  integrations: {
    database: true,
    storage: false,
    r2: false,
    cloudinary: false,
    email: false
  }
};

function computeColorShades(hex) {
  const clean = /^#([0-9a-f]{6})$/i.test(hex || '') ? hex : '#0F4C81';
  const num = parseInt(clean.slice(1), 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  const darken = (c) => Math.max(0, Math.round(c * 0.78));
  const hover = `#${[darken(r), darken(g), darken(b)]
    .map((v) => v.toString(16).padStart(2, '0'))
    .join('')}`;
  const soft = `rgba(${r}, ${g}, ${b}, 0.12)`;
  return { primary: clean, hover, soft };
}

export function ErpProvider({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [state, setState] = useState(INITIAL_STATE);
  const [activePage, setActivePage] = useState('dashboard');
  const [globalSearch, setGlobalSearch] = useState('');
  const [staffTab, setStaffTab] = useState('directory');
  const [staffHistoryFilter, setStaffHistoryFilter] = useState('');
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const loadBootstrap = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiService.bootstrap();
      setState((prev) => ({
        ...prev,
        ...data,
        staff: data.staff || [],
        organization: { ...prev.organization, ...(data.organization || {}) },
        adminProfile: { ...prev.adminProfile, ...(data.adminProfile || {}) }
      }));
      const profile = data.adminProfile || {};
      setActivePage((currentPage) =>
        hasSectionPermission(profile, currentPage) ? currentPage : getDefaultAllowedPage(profile)
      );
      setIsAuthenticated(true);
    } catch (err) {
      if (err.status === 401) {
        setAuthToken('');
        setIsAuthenticated(false);
      } else {
        addToast(err.message || 'Failed to load ERP data.', 'error');
      }
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  // Initial load: bootstrap if token exists, otherwise load public organization info
  useEffect(() => {
    if (getAuthToken()) {
      loadBootstrap();
    } else {
      apiService
        .getPublicOrg()
        .then((res) => {
          if (res.organization) {
            setState((prev) => ({
              ...prev,
              organization: { ...prev.organization, ...res.organization }
            }));
          }
        })
        .catch(() => {})
        .finally(() => setLoading(false));
    }
  }, [loadBootstrap]);

  // Sync dark mode, primary color, and website logo favicon to document root
  useEffect(() => {
    const root = document.documentElement;
    if (state.organization?.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    if (state.organization?.primaryColor) {
      const { primary, hover, soft } = computeColorShades(state.organization.primaryColor);
      root.style.setProperty('--erp-primary', primary);
      root.style.setProperty('--erp-primary-hover', hover);
      root.style.setProperty('--erp-primary-soft', soft);
    }
    const logoHref = state.organization?.logoUrl || '/favicon.svg';
    let iconLink = document.querySelector("link[rel='icon']");
    if (!iconLink) {
      iconLink = document.createElement('link');
      iconLink.setAttribute('rel', 'icon');
      document.head.appendChild(iconLink);
    }
    iconLink.setAttribute('href', logoHref);
  }, [state.organization?.darkMode, state.organization?.primaryColor, state.organization?.logoUrl]);

  const login = useCallback(
    async (email, password) => {
      try {
        const res = await apiService.login(email, password);
        setAuthToken(res.token);
        setIsAuthenticated(true);
        setActivePage('dashboard');
        await loadBootstrap();
        addToast(`Welcome back, ${res.admin?.name || 'Admin'}!`, 'success');
        return { ok: true };
      } catch (err) {
        return { ok: false, error: err.message || 'Invalid credentials.' };
      }
    },
    [addToast, loadBootstrap]
  );

  const logout = useCallback(() => {
    setAuthToken('');
    setIsAuthenticated(false);
    setState(INITIAL_STATE);
    setActivePage('dashboard');
    addToast('Signed out securely.', 'info');
  }, [addToast]);

  // --- Research Papers CRUD & Workflow ---
  const addPaper = useCallback(
    async (paper) => {
      try {
        const res = await apiService.addPaper(paper);
        setState((prev) => ({ ...prev, papers: [res.paper, ...prev.papers] }));
        addToast(`Research paper ${res.paper.paperId} added successfully.`);
        loadBootstrap();
        return { ok: true, paper: res.paper };
      } catch (err) {
        addToast(err.message, 'error');
        return { ok: false, error: err.message };
      }
    },
    [addToast, loadBootstrap]
  );

  const updatePaper = useCallback(
    async (paperId, updates) => {
      try {
        const res = await apiService.updatePaper(paperId, updates);
        setState((prev) => ({
          ...prev,
          papers: prev.papers.map((p) => ((p.paperId || p._id) === paperId ? res.paper : p))
        }));
        addToast(`Research paper ${paperId} updated.`);
        return { ok: true, paper: res.paper };
      } catch (err) {
        addToast(err.message, 'error');
        return { ok: false, error: err.message };
      }
    },
    [addToast]
  );

  const deletePaper = useCallback(
    async (paperId) => {
      try {
        await apiService.deletePaper(paperId);
        setState((prev) => ({
          ...prev,
          papers: prev.papers.filter((p) => (p.paperId || p._id) !== paperId)
        }));
        addToast(`Research paper ${paperId} deleted.`, 'info');
        return { ok: true };
      } catch (err) {
        addToast(err.message, 'error');
        return { ok: false, error: err.message };
      }
    },
    [addToast]
  );

  const setPaperStatus = useCallback(
    async (paperId, status, remarks) => {
      try {
        const res = await apiService.setPaperStatus(paperId, status, remarks);
        setState((prev) => ({
          ...prev,
          papers: prev.papers.map((p) => ((p.paperId || p._id) === paperId ? res.paper : p))
        }));
        addToast(`Paper ${paperId} marked as ${status}.`, status === 'Rejected' ? 'error' : 'success');
        return { ok: true, paper: res.paper };
      } catch (err) {
        addToast(err.message, 'error');
        return { ok: false, error: err.message };
      }
    },
    [addToast]
  );

  // --- Thesis CRUD & Workflow ---
  const addThesis = useCallback(
    async (thesis) => {
      try {
        const res = await apiService.addThesis(thesis);
        setState((prev) => ({ ...prev, theses: [res.thesis, ...prev.theses] }));
        addToast(`Thesis ${res.thesis.thesisId} added successfully.`);
        loadBootstrap();
        return { ok: true, thesis: res.thesis };
      } catch (err) {
        addToast(err.message, 'error');
        return { ok: false, error: err.message };
      }
    },
    [addToast, loadBootstrap]
  );

  const updateThesis = useCallback(
    async (thesisId, updates) => {
      try {
        const res = await apiService.updateThesis(thesisId, updates);
        setState((prev) => ({
          ...prev,
          theses: prev.theses.map((t) => ((t.thesisId || t._id) === thesisId ? res.thesis : t))
        }));
        addToast(`Thesis ${thesisId} updated.`);
        return { ok: true, thesis: res.thesis };
      } catch (err) {
        addToast(err.message, 'error');
        return { ok: false, error: err.message };
      }
    },
    [addToast]
  );

  const deleteThesis = useCallback(
    async (thesisId) => {
      try {
        await apiService.deleteThesis(thesisId);
        setState((prev) => ({
          ...prev,
          theses: prev.theses.filter((t) => (t.thesisId || t._id) !== thesisId)
        }));
        addToast(`Thesis ${thesisId} deleted.`, 'info');
        return { ok: true };
      } catch (err) {
        addToast(err.message, 'error');
        return { ok: false, error: err.message };
      }
    },
    [addToast]
  );

  const setThesisStatus = useCallback(
    async (thesisId, status, remarks) => {
      try {
        const res = await apiService.setThesisStatus(thesisId, status, remarks);
        setState((prev) => ({
          ...prev,
          theses: prev.theses.map((t) => ((t.thesisId || t._id) === thesisId ? res.thesis : t))
        }));
        addToast(`Thesis ${thesisId} marked as ${status}.`, status === 'Rejected' ? 'error' : 'success');
        return { ok: true, thesis: res.thesis };
      } catch (err) {
        addToast(err.message, 'error');
        return { ok: false, error: err.message };
      }
    },
    [addToast]
  );

  // --- Generic Entity CRUD ---
  const createEntityCrud = useCallback(
    (key, resource, label) => ({
      add: async (item) => {
        try {
          const res = await apiService.addEntity(resource, item);
          setState((prev) => ({ ...prev, [key]: [res.item, ...prev[key]] }));
          addToast(`${label} added successfully.`);
          return { ok: true, item: res.item };
        } catch (err) {
          addToast(err.message, 'error');
          return { ok: false, error: err.message };
        }
      },
      update: async (id, updates) => {
        try {
          const res = await apiService.updateEntity(resource, id, updates);
          setState((prev) => ({
            ...prev,
            [key]: prev[key].map((x) => ((x.id || String(x._id)) === id ? res.item : x))
          }));
          addToast(`${label} updated.`);
          return { ok: true, item: res.item };
        } catch (err) {
          addToast(err.message, 'error');
          return { ok: false, error: err.message };
        }
      },
      remove: async (id) => {
        try {
          await apiService.deleteEntity(resource, id);
          setState((prev) => ({
            ...prev,
            [key]: prev[key].filter((x) => (x.id || String(x._id)) !== id)
          }));
          addToast(`${label} removed.`, 'info');
          return { ok: true };
        } catch (err) {
          addToast(err.message, 'error');
          return { ok: false, error: err.message };
        }
      }
    }),
    [addToast]
  );

  const researchersCrud = createEntityCrud('researchers', 'researchers', 'Researcher');
  const categoriesCrud = createEntityCrud('categories', 'categories', 'Category');
  const departmentsCrud = createEntityCrud('departments', 'departments', 'Department');
  const universitiesCrud = createEntityCrud('universities', 'universities', 'University');
  const journalsCrud = createEntityCrud('journals', 'journals', 'Journal');

  // --- Staff Management (Admin Only) ---
  const staffCrud = {
    add: async (staffData) => {
      try {
        const res = await apiService.addStaff(staffData);
        setState((prev) => ({ ...prev, staff: [res.staff, ...(prev.staff || [])] }));
        addToast(`Staff member ${res.staff.name} created successfully.`);
        return { ok: true, staff: res.staff };
      } catch (err) {
        addToast(err.message, 'error');
        return { ok: false, error: err.message };
      }
    },
    update: async (id, updates) => {
      try {
        const res = await apiService.updateStaff(id, updates);
        setState((prev) => ({
          ...prev,
          staff: (prev.staff || []).map((s) => ((s.staffId || s.id) === id ? res.staff : s))
        }));
        addToast(`Staff member ${res.staff.name} updated.`);
        return { ok: true, staff: res.staff };
      } catch (err) {
        addToast(err.message, 'error');
        return { ok: false, error: err.message };
      }
    },
    remove: async (id) => {
      try {
        await apiService.deleteStaff(id);
        setState((prev) => ({
          ...prev,
          staff: (prev.staff || []).filter((s) => (s.staffId || s.id) !== id)
        }));
        addToast('Staff member deleted.', 'info');
        return { ok: true };
      } catch (err) {
        addToast(err.message, 'error');
        return { ok: false, error: err.message };
      }
    }
  };

  const isAdmin = isAdminUser(state.adminProfile);
  const canAccessPage = useCallback(
    (sectionId) => hasSectionPermission(state.adminProfile, sectionId),
    [state.adminProfile]
  );

  const openStaffHistory = useCallback((staffId = '') => {
    setStaffHistoryFilter(staffId);
    setStaffTab('history');
    setActivePage('staff');
  }, []);

  // --- Profile, Settings, Uploads & Email ---
  const updateProfile = useCallback(
    async (updates) => {
      try {
        const res = await apiService.updateProfile(updates);
        if (res.token) {
          setAuthToken(res.token);
        }
        setState((prev) => ({ ...prev, adminProfile: res.admin }));
        addToast('Profile updated successfully.');
        return { ok: true, admin: res.admin };
      } catch (err) {
        addToast(err.message, 'error');
        return { ok: false, error: err.message };
      }
    },
    [addToast]
  );

  const updatePassword = useCallback(
    async (currentPassword, newPassword) => {
      try {
        await apiService.updatePassword(currentPassword, newPassword);
        addToast('Password updated successfully.');
        return { ok: true };
      } catch (err) {
        addToast(err.message, 'error');
        return { ok: false, error: err.message };
      }
    },
    [addToast]
  );

  const updateOrganization = useCallback(
    async (updates) => {
      try {
        const res = await apiService.updateOrganization(updates);
        setState((prev) => ({ ...prev, organization: { ...prev.organization, ...res.organization } }));
        addToast('Organization settings saved.');
        return { ok: true, organization: res.organization };
      } catch (err) {
        addToast(err.message, 'error');
        return { ok: false, error: err.message };
      }
    },
    [addToast]
  );

  const toggleDarkMode = useCallback(async () => {
    const prevDark = Boolean(state.organization?.darkMode);
    const nextDark = !prevDark;
    setState((prev) => ({
      ...prev,
      organization: { ...prev.organization, darkMode: nextDark }
    }));
    if (!canAccessPage('settings')) return;
    try {
      const res = await apiService.updateOrganization({ darkMode: nextDark });
      if (res.organization) {
        setState((prev) => ({ ...prev, organization: { ...prev.organization, ...res.organization } }));
      }
    } catch (err) {
      setState((prev) => ({
        ...prev,
        organization: { ...prev.organization, darkMode: prevDark }
      }));
      addToast(err.message || 'Failed to update theme preference.', 'error');
    }
  }, [state.organization?.darkMode, canAccessPage, addToast]);

  const uploadDocument = useCallback(
    async (file, folder) => {
      try {
        const res = await apiService.uploadFile(file, folder);
        addToast(`Uploaded ${res.originalName}.`);
        return res;
      } catch (err) {
        addToast(err.message || 'File upload failed.', 'error');
        throw err;
      }
    },
    [addToast]
  );

  const downloadBackup = useCallback(async () => {
    try {
      const data = await apiService.getBackup();
      exportToJson(`saraf_academy_erp_backup_${new Date().toISOString().slice(0, 10)}.json`, data);
      addToast('Database backup downloaded as JSON.');
      return { ok: true };
    } catch (err) {
      addToast(err.message, 'error');
      return { ok: false, error: err.message };
    }
  }, [addToast]);

  const sendTestEmail = useCallback(
    async (to) => {
      try {
        const res = await apiService.sendTestEmail(to);
        addToast(res.message || 'Test email sent.');
        return { ok: true };
      } catch (err) {
        addToast(err.message, 'error');
        return { ok: false, error: err.message };
      }
    },
    [addToast]
  );

  return (
    <ErpContext.Provider
      value={{
        isAuthenticated,
        loading,
        login,
        logout,
        activePage,
        setActivePage,
        globalSearch,
        setGlobalSearch,
        toasts,
        addToast,
        dismissToast,
        state,
        refreshData: loadBootstrap,
        addPaper,
        updatePaper,
        deletePaper,
        setPaperStatus,
        addThesis,
        updateThesis,
        deleteThesis,
        setThesisStatus,
        researchersCrud,
        categoriesCrud,
        departmentsCrud,
        universitiesCrud,
        journalsCrud,
        staffCrud,
        isAdmin,
        canAccessPage,
        staffTab,
        setStaffTab,
        staffHistoryFilter,
        setStaffHistoryFilter,
        openStaffHistory,
        updateProfile,
        updatePassword,
        updateOrganization,
        toggleDarkMode,
        uploadDocument,
        downloadBackup,
        sendTestEmail
      }}
    >
      {children}
    </ErpContext.Provider>
  );
}
