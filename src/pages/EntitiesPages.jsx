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
 * Shared CRUD Directory engine for Researchers, Categories, Departments, Universities, Editors, and Reviewers.
 */
function EntityCrudModule({
  title,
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
    setFormData({ ...item });
    setFormOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingItem) {
      onUpdate(editingItem.id, formData);
    } else {
      onAdd(formData);
    }
    setFormOpen(false);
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
            className="px-4 py-2 rounded-lg bg-[#0F4C81] hover:bg-[#0b3a63] text-white text-sm font-medium flex items-center gap-2 transition"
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
                      className="px-4 py-3 font-semibold cursor-pointer hover:text-[#0F4C81] whitespace-nowrap"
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
                  <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/40">
                    {columns.map((col) => (
                      <td key={col.key} className="px-4 py-3 whitespace-nowrap max-w-xs truncate">
                        {col.render ? col.render(item) : item[col.key]}
                      </td>
                    ))}
                    <td className="px-4 py-3 whitespace-nowrap text-right">
                      <div className="inline-flex items-center gap-1">
                        {renderDetail && (
                          <button
                            type="button"
                            onClick={() => setViewItem(item)}
                            title="View Profile / Details"
                            className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700"
                          >
                            <Icon name="eye" className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => openEdit(item)}
                          title="Edit"
                          className="p-1.5 rounded-lg text-[#0F4C81] hover:bg-sky-50 dark:text-sky-300 dark:hover:bg-slate-700"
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
        title={editingItem ? `Edit ${title.slice(0, -1)} (${editingItem.id})` : addLabel}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          {fields.map((f) => (
            <div key={f.key} className={f.full ? 'sm:col-span-2' : ''}>
              <label className="block text-xs font-semibold mb-1">
                {f.label} {f.required ? '*' : ''}
              </label>
              {f.type === 'select' ? (
                <select
                  required={f.required}
                  value={formData[f.key] ?? ''}
                  onChange={(e) => setFormData({ ...formData, [f.key]: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
                >
                  {(f.options || []).map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              ) : f.type === 'textarea' ? (
                <textarea
                  rows={3}
                  required={f.required}
                  value={formData[f.key] ?? ''}
                  onChange={(e) => setFormData({ ...formData, [f.key]: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-900"
                />
              ) : (
                <input
                  type={f.type || 'text'}
                  step={f.step}
                  required={f.required}
                  value={formData[f.key] ?? ''}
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
          ))}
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
              className="px-5 py-2 rounded-lg bg-[#0F4C81] hover:bg-[#0b3a63] text-white font-medium"
            >
              {editingItem ? 'Save Changes' : 'Create Record'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Optional Detail / Profile Modal */}
      {renderDetail && (
        <Modal
          isOpen={Boolean(viewItem)}
          onClose={() => setViewItem(null)}
          title={viewItem ? `${viewItem.name} â€” Profile` : ''}
          size="md"
        >
          {viewItem && renderDetail(viewItem, () => setViewItem(null))}
        </Modal>
      )}

      <ConfirmDialog
        isOpen={Boolean(confirmDelete)}
        onClose={() => setConfirmDelete(null)}
        onConfirm={() => onDelete(confirmDelete.id)}
        title={`Delete ${title.slice(0, -1)}`}
        message={`Are you sure you want to delete "${confirmDelete?.name}" (${confirmDelete?.id})?`}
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
        { key: 'id', label: 'ID', render: (r) => <span className="font-semibold text-[#0F4C81] dark:text-sky-300">{r.id}</span> },
        { key: 'name', label: 'Researcher Name' },
        { key: 'researchArea', label: 'Research Area' },
        { key: 'university', label: 'University' },
        { key: 'publishedCount', label: 'Published' },
        { key: 'pendingCount', label: 'Pending' },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> }
      ]}
      fields={[
        { key: 'name', label: 'Full Name', required: true },
        { key: 'researchArea', label: 'Research Area', type: 'select', options: state.categories.map((c) => c.name), required: true },
        { key: 'university', label: 'University', type: 'select', options: state.universities.map((u) => u.name), required: true },
        { key: 'department', label: 'Department', type: 'select', options: state.departments.map((d) => d.name), required: true },
        { key: 'email', label: 'Email', type: 'email', required: true },
        { key: 'phone', label: 'Phone', required: true },
        { key: 'publishedCount', label: 'Published Count', type: 'number' },
        { key: 'pendingCount', label: 'Pending Count', type: 'number' },
        { key: 'status', label: 'Status', type: 'select', options: ['Active', 'Inactive'] }
      ]}
      renderDetail={(r, close) => (
        <div className="space-y-4 text-sm">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-lg font-bold">{r.name}</h4>
              <p className="text-xs text-slate-500">{r.id} â€¢ {r.researchArea}</p>
            </div>
            <StatusBadge status={r.status} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-[#CBD5E1] dark:border-slate-700 text-xs">
            <p><strong>University:</strong> {r.university}</p>
            <p><strong>Department:</strong> {r.department}</p>
            <p><strong>Email:</strong> {r.email}</p>
            <p><strong>Phone:</strong> {r.phone}</p>
            <p><strong>Published Count:</strong> {r.publishedCount}</p>
            <p><strong>Pending Count:</strong> {r.pendingCount}</p>
          </div>
          <div className="flex justify-end">
            <button type="button" onClick={close} className="px-4 py-2 rounded-lg bg-[#0F4C81] text-white text-xs font-semibold">
              Close
            </button>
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
      subtitle="Manage research disciplines and subject classifications"
      addLabel="Add Category"
      items={state.categories}
      onAdd={categoriesCrud.add}
      onUpdate={categoriesCrud.update}
      onDelete={categoriesCrud.remove}
      searchKeys={['id', 'name', 'code', 'description']}
      emptyRecord={{ name: '', code: '', description: '', status: 'Active' }}
      columns={[
        { key: 'id', label: 'ID', render: (c) => <span className="font-semibold text-[#0F4C81] dark:text-sky-300">{c.id}</span> },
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
    />
  );
}

export function DepartmentsPage() {
  const { state, departmentsCrud } = useErp();
  return (
    <EntityCrudModule
      title="Departments"
      subtitle="Academic departments and department heads"
      addLabel="Add Department"
      items={state.departments}
      onAdd={departmentsCrud.add}
      onUpdate={departmentsCrud.update}
      onDelete={departmentsCrud.remove}
      searchKeys={['id', 'name', 'head', 'description']}
      emptyRecord={{ name: '', head: '', description: '' }}
      columns={[
        { key: 'id', label: 'ID', render: (d) => <span className="font-semibold text-[#0F4C81] dark:text-sky-300">{d.id}</span> },
        { key: 'name', label: 'Department Name' },
        { key: 'head', label: 'Head of Department' },
        { key: 'description', label: 'Description' }
      ]}
      fields={[
        { key: 'name', label: 'Department Name', required: true },
        { key: 'head', label: 'Department Head', required: true },
        { key: 'description', label: 'Description', type: 'textarea', full: true }
      ]}
    />
  );
}

export function UniversitiesPage() {
  const { state, universitiesCrud } = useErp();
  return (
    <EntityCrudModule
      title="Universities"
      subtitle="Partner universities and academic institutions"
      addLabel="Add University"
      items={state.universities}
      onAdd={universitiesCrud.add}
      onUpdate={universitiesCrud.update}
      onDelete={universitiesCrud.remove}
      searchKeys={['id', 'name', 'location', 'country', 'website']}
      emptyRecord={{ name: '', location: '', country: 'India', website: '', contact: '' }}
      columns={[
        { key: 'id', label: 'ID', render: (u) => <span className="font-semibold text-[#0F4C81] dark:text-sky-300">{u.id}</span> },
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
    />
  );
}
