'use client';

import { useMemo, useState } from 'react';
import { Icon } from '../components/Icons';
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

/**
 * Shared CRUD Directory engine for Researchers, Categories, Departments, and Universities.
 */
function EntityCrudModule({
  title,
  singularTitle,
  subtitle,
  addLabel,
  items,
  columns,
  fields,
  emptyRecord,
  onAdd,
  onUpdate,
  onDelete,
  searchKeys,
  renderDetail
}) {
  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState(emptyRecord);
  const [saving, setSaving] = useState(false);
  const [viewItem, setViewItem] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) =>
      searchKeys.some((k) => String(item[k] ?? '').toLowerCase().includes(q))
    );
  }, [items, search, searchKeys]);

  const table = useTable(filtered, 'id', 10);

  const openAdd = () => {
    setEditingItem(null);
    setFormData({ ...emptyRecord });
    setFormOpen(true);
  };

  const openEdit = (item) => {
    setEditingItem(item);
    setFormData({ ...emptyRecord, ...item });
    setFormOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const res = editingItem
      ? await onUpdate(editingItem.id || editingItem._id, formData)
      : await onAdd(formData);
    setSaving(false);
    if (res?.ok !== false) {
      setFormOpen(false);
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title={title}
        subtitle={`${subtitle} (${filtered.length} records)`}
        actions={
          <button
            type="button"
            onClick={openAdd}
            className="px-4 py-2 rounded-lg bg-[var(--erp-primary)] hover:bg-[var(--erp-primary-hover)] text-white text-sm font-medium flex items-center gap-2 transition"
          >
            <Icon name="plus" className="w-4 h-4" /> {addLabel}
          </button>
        }
      />

      <div className="bg-white dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 rounded-xl p-4 flex items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <span className="absolute left-3 top-2.5 text-slate-400">
            <Icon name="search" className="w-4 h-4" />
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${title.toLowerCase()}...`}
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-slate-50 dark:bg-slate-900"
          />
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 rounded-xl overflow-hidden shadow-xs">
        {table.paginatedItems.length === 0 ? (
          <EmptyState title={`No ${title.toLowerCase()} found`} />
        ) : (
          <div className="overflow-x-auto max-h-[600px]">
            <table className="w-full text-left border-collapse text-sm">
              <thead className="sticky top-0 z-10 bg-slate-100 dark:bg-slate-900 text-xs uppercase text-slate-600 dark:text-slate-300 border-b border-[#CBD5E1] dark:border-slate-700">
                <tr>
                  {columns.map((col) => (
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
                  <th className="px-4 py-3 font-semibold text-right whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                {table.paginatedItems.map((item) => (
                  <tr key={item.id || item._id} className="hover:bg-slate-50 dark:hover:bg-slate-700/40">
                    {columns.map((col) => (
                      <td key={col.key} className="px-4 py-3 whitespace-nowrap max-w-xs truncate">
                        {col.render ? col.render(item) : item[col.key]}
                      </td>
                    ))}
                    <td className="px-4 py-3 whitespace-nowrap text-right">
                      <div className="inline-flex items-center gap-1">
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
                          title="Edit"
                          className="p-1.5 rounded-lg text-[var(--erp-primary)] hover:bg-sky-50 dark:text-sky-300 dark:hover:bg-slate-700"
                        >
                          <Icon name="pen" className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDelete(item)}
                          title="Delete"
                          className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-slate-700"
                        >
                          <Icon name="trash" className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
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

      {/* Form Modal */}
      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingItem ? `Edit ${singularTitle} (${editingItem.id})` : addLabel}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          {fields.map((f) => {
            const currentVal = formData[f.key] ?? '';
            const selectOptions =
              f.type === 'select'
                ? currentVal && !(f.options || []).includes(currentVal)
                  ? [currentVal, ...(f.options || [])]
                  : f.options || []
                : [];

            return (
              <div key={f.key} className={f.full ? 'sm:col-span-2' : ''}>
                <label className="block text-xs font-semibold mb-1">
                  {f.label} {f.required ? '*' : ''}
                </label>
                {f.type === 'select' ? (
                  selectOptions.length > 0 ? (
                    <select
                      required={f.required}
                      value={currentVal}
                      onChange={(e) => setFormData({ ...formData, [f.key]: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
                    >
                      {selectOptions.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="text"
                      required={f.required}
                      value={currentVal}
                      onChange={(e) => setFormData({ ...formData, [f.key]: e.target.value })}
                      placeholder={`Enter ${f.label.toLowerCase()}`}
                      className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
                    />
                  )
                ) : f.type === 'textarea' ? (
                  <textarea
                    rows={3}
                    required={f.required}
                    value={currentVal}
                    onChange={(e) => setFormData({ ...formData, [f.key]: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
                  />
                ) : (
                  <input
                    type={f.type || 'text'}
                    step={f.step}
                    required={f.required}
                    value={currentVal}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        [f.key]: f.type === 'number' ? Number(e.target.value) : e.target.value
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
                  />
                )}
              </div>
            );
          })}
          <div className="sm:col-span-2 flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="px-4 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-lg bg-[var(--erp-primary)] hover:bg-[var(--erp-primary-hover)] disabled:opacity-60 text-white font-medium"
            >
              {saving ? 'Saving...' : editingItem ? 'Save Changes' : 'Create Record'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Detail / View Modal */}
      <Modal
        isOpen={Boolean(viewItem)}
        onClose={() => setViewItem(null)}
        title={viewItem ? `${viewItem.name} — ${singularTitle} Details` : ''}
        size="md"
      >
        {viewItem && (
          <div className="space-y-4 text-sm">
            {renderDetail ? (
              renderDetail(viewItem)
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-[#CBD5E1] dark:border-slate-700 text-xs">
                <p>
                  <strong>ID:</strong> {viewItem.id}
                </p>
                {fields.map((f) => (
                  <p key={f.key} className={f.full ? 'sm:col-span-2' : ''}>
                    <strong>{f.label}:</strong> {viewItem[f.key] || '—'}
                  </p>
                ))}
              </div>
            )}
            <div className="flex flex-wrap justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-700">
              <button
                type="button"
                onClick={() => {
                  const item = viewItem;
                  setViewItem(null);
                  openEdit(item);
                }}
                className="px-4 py-2 rounded-lg bg-[var(--erp-primary)] text-white text-xs font-semibold"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => {
                  const item = viewItem;
                  setViewItem(null);
                  setConfirmDelete(item);
                }}
                className="px-4 py-2 rounded-lg bg-rose-600 text-white text-xs font-semibold"
              >
                Delete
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
        onConfirm={() => onDelete(confirmDelete.id || confirmDelete._id)}
        title={`Delete ${singularTitle}`}
        message={`Are you sure you want to delete "${confirmDelete?.name}" (${
          confirmDelete?.id || confirmDelete?._id
        })?`}
        confirmText="Delete"
      />
    </div>
  );
}

export function ResearchersPage() {
  const { state, researchersCrud } = useErp();
  return (
    <EntityCrudModule
      title="Researchers"
      singularTitle="Researcher"
      subtitle="Manage registered researchers, affiliations, and publication counts"
      addLabel="Add Researcher"
      items={state.researchers}
      onAdd={researchersCrud.add}
      onUpdate={researchersCrud.update}
      onDelete={researchersCrud.remove}
      searchKeys={['id', 'name', 'researchArea', 'university', 'department', 'email']}
      emptyRecord={{
        name: '',
        researchArea: state.categories[0]?.name || '',
        university: state.universities[0]?.name || '',
        department: state.departments[0]?.name || '',
        publishedCount: 0,
        pendingCount: 0,
        email: '',
        phone: '',
        status: 'Active'
      }}
      columns={[
        {
          key: 'id',
          label: 'ID',
          render: (r) => <span className="font-semibold text-[var(--erp-primary)] dark:text-sky-300">{r.id}</span>
        },
        { key: 'name', label: 'Researcher Name' },
        { key: 'researchArea', label: 'Research Area' },
        { key: 'university', label: 'University' },
        { key: 'publishedCount', label: 'Published' },
        { key: 'pendingCount', label: 'Pending' },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> }
      ]}
      fields={[
        { key: 'name', label: 'Full Name', required: true },
        {
          key: 'researchArea',
          label: 'Research Area',
          type: 'select',
          options: state.categories.map((c) => c.name),
          required: true
        },
        {
          key: 'university',
          label: 'University',
          type: 'select',
          options: state.universities.map((u) => u.name),
          required: true
        },
        {
          key: 'department',
          label: 'Department',
          type: 'select',
          options: state.departments.map((d) => d.name),
          required: true
        },
        { key: 'email', label: 'Email', type: 'email', required: true },
        { key: 'phone', label: 'Phone', required: true },
        { key: 'publishedCount', label: 'Published Count', type: 'number' },
        { key: 'pendingCount', label: 'Pending Count', type: 'number' },
        { key: 'status', label: 'Status', type: 'select', options: ['Active', 'Inactive'] }
      ]}
      renderDetail={(r) => (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-lg font-bold">{r.name}</h4>
              <p className="text-xs text-slate-500">
                {r.id} • {r.researchArea}
              </p>
            </div>
            <StatusBadge status={r.status} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-[#CBD5E1] dark:border-slate-700 text-xs">
            <p>
              <strong>University:</strong> {r.university || '—'}
            </p>
            <p>
              <strong>Department:</strong> {r.department || '—'}
            </p>
            <p>
              <strong>Email:</strong> {r.email || '—'}
            </p>
            <p>
              <strong>Phone:</strong> {r.phone || '—'}
            </p>
            <p>
              <strong>Published Count:</strong> {r.publishedCount ?? 0}
            </p>
            <p>
              <strong>Pending Count:</strong> {r.pendingCount ?? 0}
            </p>
          </div>
        </div>
      )}
    />
  );
}

export function CategoriesPage() {
  const { state, categoriesCrud } = useErp();
  return (
    <EntityCrudModule
      title="Categories"
      singularTitle="Category"
      subtitle="Manage research disciplines and subject classifications"
      addLabel="Add Category"
      items={state.categories}
      onAdd={categoriesCrud.add}
      onUpdate={categoriesCrud.update}
      onDelete={categoriesCrud.remove}
      searchKeys={['id', 'name', 'code', 'description']}
      emptyRecord={{ name: '', code: '', description: '', status: 'Active' }}
      columns={[
        {
          key: 'id',
          label: 'ID',
          render: (c) => <span className="font-semibold text-[var(--erp-primary)] dark:text-sky-300">{c.id}</span>
        },
        { key: 'code', label: 'Code' },
        { key: 'name', label: 'Category Name' },
        { key: 'description', label: 'Description' },
        { key: 'status', label: 'Status', render: (c) => <StatusBadge status={c.status} /> }
      ]}
      fields={[
        { key: 'name', label: 'Category Name', required: true },
        { key: 'code', label: 'Short Code', required: true },
        { key: 'status', label: 'Status', type: 'select', options: ['Active', 'Inactive'] },
        { key: 'description', label: 'Description', type: 'textarea', full: true }
      ]}
      renderDetail={(c) => (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-lg font-bold">{c.name}</h4>
              <p className="text-xs text-slate-500">
                {c.id} • Code: {c.code || '—'}
              </p>
            </div>
            <StatusBadge status={c.status} />
          </div>
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-[#CBD5E1] dark:border-slate-700 text-xs space-y-2">
            <p className="font-semibold text-slate-600 dark:text-slate-300">Description</p>
            <p className="text-slate-700 dark:text-slate-200 leading-relaxed">{c.description || 'No description provided.'}</p>
          </div>
        </div>
      )}
    />
  );
}

export function DepartmentsPage() {
  const { state, departmentsCrud } = useErp();
  return (
    <EntityCrudModule
      title="Departments"
      singularTitle="Department"
      subtitle="Academic departments and department heads"
      addLabel="Add Department"
      items={state.departments}
      onAdd={departmentsCrud.add}
      onUpdate={departmentsCrud.update}
      onDelete={departmentsCrud.remove}
      searchKeys={['id', 'name', 'head', 'description']}
      emptyRecord={{ name: '', head: '', description: '' }}
      columns={[
        {
          key: 'id',
          label: 'ID',
          render: (d) => <span className="font-semibold text-[var(--erp-primary)] dark:text-sky-300">{d.id}</span>
        },
        { key: 'name', label: 'Department Name' },
        { key: 'head', label: 'Head of Department' },
        { key: 'description', label: 'Description' }
      ]}
      fields={[
        { key: 'name', label: 'Department Name', required: true },
        { key: 'head', label: 'Department Head', required: true },
        { key: 'description', label: 'Description', type: 'textarea', full: true }
      ]}
      renderDetail={(d) => (
        <div className="space-y-4">
          <div>
            <span className="text-xs font-bold text-[var(--erp-primary)] dark:text-sky-300">{d.id}</span>
            <h4 className="text-lg font-bold">{d.name}</h4>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-[#CBD5E1] dark:border-slate-700 text-xs space-y-2">
            <p>
              <strong>Head of Department:</strong> {d.head || '—'}
            </p>
            <p>
              <strong>Description:</strong> {d.description || 'No description provided.'}
            </p>
          </div>
        </div>
      )}
    />
  );
}

export function UniversitiesPage() {
  const { state, universitiesCrud } = useErp();
  return (
    <EntityCrudModule
      title="Universities"
      singularTitle="University"
      subtitle="Partner universities and academic institutions"
      addLabel="Add University"
      items={state.universities}
      onAdd={universitiesCrud.add}
      onUpdate={universitiesCrud.update}
      onDelete={universitiesCrud.remove}
      searchKeys={['id', 'name', 'location', 'country', 'website']}
      emptyRecord={{ name: '', location: '', country: 'India', website: '', contact: '' }}
      columns={[
        {
          key: 'id',
          label: 'ID',
          render: (u) => <span className="font-semibold text-[var(--erp-primary)] dark:text-sky-300">{u.id}</span>
        },
        { key: 'name', label: 'University Name' },
        { key: 'location', label: 'Location' },
        { key: 'country', label: 'Country' },
        { key: 'contact', label: 'Contact' }
      ]}
      fields={[
        { key: 'name', label: 'University Name', required: true, full: true },
        { key: 'location', label: 'Location', required: true },
        { key: 'country', label: 'Country', required: true },
        { key: 'website', label: 'Website URL' },
        { key: 'contact', label: 'Contact Number' }
      ]}
      renderDetail={(u) => (
        <div className="space-y-4">
          <div>
            <span className="text-xs font-bold text-[var(--erp-primary)] dark:text-sky-300">{u.id}</span>
            <h4 className="text-lg font-bold">{u.name}</h4>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-[#CBD5E1] dark:border-slate-700 text-xs">
            <p>
              <strong>Location:</strong> {u.location || '—'}
            </p>
            <p>
              <strong>Country:</strong> {u.country || '—'}
            </p>
            <p>
              <strong>Contact:</strong> {u.contact || '—'}
            </p>
            <p className="truncate">
              <strong>Website:</strong>{' '}
              {u.website ? (
                <a
                  href={u.website.startsWith('http') ? u.website : `https://${u.website}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[var(--erp-primary)] dark:text-sky-300 underline"
                >
                  {u.website}
                </a>
              ) : (
                '—'
              )}
            </p>
          </div>
        </div>
      )}
    />
  );
}
