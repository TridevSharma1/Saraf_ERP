export const ERP_SECTIONS = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    description: 'Executive KPIs, analytics charts, and recent activity'
  },
  {
    id: 'papers',
    label: 'Research Paper Publication',
    description: 'Add, edit, review, and manage research paper submissions'
  },
  {
    id: 'theses',
    label: 'Thesis Publication',
    description: 'Manage thesis records, chapters, deliverables, and payments'
  },
  {
    id: 'published-papers',
    label: 'Published Research Papers',
    description: 'View and manage the published research papers archive'
  },
  {
    id: 'published-theses',
    label: 'Published Thesis',
    description: 'View and manage the published thesis archive'
  },
  {
    id: 'researchers',
    label: 'Researchers',
    description: 'Manage researchers directory and profiles'
  },
  {
    id: 'categories',
    label: 'Categories',
    description: 'Manage research area categories'
  },
  {
    id: 'departments',
    label: 'Departments',
    description: 'Manage academic departments'
  },
  {
    id: 'universities',
    label: 'Universities',
    description: 'Manage affiliated universities'
  },
  {
    id: 'settings',
    label: 'Settings',
    description: 'Organization settings, journals, email, and backups'
  }
];

export const VALID_SECTION_IDS = ERP_SECTIONS.map((s) => s.id);

export const SECTION_LABEL_MAP = Object.fromEntries(ERP_SECTIONS.map((s) => [s.id, s.label]));

export function sanitizePermissions(permissions) {
  if (!Array.isArray(permissions)) return [];
  const allowed = new Set(VALID_SECTION_IDS);
  return [...new Set(permissions.filter((p) => typeof p === 'string' && allowed.has(p)))];
}

export function isAdminUser(user) {
  return Boolean(user && user.accountType !== 'staff');
}

export function hasSectionPermission(user, sectionId) {
  if (!user) return false;
  if (isAdminUser(user)) return true;
  if (sectionId === 'profile') return true;
  if (sectionId === 'staff') return false;
  return Array.isArray(user.permissions) && user.permissions.includes(sectionId);
}

export function getDefaultAllowedPage(user) {
  if (!user || isAdminUser(user)) return 'dashboard';
  const perms = Array.isArray(user.permissions) ? user.permissions : [];
  const firstValid = ERP_SECTIONS.find((s) => perms.includes(s.id));
  return firstValid ? firstValid.id : 'profile';
}
