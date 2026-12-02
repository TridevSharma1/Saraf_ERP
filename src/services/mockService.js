import categoriesData from '../mock/categories.json';
import departmentsData from '../mock/departments.json';
import journalsData from '../mock/journals.json';
import organizationData from '../mock/organization.json';
import papersData from '../mock/papers.json';
import researchersData from '../mock/researchers.json';
import thesesData from '../mock/theses.json';
import universitiesData from '../mock/universities.json';

const STORAGE_KEY = 'saraf_academy_erp_state_v1';

export function getInitialMockState() {
  return {
    papers: papersData,
    theses: thesesData,
    researchers: researchersData,
    categories: categoriesData,
    departments: departmentsData,
    universities: universitiesData,
    journals: journalsData,
    organization: organizationData,
    adminProfile: {
      name: 'Ajay Saraf',
      role: 'Chief Administrator',
      email: 'ajayacademy@gmail.com',
      phone: '+91 98198 18171',
      avatarInitials: 'AS',
      avatarUrl: ''
    },
    activities: [
      { id: 'ACT-1', action: 'Published Research Paper SAR-RP-2024001', user: 'Ajay Saraf', time: '15 mins ago', type: 'publish' },
      { id: 'ACT-2', action: 'Approved Doctoral Thesis SAR-TH-2024501', user: 'Ajay Saraf', time: '1 hour ago', type: 'approve' },
      { id: 'ACT-3', action: 'Assigned Reviewer Dr. Meenakshi Iyer to SAR-RP-2024012', user: 'Ajay Saraf', time: '3 hours ago', type: 'assign' },
      { id: 'ACT-4', action: 'Added University: National University of Singapore', user: 'Ajay Saraf', time: 'Yesterday', type: 'create' },
      { id: 'ACT-5', action: 'Exported Monthly Publication Report (Nov 2026)', user: 'Ajay Saraf', time: '2 days ago', type: 'export' }
    ]
  };
}

export function loadErpState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getInitialMockState();
    const parsed = JSON.parse(raw);
    return { ...getInitialMockState(), ...parsed };
  } catch {
    return getInitialMockState();
  }
}

export function saveErpState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

export function resetErpState() {
  const initial = getInitialMockState();
  saveErpState(initial);
  return initial;
}
