import { useState } from 'react';
import { Icon } from '../components/Icons';
import { useErp } from '../hooks/useErp';

export function LoginPage() {
  const { login, state } = useErp();
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState('');

  const org = state.organization;

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    const res = login(username, password);
    if (!res.ok) {
      setError(res.error);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#0F4C81] via-[#0b3a63] to-slate-900 p-4">
      <div className="w-full max-w-4xl grid md:grid-cols-2 bg-white dark:bg-slate-800 rounded-2xl shadow-2xl overflow-hidden border border-white/10">
        {/* Left Academic Branding Panel */}
        <div className="p-8 md:p-10 bg-[#0F4C81] text-white flex flex-col justify-between">
          <div>
            <div className="inline-flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-xl bg-[#F4A300] text-slate-950 flex items-center justify-center shadow-md">
                <Icon name="research" className="w-7 h-7" />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight">{org.businessName}</h1>
                <p className="text-xs text-sky-200">{org.businessType}</p>
              </div>
            </div>

            <h2 className="text-2xl font-bold leading-snug mb-3">
              Enterprise Academic Research &amp; Thesis Publication ERP
            </h2>
            <p className="text-sm text-sky-100/90 leading-relaxed">
              Centralized workflow management for research paper submissions, doctoral thesis approvals,
              peer review tracking, university directories, and archival publications.
            </p>
          </div>

          <div className="mt-8 pt-6 border-t border-white/15 text-xs text-sky-100/80 space-y-1.5">
            <p className="font-semibold text-white">Head Office — Thane West</p>
            <p>{org.address}</p>
            <p>Landmark: {org.landmark}</p>
            <p className="pt-1">
              Phone: <span className="text-[#F4A300] font-medium">{org.phone}</span> | Email:{' '}
              <span className="text-[#F4A300] font-medium">{org.email}</span>
            </p>
          </div>
        </div>

        {/* Right Admin Login Form */}
        <div className="p-8 md:p-10 flex flex-col justify-center bg-white dark:bg-slate-800">
          <div className="mb-6">
            <span className="inline-block px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider rounded-full bg-[#0F4C81]/10 text-[#0F4C81] dark:bg-sky-900/40 dark:text-sky-300 mb-2">
              Admin Portal Access
            </span>
            <h3 className="text-2xl font-bold text-slate-900 dark:text-white">Sign In to ERP</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Enter your administrator credentials to continue.
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                Username
              </label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F4C81]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F4C81]"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-lg bg-[#0F4C81] hover:bg-[#0b3a63] text-white font-semibold text-sm shadow-sm transition cursor-pointer"
            >
              Sign In to Dashboard
            </button>
          </form>

          <div className="mt-6 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-[#CBD5E1] dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300">
            <p className="font-semibold text-slate-800 dark:text-slate-100 mb-1">Admin Demo Credentials</p>
            <p>
              Username: <code className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700">admin</code> | Password:{' '}
              <code className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700">admin123</code>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
