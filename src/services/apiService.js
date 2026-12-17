const TOKEN_KEY = 'saraf_erp_token';

export function getAuthToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function setAuthToken(token) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

async function request(path, options = {}) {
  const token = getAuthToken();
  const headers = {
    ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };

  const response = await fetch(`/api${path}`, {
    ...options,
    headers
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const err = new Error(data.error || `Request failed (${response.status})`);
    err.status = response.status;
    throw err;
  }
  return data;
}

export const apiService = {
  getPublicOrg: () => request('/erp/public-org'),
  login: (email, password) =>
    request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    }),
  bootstrap: () => request('/erp/bootstrap'),
  updateProfile: (updates) =>
    request('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(updates)
    }),
  updatePassword: (currentPassword, newPassword) =>
    request('/auth/password', {
      method: 'PUT',
      body: JSON.stringify({ currentPassword, newPassword })
    }),
  updateOrganization: (updates) =>
    request('/erp/organization', {
      method: 'PUT',
      body: JSON.stringify(updates)
    }),
  getBackup: () => request('/erp/backup'),
  sendTestEmail: (to) =>
    request('/erp/test-email', {
      method: 'POST',
      body: JSON.stringify({ to })
    }),

  // Papers
  addPaper: (paper) =>
    request('/papers', {
      method: 'POST',
      body: JSON.stringify(paper)
    }),
  updatePaper: (paperId, updates) =>
    request(`/papers/${encodeURIComponent(paperId)}`, {
      method: 'PUT',
      body: JSON.stringify(updates)
    }),
  setPaperStatus: (paperId, status, remarks) =>
    request(`/papers/${encodeURIComponent(paperId)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, remarks })
    }),
  deletePaper: (paperId) =>
    request(`/papers/${encodeURIComponent(paperId)}`, {
      method: 'DELETE'
    }),

  // Theses
  addThesis: (thesis) =>
    request('/theses', {
      method: 'POST',
      body: JSON.stringify(thesis)
    }),
  updateThesis: (thesisId, updates) =>
    request(`/theses/${encodeURIComponent(thesisId)}`, {
      method: 'PUT',
      body: JSON.stringify(updates)
    }),
  setThesisStatus: (thesisId, status, remarks) =>
    request(`/theses/${encodeURIComponent(thesisId)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, remarks })
    }),
  deleteThesis: (thesisId) =>
    request(`/theses/${encodeURIComponent(thesisId)}`, {
      method: 'DELETE'
    }),

  // Generic entities
  addEntity: (resource, item) =>
    request(`/${resource}`, {
      method: 'POST',
      body: JSON.stringify(item)
    }),
  updateEntity: (resource, id, updates) =>
    request(`/${resource}/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(updates)
    }),
  deleteEntity: (resource, id) =>
    request(`/${resource}/${encodeURIComponent(id)}`, {
      method: 'DELETE'
    }),

  // Staff management (Admin only)
  addStaff: (staff) =>
    request('/staff', {
      method: 'POST',
      body: JSON.stringify(staff)
    }),
  updateStaff: (id, updates) =>
    request(`/staff/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(updates)
    }),
  deleteStaff: (id) =>
    request(`/staff/${encodeURIComponent(id)}`, {
      method: 'DELETE'
    }),

  // Activity & Change History (Admin only)
  getActivities: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') {
        qs.set(k, String(v));
      }
    });
    const queryStr = qs.toString();
    return request(`/activities${queryStr ? `?${queryStr}` : ''}`);
  },

  // File upload to storage (Cloudflare R2)
  uploadFile: (file, folder = 'saraf-erp/documents') => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', folder);
    return request('/upload', {
      method: 'POST',
      body: formData
    });
  }
};
