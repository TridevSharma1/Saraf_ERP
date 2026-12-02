import { useState } from 'react';
import { Icon } from '../components/Icons';
import { PageHeader } from '../components/UiPrimitives';
import { useErp } from '../hooks/useErp';
import { exportToJson } from '../utils/helpers';

// ========================
// 3. PROFILE MODULE
// ========================
export function ProfilePage() {
  const { state, updateProfile, addToast } = useErp();
  const [profileForm, setProfileForm] = useState({ ...state.adminProfile });
  const [passwords, setPasswords] = useState({ current: '', next: '', confirm: '' });

  const handleProfileSave = (e) => {
    e.preventDefault();
    const initials = profileForm.name
      .split(' ')
      .map((x) => x[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
    updateProfile({ ...profileForm, avatarInitials: initials || 'AS' });
  };

  const handlePasswordChange = (e) => {
    e.preventDefault();
    const currentSaved = localStorage.getItem('saraf_erp_admin_pass') || 'admin123';
    if (passwords.current !== currentSaved) {
      addToast('Current password is incorrect.', 'error');
      return;
    }
    if (passwords.next.length < 6 || passwords.next !== passwords.confirm) {
      addToast('New passwords must match and be at least 6 characters.', 'error');
      return;
    }
    localStorage.setItem('saraf_erp_admin_pass', passwords.next);
    setPasswords({ current: '', next: '', confirm: '' });
    addToast('Admin password updated successfully.');
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Admin Profile" subtitle="Manage administrator account details and credentials" />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form
          onSubmit={handleProfileSave}
          className="bg-white dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 rounded-xl p-6 space-y-4 text-sm"
        >
          <div className="flex items-center gap-4 pb-4 border-b border-slate-200 dark:border-slate-700">
            <div className="w-16 h-16 rounded-full bg-[#0F4C81] text-white text-xl font-bold flex items-center justify-center">
              {profileForm.avatarInitials}
            </div>
            <div>
              <h3 className="text-lg font-bold">{profileForm.name}</h3>
              <p className="text-xs text-slate-500">{profileForm.role}</p>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Full Name</label>
            <input
              required
              value={profileForm.name}
              onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-slate-50 dark:bg-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Email Address</label>
            <input
              type="email"
              required
              value={profileForm.email}
              onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-slate-50 dark:bg-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Phone Number</label>
            <input
              required
              value={profileForm.phone}
              onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-slate-50 dark:bg-slate-900"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2 rounded-lg bg-[#0F4C81] hover:bg-[#0b3a63] text-white font-medium"
          >
            Update Profile
          </button>
        </form>

        <form
          onSubmit={handlePasswordChange}
          className="bg-white dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 rounded-xl p-6 space-y-4 text-sm"
        >
          <h3 className="text-base font-bold pb-2 border-b border-slate-200 dark:border-slate-700">
            Change Password
          </h3>
          <div>
            <label className="block text-xs font-semibold mb-1">Current Password</label>
            <input
              type="password"
              required
              value={passwords.current}
              onChange={(e) => setPasswords({ ...passwords, current: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-slate-50 dark:bg-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">New Password</label>
            <input
              type="password"
              required
              value={passwords.next}
              onChange={(e) => setPasswords({ ...passwords, next: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-slate-50 dark:bg-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Confirm New Password</label>
            <input
              type="password"
              required
              value={passwords.confirm}
              onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-slate-50 dark:bg-slate-900"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2 rounded-lg bg-[#2E8B57] hover:bg-[#246e44] text-white font-medium"
          >
            Update Password
          </button>
        </form>
      </div>
    </div>
  );
}

// ========================
// 4. SETTINGS MODULE
// ========================
export function SettingsPage() {
  const { state, updateOrganization, toggleDarkMode, resetMockData, addToast } = useErp();
  const [orgForm, setOrgForm] = useState({ ...state.organization });

  const handleSaveOrg = (e) => {
    e.preventDefault();
    updateOrganization(orgForm);
  };

  const handleBackup = () => {
    exportToJson('saraf_academy_erp_backup.json', state);
    addToast('Full ERP mock data backup downloaded as JSON.');
  };

  return (
    <div className="space-y-6">
      <PageHeader title="ERP Settings" subtitle="Configure organization details, theme, and mock data backups" />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form
          onSubmit={handleSaveOrg}
          className="lg:col-span-2 bg-white dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 rounded-xl p-6 space-y-4 text-sm"
        >
          <h3 className="text-base font-bold pb-2 border-b border-slate-200 dark:border-slate-700">
            Business &amp; Institute Information
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Business Name</label>
              <input
                value={orgForm.businessName}
                onChange={(e) => setOrgForm({ ...orgForm, businessName: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-slate-50 dark:bg-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Client / Director Name</label>
              <input
                value={orgForm.clientName}
                onChange={(e) => setOrgForm({ ...orgForm, clientName: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-slate-50 dark:bg-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Email</label>
              <input
                value={orgForm.email}
                onChange={(e) => setOrgForm({ ...orgForm, email: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-slate-50 dark:bg-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Phone</label>
              <input
                value={orgForm.phone}
                onChange={(e) => setOrgForm({ ...orgForm, phone: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-slate-50 dark:bg-slate-900"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold mb-1">Address</label>
              <textarea
                rows={2}
                value={orgForm.address}
                onChange={(e) => setOrgForm({ ...orgForm, address: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-slate-50 dark:bg-slate-900"
              />
            </div>
          </div>
          <button
            type="submit"
            className="px-5 py-2 rounded-lg bg-[#0F4C81] hover:bg-[#0b3a63] text-white font-medium"
          >
            Save Business Info
          </button>
        </form>

        <div className="bg-white dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 rounded-xl p-6 space-y-5 text-sm">
          <h3 className="text-base font-bold pb-2 border-b border-slate-200 dark:border-slate-700">
            Appearance &amp; Data Backup
          </h3>

          <div className="flex items-center justify-between">
            <div>
              <p className="font-semibold">Dark Mode</p>
              <p className="text-xs text-slate-500">Switch between light and dark ERP theme</p>
            </div>
            <button
              type="button"
              onClick={toggleDarkMode}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                state.organization.darkMode
                  ? 'bg-[#F4A300] text-slate-950'
                  : 'bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200'
              }`}
            >
              {state.organization.darkMode ? 'Dark On' : 'Light On'}
            </button>
          </div>

          <div>
            <p className="font-semibold mb-2">Primary Theme Color</p>
            <div className="flex items-center gap-2">
              {['#0F4C81', '#1E3A8A', '#065F46', '#4338CA'].map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => updateOrganization({ primaryColor: hex })}
                  style={{ backgroundColor: hex }}
                  className={`w-8 h-8 rounded-full border-2 ${
                    state.organization.primaryColor === hex ? 'border-[#F4A300] scale-110' : 'border-white'
                  }`}
                  title={hex}
                />
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200 dark:border-slate-700 space-y-2.5">
            <button
              type="button"
              onClick={handleBackup}
              className="w-full py-2 px-4 rounded-lg bg-[#2E8B57] hover:bg-[#246e44] text-white font-medium flex items-center justify-center gap-2"
            >
              <Icon name="download" className="w-4 h-4" /> Backup Mock Data (JSON)
            </button>
            <button
              type="button"
              onClick={resetMockData}
              className="w-full py-2 px-4 rounded-lg border border-rose-300 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 font-medium"
            >
              Reset Mock Data to Defaults
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
