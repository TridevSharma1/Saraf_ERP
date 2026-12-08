'use client';

import { useMemo, useState } from 'react';
import { Icon } from '../components/Icons';
import { StaffHistoryPanel } from '../components/StaffHistoryPanel';
import {
  ConfirmDialog,
  EmptyState,
  Modal,
  PageHeader,
  Pagination,
  StatusBadge
} from '../components/UiPrimitives';
import { useErp } from '../hooks/useErp';
import { useTable } from '../hooks/useTable';
import { ERP_SECTIONS, SECTION_LABEL_MAP, VALID_SECTION_IDS } from '../utils/permissions';

const EMPTY_STAFF = {
  name: '',
  email: '',
  password: '',
  phone: '',
  designation: 'Staff Member',
  department: '',
  joiningDate: '',
  address: '',
  notes: '',
  status: 'Active',
  permissions: ['dashboard']
};

function StaffFormContent({ initialStaff, departments, onSave, onClose }) {
  const editingKey = initialStaff ? initialStaff.staffId || initialStaff.id : null;
  const [formData, setFormData] = useState(() => {
    if (!initialStaff) {
      return {
        ...EMPTY_STAFF,
        department: departments[0]?.name || '',
        joiningDate: new Date().toISOString().slice(0, 10)
      };
    }
    return {
      ...EMPTY_STAFF,
      ...initialStaff,
      password: '',
      permissions: Array.isArray(initialStaff.permissions) ? initialStaff.permissions : []
    };
  });
  const [showPassword, setShowPassword] = useState(false);
  const [saving, setSaving] = useState(false);

  const togglePermission = (sectionId) => {
    setFormData((prev) => {
      const current = prev.permissions || [];
      const exists = current.includes(sectionId);
      return {
        ...prev,
        permissions: exists ? current.filter((p) => p !== sectionId) : [...current, sectionId]
      };
    });
  };

  const selectAllPermissions = () => {
    setFormData((prev) => ({ ...prev, permissions: [...VALID_SECTION_IDS] }));
  };

  const clearAllPermissions = () => {
    setFormData((prev) => ({ ...prev, permissions: [] }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      designation: formData.designation,
      department: formData.department,
      joiningDate: formData.joiningDate,
      address: formData.address,
      notes: formData.notes,
      status: formData.status,
      permissions: formData.permissions
    };
    if (formData.password) {
      payload.password = formData.password;
    }

    const res = await onSave(editingKey, payload);
    setSaving(false);
    if (res?.ok !== false) {
      onClose();
    }
  };

  const deptOptions = useMemo(() => {
    const names = (departments || []).map((d) => d.name).filter(Boolean);
    if (formData.department && !names.includes(formData.department)) {
      return [formData.department, ...names];
    }
    return names;
  }, [departments, formData.department]);

  return (
    <form onSubmit={handleSubmit} className="space-y-5 text-sm">
      {/* Credentials */}
      <div className="p-4 rounded-xl border border-[#CBD5E1] dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/40 space-y-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--erp-primary)] dark:text-sky-300">
          Login Credentials &amp; Account Status
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold mb-1">Login Email *</label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="staff@sarafacademy.org"
              className="w-full px-3 py-2 text-xs rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">
              {editingKey ? 'New Password (Optional)' : 'Password *'}
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required={!editingKey}
                minLength={6}
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder={editingKey ? 'Leave blank to keep current' : 'Min 6 characters'}
                className="w-full px-3 py-2 pr-14 text-xs rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                className="absolute right-2.5 top-2 text-[11px] font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Status</label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              className="w-full px-3 py-2 text-xs rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>
      </div>

      {/* Basic Details */}
      <div className="space-y-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Basic Staff Details</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold mb-1">Full Name *</label>
            <input
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. Priya Sharma"
              className="w-full px-3 py-2 text-xs rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Phone Number</label>
            <input
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              placeholder="+91 98765 43210"
              className="w-full px-3 py-2 text-xs rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Designation / Role</label>
            <input
              value={formData.designation}
              onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
              placeholder="e.g. Thesis Coordinator, Editorial Staff"
              className="w-full px-3 py-2 text-xs rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Department</label>
            {deptOptions.length > 0 ? (
              <select
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
              >
                <option value="">-- Select Department --</option>
                {deptOptions.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            ) : (
              <input
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                placeholder="Department"
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
              />
            )}
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Joining Date</label>
            <input
              type="date"
              value={formData.joiningDate}
              onChange={(e) => setFormData({ ...formData, joiningDate: e.target.value })}
              className="w-full px-3 py-2 text-xs rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Address</label>
            <input
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              placeholder="City / Address"
              className="w-full px-3 py-2 text-xs rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold mb-1">Notes / Remarks</label>
            <input
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Optional staff notes or responsibilities"
              className="w-full px-3 py-2 text-xs rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
            />
          </div>
        </div>
      </div>

      {/* Section Permissions */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#2E8B57] dark:text-emerald-300">
              Section Permissions ({(formData.permissions || []).length} / {ERP_SECTIONS.length} Selected)
            </h4>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Choose which ERP sections this staff member can access after signing in.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={selectAllPermissions}
              className="px-2.5 py-1 rounded-lg border border-[#CBD5E1] dark:border-slate-600 text-[11px] font-semibold hover:bg-slate-100 dark:hover:bg-slate-700"
            >
              Select All
            </button>
            <button
              type="button"
              onClick={clearAllPermissions}
              className="px-2.5 py-1 rounded-lg border border-[#CBD5E1] dark:border-slate-600 text-[11px] font-semibold hover:bg-slate-100 dark:hover:bg-slate-700"
            >
              Clear All
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {ERP_SECTIONS.map((sec) => {
            const checked = (formData.permissions || []).includes(sec.id);
            return (
              <label
                key={sec.id}
                className={`flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer transition ${
                  checked
                    ? 'border-[#2E8B57] bg-emerald-50/70 dark:border-emerald-600 dark:bg-emerald-950/30'
                    : 'border-[#CBD5E1] dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => togglePermission(sec.id)}
                  className="mt-0.5 accent-[#2E8B57]"
                />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 dark:text-slate-100">{sec.label}</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">{sec.description}</p>
                </div>
              </label>
            );
          })}
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-3 border-t border-slate-200 dark:border-slate-700">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 font-medium"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving}
          className="px-5 py-2 rounded-lg bg-[var(--erp-primary)] hover:bg-[var(--erp-primary-hover)] disabled:opacity-60 text-white font-medium"
        >
          {saving ? 'Saving...' : editingKey ? 'Update Staff' : 'Create Staff'}
        </button>
      </div>
    </form>
  );
}

export function StaffPage() {
  const {
    state,
    staffCrud,
    staffTab,
    setStaffTab,
    staffHistoryFilter,
    setStaffHistoryFilter,
    openStaffHistory
  } = useErp();

  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState(null);
  const [viewItem, setViewItem] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (state.staff || []).filter((s) => {
      if (filterStatus && s.status !== filterStatus) return false;
      if (!q) return true;
      return (
        (s.staffId || '').toLowerCase().includes(q) ||
        (s.name || '').toLowerCase().includes(q) ||
        (s.email || '').toLowerCase().includes(q) ||
        (s.designation || '').toLowerCase().includes(q) ||
        (s.department || '').toLowerCase().includes(q) ||
        (s.phone || '').toLowerCase().includes(q)
      );
    });
  }, [state.staff, search, filterStatus]);

  const table = useTable(filtered, 'staffId', 10);

  const openAdd = () => {
    setEditingStaff(null);
    setFormOpen(true);
  };

  const openEdit = (item) => {
    setEditingStaff(item);
    setFormOpen(true);
  };

  const handleSave = async (editingKey, payload) => {
    if (editingKey) {
      return staffCrud.update(editingKey, payload);
    }
    return staffCrud.add(payload);
  };

  const formKey = `${editingStaff?.staffId || editingStaff?.id || 'new'}-${formOpen ? 'open' : 'closed'}`;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Staff Management"
        subtitle={`Create staff credentials, section permissions, and track every staff action & change (${filtered.length} staff)`}
        actions={
          <button
            type="button"
            onClick={openAdd}
            className="px-4 py-2 rounded-lg bg-[var(--erp-primary)] hover:bg-[var(--erp-primary-hover)] text-white text-sm font-medium flex items-center gap-2 transition"
          >
            <Icon name="plus" className="w-4 h-4" /> Add Staff
          </button>
        }
      />

      {/* Tabs: Directory vs Work & Change History */}
      <div className="flex flex-wrap gap-2 border-b border-[#CBD5E1] dark:border-slate-700 pb-3">
        <button
          type="button"
          onClick={() => setStaffTab('directory')}
          className={`px-4 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-2 transition ${
            staffTab === 'directory'
              ? 'bg-[var(--erp-primary)] text-white'
              : 'bg-white dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 text-slate-600 dark:text-slate-300'
          }`}
        >
          <Icon name="users" className="w-4 h-4" /> Staff Directory &amp; Permissions
        </button>
        <button
          type="button"
          onClick={() => {
            setStaffHistoryFilter('');
            setStaffTab('history');
          }}
          className={`px-4 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-2 transition ${
            staffTab === 'history'
              ? 'bg-[var(--erp-primary)] text-white'
              : 'bg-white dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 text-slate-600 dark:text-slate-300'
          }`}
        >
          <Icon name="history" className="w-4 h-4" /> Staff Work &amp; Change History
        </button>
      </div>

      {staffTab === 'history' ? (
        <StaffHistoryPanel
          key={staffHistoryFilter || 'all'}
          staffList={state.staff || []}
          initialStaffFilter={staffHistoryFilter}
        />
      ) : (
        <>

      {/* Filter Bar */}
      <div className="bg-white dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="relative sm:col-span-2">
          <span className="absolute left-3 top-2.5 text-slate-400">
            <Icon name="search" className="w-4 h-4" />
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search staff ID, name, email, designation, department..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-slate-50 dark:bg-slate-900"
          />
        </div>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-3 py-2 text-sm rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-slate-50 dark:bg-slate-900"
        >
          <option value="">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>
      </div>

      {/* Staff Table */}
      <div className="bg-white dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 rounded-xl overflow-hidden shadow-xs">
        {table.paginatedItems.length === 0 ? (
          <EmptyState
            title="No staff members found"
            description="Click 'Add Staff' to create staff login credentials and assign section permissions."
          />
        ) : (
          <div className="overflow-x-auto max-h-[600px]">
            <table className="w-full text-left border-collapse text-sm">
              <thead className="sticky top-0 z-10 bg-slate-100 dark:bg-slate-900 text-xs uppercase text-slate-600 dark:text-slate-300 border-b border-[#CBD5E1] dark:border-slate-700">
                <tr>
                  {[
                    { key: 'staffId', label: 'Staff ID' },
                    { key: 'name', label: 'Staff Member' },
                    { key: 'designation', label: 'Designation & Dept' },
                    { key: 'phone', label: 'Phone' }
                  ].map((col) => (
                    <th
                      key={col.key}
                      onClick={() => table.handleSort(col.key)}
                      className="px-4 py-3 font-semibold cursor-pointer hover:text-[var(--erp-primary)] whitespace-nowrap"
                    >
                      <span className="inline-flex items-center gap-1">
                        {col.label}
                        <Icon name="sort" className="w-3.5 h-3.5 opacity-60" />
                      </span>
                    </th>
                  ))}
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">Section Permissions</th>
                  <th
                    onClick={() => table.handleSort('status')}
                    className="px-4 py-3 font-semibold cursor-pointer hover:text-[var(--erp-primary)] whitespace-nowrap"
                  >
                    <span className="inline-flex items-center gap-1">
                      Status
                      <Icon name="sort" className="w-3.5 h-3.5 opacity-60" />
                    </span>
                  </th>
                  <th className="px-4 py-3 font-semibold text-right whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                {table.paginatedItems.map((item) => {
                  const perms = item.permissions || [];
                  const previewPerms = perms.slice(0, 3);
                  const extraCount = perms.length - previewPerms.length;
                  return (
                    <tr key={item.staffId || item.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-700/40">
                      <td className="px-4 py-3 font-semibold text-[var(--erp-primary)] dark:text-sky-300 whitespace-nowrap">
                        {item.staffId}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-[var(--erp-primary)]/15 text-[var(--erp-primary)] dark:bg-sky-900/40 dark:text-sky-300 text-xs font-bold flex items-center justify-center shrink-0">
                            {item.avatarInitials || 'ST'}
                          </div>
                          <div>
                            <p className="font-semibold">{item.name}</p>
                            <p className="text-xs text-slate-500">{item.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <p className="font-medium text-xs">{item.designation || 'Staff Member'}</p>
                        <p className="text-[11px] text-slate-500">{item.department || '—'}</p>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-xs">{item.phone || '—'}</td>
                      <td className="px-4 py-3 min-w-[220px]">
                        {perms.length === 0 ? (
                          <span className="text-xs text-slate-400">No sections assigned</span>
                        ) : (
                          <div className="flex flex-wrap gap-1">
                            {previewPerms.map((p) => (
                              <span
                                key={p}
                                className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800"
                              >
                                {SECTION_LABEL_MAP[p] || p}
                              </span>
                            ))}
                            {extraCount > 0 && (
                              <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300">
                                +{extraCount} more
                              </span>
                            )}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <StatusBadge status={item.status || 'Active'} />
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openStaffHistory(item.staffId)}
                            title="View Work & Change History"
                            className="p-1.5 rounded-lg text-[#2E8B57] hover:bg-emerald-50 dark:text-emerald-300 dark:hover:bg-slate-700"
                          >
                            <Icon name="history" className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setViewItem(item)}
                            title="View Details"
                            className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700"
                          >
                            <Icon name="eye" className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEdit(item)}
                            title="Edit Staff & Permissions"
                            className="p-1.5 rounded-lg text-[var(--erp-primary)] hover:bg-sky-50 dark:text-sky-300 dark:hover:bg-slate-700"
                          >
                            <Icon name="pen" className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDelete(item)}
                            title="Delete Staff"
                            className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-slate-700"
                          >
                            <Icon name="trash" className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <Pagination
          currentPage={table.currentPage}
          totalPages={table.totalPages}
          totalItems={table.totalItems}
          pageSize={table.pageSize}
          onPageChange={table.setCurrentPage}
          onPageSizeChange={table.setPageSize}
        />
      </div>
        </>
      )}

      {/* Add / Edit Modal */}
      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingStaff ? `Update Staff (${editingStaff.staffId})` : 'Create Staff Account & Permissions'}
        size="xl"
      >
        {formOpen && (
          <StaffFormContent
            key={formKey}
            initialStaff={editingStaff}
            departments={state.departments || []}
            onSave={handleSave}
            onClose={() => setFormOpen(false)}
          />
        )}
      </Modal>

      {/* View Modal */}
      <Modal
        isOpen={Boolean(viewItem)}
        onClose={() => setViewItem(null)}
        title={viewItem ? `${viewItem.staffId} — Staff Profile & Permissions` : ''}
        size="lg"
      >
        {viewItem && (
          <div className="space-y-4 text-sm">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-[var(--erp-primary)] text-white font-bold flex items-center justify-center">
                  {viewItem.avatarInitials || 'ST'}
                </div>
                <div>
                  <h4 className="text-base font-bold text-slate-900 dark:text-white">{viewItem.name}</h4>
                  <p className="text-xs text-slate-500">
                    {viewItem.designation || 'Staff Member'} {viewItem.department ? `• ${viewItem.department}` : ''}
                  </p>
                </div>
              </div>
              <StatusBadge status={viewItem.status || 'Active'} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-[#CBD5E1] dark:border-slate-700 text-xs">
              <p><strong>Staff ID:</strong> {viewItem.staffId}</p>
              <p><strong>Login Email:</strong> {viewItem.email}</p>
              <p><strong>Phone:</strong> {viewItem.phone || '—'}</p>
              <p><strong>Joining Date:</strong> {viewItem.joiningDate || '—'}</p>
              <p className="sm:col-span-2"><strong>Address:</strong> {viewItem.address || '—'}</p>
              {viewItem.notes && <p className="sm:col-span-2"><strong>Notes:</strong> {viewItem.notes}</p>}
            </div>

            <div>
              <h5 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Granted Section Permissions ({(viewItem.permissions || []).length})
              </h5>
              {(viewItem.permissions || []).length === 0 ? (
                <p className="text-xs text-slate-500">No sections granted.</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {(viewItem.permissions || []).map((perm) => (
                    <span
                      key={perm}
                      className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800"
                    >
                      {SECTION_LABEL_MAP[perm] || perm}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-700">
              <button
                type="button"
                onClick={() => {
                  const sid = viewItem.staffId;
                  setViewItem(null);
                  openStaffHistory(sid);
                }}
                className="px-4 py-2 rounded-lg bg-[#2E8B57] text-white text-xs font-semibold"
              >
                View Work History
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = viewItem;
                  setViewItem(null);
                  openEdit(target);
                }}
                className="px-4 py-2 rounded-lg bg-[var(--erp-primary)] text-white text-xs font-semibold"
              >
                Edit Staff &amp; Permissions
              </button>
              <button
                type="button"
                onClick={() => setViewItem(null)}
                className="px-4 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 text-xs font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(confirmDelete)}
        onClose={() => setConfirmDelete(null)}
        onConfirm={() => staffCrud.remove(confirmDelete.staffId || confirmDelete.id)}
        title="Delete Staff Member"
        message={`Are you sure you want to delete "${confirmDelete?.name}" (${confirmDelete?.staffId})? They will immediately lose access to the ERP.`}
        confirmText="Delete"
      />
    </div>
  );
}
