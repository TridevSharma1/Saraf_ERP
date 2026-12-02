import { useCallback, useEffect, useState } from 'react';
import { loadErpState, resetErpState, saveErpState } from '../services/mockService';
import { generateNextId } from '../utils/helpers';
import { ErpContext } from './erpContextInstance';

const AUTH_STORAGE_KEY = 'saraf_academy_erp_auth';

export function ErpProvider({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    try {
      return localStorage.getItem(AUTH_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const [state, setState] = useState(() => loadErpState());
  const [activePage, setActivePage] = useState('dashboard');
  const [globalSearch, setGlobalSearch] = useState('');
  const [toasts, setToasts] = useState([]);

  // Sync dark mode class to document root
  useEffect(() => {
    const root = document.documentElement;
    if (state.organization?.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    if (state.organization?.primaryColor) {
      root.style.setProperty('--erp-primary', state.organization.primaryColor);
    }
  }, [state.organization?.darkMode, state.organization?.primaryColor]);

  // Persist ERP state to localStorage
  useEffect(() => {
    saveErpState(state);
  }, [state]);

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

  const login = useCallback((username, password) => {
    const savedPass = localStorage.getItem('saraf_erp_admin_pass') || 'admin123';
    if (username.trim() === 'admin' && password === savedPass) {
      setIsAuthenticated(true);
      try {
        localStorage.setItem(AUTH_STORAGE_KEY, 'true');
      } catch {
        // ignore
      }
      setActivePage('dashboard');
      addToast('Welcome back, Ajay Saraf! Logged in to Saraf Academy Research ERP.', 'success');
      return { ok: true };
    }
    return { ok: false, error: 'Invalid username or password. Use admin / admin123.' };
  }, [addToast]);

  const logout = useCallback(() => {
    setIsAuthenticated(false);
    try {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // ignore
    }
    setActivePage('dashboard');
    addToast('Signed out securely.', 'info');
  }, [addToast]);

  const logActivity = useCallback((action, type = 'update') => {
    setState((prev) => ({
      ...prev,
      activities: [
        {
          id: `ACT-${Date.now()}`,
          action,
          user: prev.adminProfile.name,
          time: 'Just now',
          type
        },
        ...prev.activities.slice(0, 14)
      ]
    }));
  }, []);

  // --- Research Papers CRUD & Workflow ---
  const addPaper = useCallback((paper) => {
    const newId = paper.paperId || generateNextId('SAR-RP-', state.papers.map((p) => p.paperId), 2024001);
    const record = {
      ...paper,
      paperId: newId,
      year: paper.publicationDate ? Number(paper.publicationDate.slice(0, 4)) : new Date().getFullYear()
    };
    setState((prev) => ({ ...prev, papers: [record, ...prev.papers] }));
    logActivity(`Added Research Paper ${newId}`, 'create');
    addToast(`Research paper ${newId} added successfully.`);
  }, [state.papers, logActivity, addToast]);

  const updatePaper = useCallback((paperId, updates) => {
    setState((prev) => ({
      ...prev,
      papers: prev.papers.map((p) =>
        p.paperId === paperId
          ? {
              ...p,
              ...updates,
              year: updates.publicationDate ? Number(updates.publicationDate.slice(0, 4)) : p.year
            }
          : p
      )
    }));
    logActivity(`Updated Research Paper ${paperId}`, 'update');
    addToast(`Research paper ${paperId} updated.`);
  }, [logActivity, addToast]);

  const deletePaper = useCallback((paperId) => {
    setState((prev) => ({
      ...prev,
      papers: prev.papers.filter((p) => p.paperId !== paperId)
    }));
    logActivity(`Deleted Research Paper ${paperId}`, 'delete');
    addToast(`Research paper ${paperId} deleted.`, 'info');
  }, [logActivity, addToast]);

  const setPaperStatus = useCallback((paperId, status, remarks) => {
    setState((prev) => ({
      ...prev,
      papers: prev.papers.map((p) =>
        p.paperId === paperId
          ? {
              ...p,
              status,
              remarks: remarks ?? p.remarks,
              publicationDate: status === 'Published' ? new Date().toISOString().slice(0, 10) : p.publicationDate
            }
          : p
      )
    }));
    logActivity(`Marked Paper ${paperId} as ${status}`, status === 'Rejected' ? 'reject' : 'approve');
    addToast(`Paper ${paperId} marked as ${status}.`, status === 'Rejected' ? 'error' : 'success');
  }, [logActivity, addToast]);

  // --- Thesis CRUD & Workflow ---
  const addThesis = useCallback((thesis) => {
    const newId = thesis.thesisId || generateNextId('SAR-TH-', state.theses.map((t) => t.thesisId), 2024501);
    const record = { ...thesis, thesisId: newId, year: Number(thesis.year) || new Date().getFullYear() };
    setState((prev) => ({ ...prev, theses: [record, ...prev.theses] }));
    logActivity(`Added Thesis ${newId}`, 'create');
    addToast(`Thesis ${newId} added successfully.`);
  }, [state.theses, logActivity, addToast]);

  const updateThesis = useCallback((thesisId, updates) => {
    setState((prev) => ({
      ...prev,
      theses: prev.theses.map((t) => (t.thesisId === thesisId ? { ...t, ...updates } : t))
    }));
    logActivity(`Updated Thesis ${thesisId}`, 'update');
    addToast(`Thesis ${thesisId} updated.`);
  }, [logActivity, addToast]);

  const deleteThesis = useCallback((thesisId) => {
    setState((prev) => ({
      ...prev,
      theses: prev.theses.filter((t) => t.thesisId !== thesisId)
    }));
    logActivity(`Deleted Thesis ${thesisId}`, 'delete');
    addToast(`Thesis ${thesisId} deleted.`, 'info');
  }, [logActivity, addToast]);

  const setThesisStatus = useCallback((thesisId, status, remarks) => {
    const today = new Date().toISOString().slice(0, 10);
    setState((prev) => ({
      ...prev,
      theses: prev.theses.map((t) =>
        t.thesisId === thesisId
          ? {
              ...t,
              status,
              remarks: remarks ?? t.remarks,
              approvalDate: status === 'Approved' || status === 'Published' ? t.approvalDate || today : t.approvalDate
            }
          : t
      )
    }));
    logActivity(`Marked Thesis ${thesisId} as ${status}`, status === 'Rejected' ? 'reject' : 'approve');
    addToast(`Thesis ${thesisId} marked as ${status}.`, status === 'Rejected' ? 'error' : 'success');
  }, [logActivity, addToast]);

  // --- Generic Entity CRUD (Researchers, Categories, Departments, Universities) ---
  const createEntityCrud = useCallback((key, idPrefix, label) => ({
    add: (item) => {
      setState((prev) => {
        const list = prev[key];
        const id = item.id || generateNextId(idPrefix, list.map((x) => x.id));
        return { ...prev, [key]: [{ ...item, id }, ...list] };
      });
      logActivity(`Added ${label}: ${item.name}`, 'create');
      addToast(`${label} added successfully.`);
    },
    update: (id, updates) => {
      setState((prev) => ({
        ...prev,
        [key]: prev[key].map((x) => (x.id === id ? { ...x, ...updates } : x))
      }));
      logActivity(`Updated ${label} ${id}`, 'update');
      addToast(`${label} updated.`);
    },
    remove: (id) => {
      setState((prev) => ({
        ...prev,
        [key]: prev[key].filter((x) => x.id !== id)
      }));
      logActivity(`Deleted ${label} ${id}`, 'delete');
      addToast(`${label} removed.`, 'info');
    }
  }), [logActivity, addToast]);

  const researchersCrud = createEntityCrud('researchers', 'RES-', 'Researcher');
  const categoriesCrud = createEntityCrud('categories', 'CAT-', 'Category');
  const departmentsCrud = createEntityCrud('departments', 'DEP-', 'Department');
  const universitiesCrud = createEntityCrud('universities', 'UNI-', 'University');
  const journalsCrud = createEntityCrud('journals', 'JRN-', 'Journal');

  // --- Profile & Settings ---
  const updateProfile = useCallback((updates) => {
    setState((prev) => ({
      ...prev,
      adminProfile: { ...prev.adminProfile, ...updates }
    }));
    logActivity('Updated Admin Profile', 'update');
    addToast('Admin profile updated successfully.');
  }, [logActivity, addToast]);

  const updateOrganization = useCallback((updates) => {
    setState((prev) => ({
      ...prev,
      organization: { ...prev.organization, ...updates }
    }));
    addToast('Organization settings saved.');
  }, [addToast]);

  const toggleDarkMode = useCallback(() => {
    setState((prev) => ({
      ...prev,
      organization: { ...prev.organization, darkMode: !prev.organization.darkMode }
    }));
  }, []);

  const resetMockData = useCallback(() => {
    const fresh = resetErpState();
    setState(fresh);
    addToast('All mock data restored to factory defaults.', 'info');
  }, [addToast]);

  return (
    <ErpContext.Provider
      value={{
        isAuthenticated,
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
        updateProfile,
        updateOrganization,
        toggleDarkMode,
        resetMockData
      }}
    >
      {children}
    </ErpContext.Provider>
  );
}
