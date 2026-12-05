'use client';

import { useState } from 'react';
import { Icon } from '../components/Icons';
import { PageHeader } from '../components/UiPrimitives';
import { useErp } from '../hooks/useErp';

// ========================
// 3. PROFILE MODULE
// ========================
function ProfileDetailsForm({ adminProfile, isCloudinaryEnabled, uploadDocument, updateProfile, addToast }) {
  const [profileForm, setProfileForm] = useState({ ...adminProfile });
  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      addToast('Please select an image file (PNG, JPG, WebP).', 'error');
      return;
    }

    if (isCloudinaryEnabled) {
      setUploadingAvatar(true);
      try {
        const uploaded = await uploadDocument(file, 'saraf-erp/avatars');
        setProfileForm((prev) => ({ ...prev, avatarUrl: uploaded.url }));
      } catch {
        // Error toast handled in ErpContext
      } finally {
        setUploadingAvatar(false);
      }
      return;
    }

    if (file.size > 200 * 1024) {
      addToast('Cloudinary is not configured. Please use an image under 200 KB or paste an image URL.', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setProfileForm((prev) => ({ ...prev, avatarUrl: reader.result }));
        addToast('Profile photo ready. Click Update Profile to save.', 'info');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    const derivedInitials = (profileForm.name || 'AS')
      .split(' ')
      .filter(Boolean)
      .map((x) => x[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);

    const initials = (profileForm.avatarInitials || '').trim().toUpperCase().slice(0, 3) || derivedInitials || 'AS';

    setSavingProfile(true);
    await updateProfile({
      name: profileForm.name,
      role: profileForm.role,
      email: profileForm.email,
      phone: profileForm.phone,
      avatarInitials: initials,
      avatarUrl: profileForm.avatarUrl || ''
    });
    setSavingProfile(false);
  };

  return (
    <form
      onSubmit={handleProfileSave}
      className="bg-white dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 rounded-xl p-6 space-y-4 text-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-700">
        <div className="flex items-center gap-4">
          {profileForm.avatarUrl ? (
            <img
              src={profileForm.avatarUrl}
              alt={profileForm.name || 'Admin Avatar'}
              className="w-16 h-16 rounded-full object-cover border-2 border-[var(--erp-primary)]"
            />
          ) : (
            <div
              style={{ backgroundColor: 'var(--erp-primary)' }}
              className="w-16 h-16 rounded-full text-white text-xl font-bold flex items-center justify-center shrink-0"
            >
              {profileForm.avatarInitials || 'AS'}
            </div>
          )}
          <div>
            <h3 className="text-lg font-bold">{profileForm.name || 'Administrator'}</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">{profileForm.role || 'Chief Administrator'}</p>
            <p className="text-xs text-slate-400 mt-0.5">{profileForm.email}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="px-3 py-1.5 rounded-lg border border-[#CBD5E1] dark:border-slate-600 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer transition">
            {uploadingAvatar ? 'Uploading...' : 'Upload Photo'}
            <input
              type="file"
              accept="image/*"
              disabled={uploadingAvatar}
              onChange={handleAvatarUpload}
              className="hidden"
            />
          </label>
          {profileForm.avatarUrl && (
            <button
              type="button"
              onClick={() => setProfileForm((prev) => ({ ...prev, avatarUrl: '' }))}
              className="px-3 py-1.5 rounded-lg border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400 text-xs font-medium hover:bg-rose-50 dark:hover:bg-rose-950/30 transition"
            >
              Remove
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold mb-1">Full Name *</label>
          <input
            required
            value={profileForm.name || ''}
            onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-slate-50 dark:bg-slate-900"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Role / Designation</label>
          <input
            value={profileForm.role || ''}
            onChange={(e) => setProfileForm({ ...profileForm, role: e.target.value })}
            placeholder="e.g. Chief Administrator"
            className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-slate-50 dark:bg-slate-900"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Email Address *</label>
          <input
            type="email"
            required
            value={profileForm.email || ''}
            onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-slate-50 dark:bg-slate-900"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Phone Number *</label>
          <input
            required
            value={profileForm.phone || ''}
            onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-slate-50 dark:bg-slate-900"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Avatar Initials</label>
          <input
            maxLength={3}
            value={profileForm.avatarInitials || ''}
            onChange={(e) => setProfileForm({ ...profileForm, avatarInitials: e.target.value.toUpperCase() })}
            placeholder="e.g. AS"
            className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-slate-50 dark:bg-slate-900 uppercase"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Avatar Image URL (Optional)</label>
          <input
            value={profileForm.avatarUrl || ''}
            onChange={(e) => setProfileForm({ ...profileForm, avatarUrl: e.target.value })}
            placeholder="https://..."
            className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-slate-50 dark:bg-slate-900"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={savingProfile}
          className="px-5 py-2 rounded-lg bg-[var(--erp-primary)] hover:bg-[var(--erp-primary-hover)] disabled:opacity-60 text-white font-medium transition cursor-pointer"
        >
          {savingProfile ? 'Saving...' : 'Update Profile'}
        </button>
        <button
          type="button"
          onClick={() => setProfileForm({ ...adminProfile })}
          className="px-4 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700 font-medium transition"
        >
          Reset
        </button>
      </div>
    </form>
  );
}

export function ProfilePage() {
  const { state, updateProfile, updatePassword, uploadDocument, addToast, logout } = useErp();
  const [passwords, setPasswords] = useState({ current: '', next: '', confirm: '' });
  const [showPasswords, setShowPasswords] = useState({ current: false, next: false, confirm: false });
  const [savingPassword, setSavingPassword] = useState(false);

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwords.next.length < 6) {
      addToast('New password must be at least 6 characters.', 'error');
      return;
    }
    if (passwords.next !== passwords.confirm) {
      addToast('New password and confirm password do not match.', 'error');
      return;
    }
    if (passwords.current === passwords.next) {
      addToast('New password must be different from your current password.', 'error');
      return;
    }

    setSavingPassword(true);
    const res = await updatePassword(passwords.current, passwords.next);
    setSavingPassword(false);
    if (res.ok) {
      setPasswords({ current: '', next: '', confirm: '' });
    }
  };

  const toggleShow = (field) => {
    setShowPasswords((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  const profileSyncKey = JSON.stringify(state.adminProfile || {});

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin Profile"
        subtitle="Manage administrator account details, avatar, and login credentials"
        actions={
          <button
            type="button"
            onClick={logout}
            className="px-4 py-2 rounded-lg border border-rose-300 dark:border-rose-800 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-sm font-medium flex items-center gap-2 transition"
          >
            <Icon name="logout" className="w-4 h-4" /> Sign Out
          </button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ProfileDetailsForm
          key={profileSyncKey}
          adminProfile={state.adminProfile}
          isCloudinaryEnabled={Boolean(state.integrations?.cloudinary)}
          uploadDocument={uploadDocument}
          updateProfile={updateProfile}
          addToast={addToast}
        />

        <form
          onSubmit={handlePasswordChange}
          className="bg-white dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 rounded-xl p-6 space-y-4 text-sm flex flex-col justify-between"
        >
          <div className="space-y-4">
            <h3 className="text-base font-bold pb-2 border-b border-slate-200 dark:border-slate-700">
              Change Password
            </h3>
            {[
              { key: 'current', label: 'Current Password', placeholder: 'Enter current password' },
              { key: 'next', label: 'New Password', placeholder: 'Minimum 6 characters' },
              { key: 'confirm', label: 'Confirm New Password', placeholder: 'Re-enter new password' }
            ].map((field) => (
              <div key={field.key}>
                <label className="block text-xs font-semibold mb-1">{field.label}</label>
                <div className="relative">
                  <input
                    type={showPasswords[field.key] ? 'text' : 'password'}
                    required
                    value={passwords[field.key]}
                    placeholder={field.placeholder}
                    onChange={(e) => setPasswords({ ...passwords, [field.key]: e.target.value })}
                    className="w-full pl-3 pr-10 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-slate-50 dark:bg-slate-900"
                  />
                  <button
                    type="button"
                    onClick={() => toggleShow(field.key)}
                    title={showPasswords[field.key] ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-2 p-0.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  >
                    <Icon name="eye" className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-2 flex items-center justify-between gap-3">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Password changes take effect immediately for future logins.
            </p>
            <button
              type="submit"
              disabled={savingPassword}
              className="px-5 py-2 rounded-lg bg-[#2E8B57] hover:bg-[#246e44] disabled:opacity-60 text-white font-medium shrink-0 transition cursor-pointer"
            >
              {savingPassword ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ========================
// 4. SETTINGS MODULE
// ========================
function OrganizationSettingsForm({ organization, updateOrganization }) {
  const [orgForm, setOrgForm] = useState({ ...organization });
  const [savingOrg, setSavingOrg] = useState(false);

  const handleSaveOrg = async (e) => {
    e.preventDefault();
    setSavingOrg(true);
    await updateOrganization({
      projectName: orgForm.projectName,
      businessName: orgForm.businessName,
      clientName: orgForm.clientName,
      businessType: orgForm.businessType,
      email: orgForm.email,
      phone: orgForm.phone,
      landmark: orgForm.landmark,
      address: orgForm.address
    });
    setSavingOrg(false);
  };

  return (
    <form
      onSubmit={handleSaveOrg}
      className="lg:col-span-2 bg-white dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 rounded-xl p-6 space-y-4 text-sm"
    >
      <h3 className="text-base font-bold pb-2 border-b border-slate-200 dark:border-slate-700">
        Business &amp; Institute Information
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold mb-1">Business / Institute Name *</label>
          <input
            required
            value={orgForm.businessName || ''}
            onChange={(e) => setOrgForm({ ...orgForm, businessName: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-slate-50 dark:bg-slate-900"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Project / ERP Title *</label>
          <input
            required
            value={orgForm.projectName || ''}
            onChange={(e) => setOrgForm({ ...orgForm, projectName: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-slate-50 dark:bg-slate-900"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Client / Director Name</label>
          <input
            value={orgForm.clientName || ''}
            onChange={(e) => setOrgForm({ ...orgForm, clientName: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-slate-50 dark:bg-slate-900"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Organization Type</label>
          <input
            value={orgForm.businessType || ''}
            onChange={(e) => setOrgForm({ ...orgForm, businessType: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-slate-50 dark:bg-slate-900"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Email</label>
          <input
            type="email"
            value={orgForm.email || ''}
            onChange={(e) => setOrgForm({ ...orgForm, email: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-slate-50 dark:bg-slate-900"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Phone</label>
          <input
            value={orgForm.phone || ''}
            onChange={(e) => setOrgForm({ ...orgForm, phone: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-slate-50 dark:bg-slate-900"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold mb-1">Landmark</label>
          <input
            value={orgForm.landmark || ''}
            onChange={(e) => setOrgForm({ ...orgForm, landmark: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-slate-50 dark:bg-slate-900"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold mb-1">Address</label>
          <textarea
            rows={2}
            value={orgForm.address || ''}
            onChange={(e) => setOrgForm({ ...orgForm, address: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-slate-50 dark:bg-slate-900"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <button
          type="submit"
          disabled={savingOrg}
          className="px-5 py-2 rounded-lg bg-[var(--erp-primary)] hover:bg-[var(--erp-primary-hover)] disabled:opacity-60 text-white font-medium transition cursor-pointer"
        >
          {savingOrg ? 'Saving...' : 'Save Business Info'}
        </button>
        <button
          type="button"
          onClick={() => setOrgForm({ ...organization })}
          className="px-4 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700 font-medium transition"
        >
          Discard Changes
        </button>
      </div>
    </form>
  );
}

const PRESET_COLORS = [
  { hex: '#0F4C81', label: 'Academic Blue' },
  { hex: '#1E3A8A', label: 'Royal Navy' },
  { hex: '#065F46', label: 'Emerald Green' },
  { hex: '#4338CA', label: 'Indigo Slate' },
  { hex: '#7C2D12', label: 'Maroon Classic' }
];

export function SettingsPage() {
  const {
    state,
    updateOrganization,
    toggleDarkMode,
    downloadBackup,
    sendTestEmail,
    refreshData,
    addToast
  } = useErp();

  const defaultTestEmail = state.adminProfile?.email || state.organization?.email || '';
  const [customTestEmail, setCustomTestEmail] = useState(null);
  const [sendingEmail, setSendingEmail] = useState(false);
  const [downloadingBackup, setDownloadingBackup] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [customColor, setCustomColor] = useState(null);

  const testEmailValue = customTestEmail !== null ? customTestEmail : defaultTestEmail;
  const activeColor = customColor || state.organization?.primaryColor || '#0F4C81';

  const handleSendTestEmail = async () => {
    const target = (testEmailValue || '').trim();
    if (!target || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(target)) {
      addToast('Please enter a valid recipient email address.', 'error');
      return;
    }
    setSendingEmail(true);
    await sendTestEmail(target);
    setSendingEmail(false);
  };

  const handleBackup = async () => {
    setDownloadingBackup(true);
    await downloadBackup();
    setDownloadingBackup(false);
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await refreshData();
    setRefreshing(false);
    addToast('ERP data synchronized from server.', 'info');
  };

  const orgSyncKey = JSON.stringify(state.organization || {});

  return (
    <div className="space-y-6">
      <PageHeader
        title="ERP Settings"
        subtitle="Configure organization details, theme, integrations, and database backups"
        actions={
          <button
            type="button"
            disabled={refreshing}
            onClick={handleRefresh}
            className="px-4 py-2 rounded-lg border border-[#CBD5E1] dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-sm font-medium transition"
          >
            {refreshing ? 'Syncing...' : 'Sync ERP Data'}
          </button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <OrganizationSettingsForm
          key={orgSyncKey}
          organization={state.organization}
          updateOrganization={updateOrganization}
        />

        <div className="bg-white dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 rounded-xl p-6 space-y-5 text-sm">
          <h3 className="text-base font-bold pb-2 border-b border-slate-200 dark:border-slate-700">
            Appearance, Integrations &amp; Backup
          </h3>

          <div className="flex items-center justify-between">
            <div>
              <p className="font-semibold">Dark Mode</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Switch between light and dark ERP theme</p>
            </div>
            <button
              type="button"
              onClick={toggleDarkMode}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                state.organization.darkMode
                  ? 'bg-[#F4A300] text-slate-950'
                  : 'bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200'
              }`}
            >
              {state.organization.darkMode ? 'Dark On' : 'Light On'}
            </button>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="font-semibold">Primary Theme Color</p>
              <span className="text-xs font-mono text-slate-500">{activeColor}</span>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              {PRESET_COLORS.map((preset) => (
                <button
                  key={preset.hex}
                  type="button"
                  onClick={() => {
                    setCustomColor(null);
                    updateOrganization({ primaryColor: preset.hex });
                  }}
                  style={{ backgroundColor: preset.hex }}
                  className={`w-8 h-8 rounded-full border-2 transition cursor-pointer ${
                    state.organization.primaryColor === preset.hex
                      ? 'border-[#F4A300] scale-110 shadow-sm'
                      : 'border-white dark:border-slate-700'
                  }`}
                  title={`${preset.label} (${preset.hex})`}
                />
              ))}
              <label
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[#CBD5E1] dark:border-slate-600 text-xs font-medium cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700"
                title="Pick custom theme color"
              >
                <input
                  type="color"
                  value={activeColor}
                  onChange={(e) => setCustomColor(e.target.value)}
                  onBlur={(e) => updateOrganization({ primaryColor: e.target.value })}
                  className="w-4 h-4 p-0 border-0 bg-transparent cursor-pointer"
                />
                Custom
              </label>
              {customColor && customColor !== state.organization.primaryColor && (
                <button
                  type="button"
                  onClick={() => {
                    updateOrganization({ primaryColor: customColor });
                    setCustomColor(null);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-[var(--erp-primary)] text-white text-xs font-medium"
                >
                  Apply
                </button>
              )}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200 dark:border-slate-700 space-y-2 text-xs">
            <p className="font-semibold text-sm">Connected Services</p>
            <div className="flex items-center justify-between">
              <span>MongoDB Database</span>
              <span
                className={`px-2 py-0.5 rounded-full font-semibold ${
                  state.integrations?.database !== false
                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                    : 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                }`}
              >
                {state.integrations?.database !== false ? 'Connected' : 'Disconnected'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span>Cloudinary Storage</span>
              <span
                className={`px-2 py-0.5 rounded-full font-semibold ${
                  state.integrations?.cloudinary
                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                    : 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                }`}
              >
                {state.integrations?.cloudinary ? 'Configured' : 'Not Set'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span>SMTP Email</span>
              <span
                className={`px-2 py-0.5 rounded-full font-semibold ${
                  state.integrations?.email
                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                    : 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                }`}
              >
                {state.integrations?.email ? 'Configured' : 'Not Set'}
              </span>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200 dark:border-slate-700 space-y-2">
            <label className="block text-xs font-semibold">Verify SMTP Email</label>
            <div className="flex gap-2">
              <input
                type="email"
                value={testEmailValue}
                onChange={(e) => setCustomTestEmail(e.target.value)}
                placeholder="recipient@example.com"
                className="flex-1 px-2.5 py-1.5 text-xs rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-slate-50 dark:bg-slate-900"
              />
              <button
                type="button"
                disabled={sendingEmail}
                onClick={handleSendTestEmail}
                className="px-3 py-1.5 rounded-lg bg-[var(--erp-primary)] hover:bg-[var(--erp-primary-hover)] disabled:opacity-60 text-white text-xs font-medium transition cursor-pointer"
              >
                {sendingEmail ? 'Sending...' : 'Test'}
              </button>
            </div>
            {!state.integrations?.email && (
              <p className="text-[11px] text-amber-600 dark:text-amber-400">
                Configure EMAIL_HOST, EMAIL_HOST_USER, and EMAIL_HOST_PASSWORD in .env to enable SMTP test emails.
              </p>
            )}
          </div>

          <div className="pt-3 border-t border-slate-200 dark:border-slate-700 space-y-2.5">
            <button
              type="button"
              disabled={downloadingBackup}
              onClick={handleBackup}
              className="w-full py-2 px-4 rounded-lg bg-[#2E8B57] hover:bg-[#246e44] disabled:opacity-60 text-white font-medium flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <Icon name="download" className="w-4 h-4" />
              {downloadingBackup ? 'Preparing Backup...' : 'Backup Database (JSON)'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
