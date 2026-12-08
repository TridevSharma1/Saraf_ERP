'use client';

import { useState } from 'react';
import { Icon } from '../components/Icons';
import { useErp } from '../hooks/useErp';

export function LoginPage() {
  const { login, state } = useErp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const org = state.organization;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    const res = await login(email, password);
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#0F4C81] via-[#0b3a63] to-slate-900 p-4">
      <div className="w-full max-w-4xl grid md:grid-cols-2 bg-white dark:bg-slate-800 rounded-2xl shadow-2xl overflow-hidden border border-white/10">
        {/* Left Academic Branding Panel */}
        <div
          style={{ backgroundColor: 'var(--erp-primary)' }}
          className="p-8 md:p-10 text-white flex flex-col justify-between"
        >
          <div>
            <div className="inline-flex items-center gap-3 mb-6">
              {org.logoUrl ? (
                <img
                  src={org.logoUrl}
                  alt={org.businessName || 'Logo'}
                  className="w-12 h-12 rounded-xl object-contain bg-white p-1 shadow-md shrink-0"
                />
              ) : (
                <div className="w-12 h-12 rounded-xl bg-[#F4A300] text-slate-950 flex items-center justify-center shadow-md shrink-0">
                  <Icon name="research" className="w-7 h-7" />
                </div>
              )}
              <div>
                <h1 className="text-xl font-bold tracking-tight">{org.businessName || 'Saraf Academy Research'}</h1>
                <p className="text-xs text-sky-200">{org.businessType || 'Research Paper & Thesis Publication Organization'}</p>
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

          {(org.address || org.phone || org.email) && (
            <div className="mt-8 pt-6 border-t border-white/15 text-xs text-sky-100/80 space-y-1.5">
              <p className="font-semibold text-white">Head Office</p>
              {org.address && <p>{org.address}</p>}
              {org.landmark && <p>Landmark: {org.landmark}</p>}
              {(org.phone || org.email) && (
                <p className="pt-1">
                  {org.phone && (
                    <>
                      Phone: <span className="text-[#F4A300] font-medium">{org.phone}</span>
                    </>
                  )}
                  {org.phone && org.email && ' | '}
                  {org.email && (
                    <>
                      Email: <span className="text-[#F4A300] font-medium">{org.email}</span>
                    </>
                  )}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Right Portal Login Form */}
        <div className="p-8 md:p-10 flex flex-col justify-center bg-white dark:bg-slate-800">
          <div className="mb-6">
            <span className="inline-block px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider rounded-full bg-[#0F4C81]/10 text-[#0F4C81] dark:bg-sky-900/40 dark:text-sky-300 mb-2">
              ERP Portal Access
            </span>
            <h3 className="text-2xl font-bold text-slate-900 dark:text-white">Sign In to ERP</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Enter your administrator or staff credentials to continue.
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
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@sarafacademy.org"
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
              disabled={submitting}
              className="w-full py-2.5 px-4 rounded-lg bg-[var(--erp-primary)] hover:bg-[var(--erp-primary-hover)] disabled:opacity-60 text-white font-semibold text-sm shadow-sm transition cursor-pointer"
            >
              {submitting ? 'Signing In...' : 'Sign In to Dashboard'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
