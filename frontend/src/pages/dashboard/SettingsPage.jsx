import React, { useEffect, useState } from 'react';
import { CheckCircle2, Save, ShieldAlert } from 'lucide-react';
import api, { getApiError } from '../../api/client';
import { useAuth } from '../../context/AuthContext';

export default function SettingsPage() {
  const { user, refreshUser } = useAuth();
  const [form, setForm] = useState({
    name: '',
    mobile: '',
    line1: '',
    city: '',
    state: '',
    pinCode: '',
  });
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        mobile: user.mobile || '',
        line1: user.address?.line1 || '',
        city: user.address?.city || '',
        state: user.address?.state || '',
        pinCode: user.address?.pinCode || '',
      });
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMessage('');
    setError('');
    try {
      await api.put('/auth/profile', {
        name: form.name,
        mobile: form.mobile,
        address: {
          line1: form.line1,
          city: form.city,
          state: form.state,
          pinCode: form.pinCode,
        },
      });
      await refreshUser();
      setMessage('Profile settings saved.');
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">Settings</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">Manage your account profile and safety preferences.</p>
      </div>

      <form onSubmit={handleSubmit} className="card p-6 space-y-5">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white border-b border-hairline pb-3">
          Rider Profile
        </h2>

        {message && (
          <div className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            {message}
          </div>
        )}
        {error && (
          <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-700 dark:text-red-300">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="label-text">Full Name</label>
            <input
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              required
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Email (Read-only)</label>
            <input value={user?.email || ''} disabled className="input-field opacity-60" />
          </div>
        </div>

        <div>
          <label className="label-text">Mobile Number</label>
          <input
            value={form.mobile}
            onChange={(e) => setForm((p) => ({ ...p, mobile: e.target.value }))}
            required
            className="input-field font-mono"
          />
        </div>

        <div>
          <label className="label-text">Address Line</label>
          <input
            value={form.line1}
            onChange={(e) => setForm((p) => ({ ...p, line1: e.target.value }))}
            className="input-field"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="label-text">City</label>
            <input
              value={form.city}
              onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">State</label>
            <input
              value={form.state}
              onChange={(e) => setForm((p) => ({ ...p, state: e.target.value }))}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">PIN Code</label>
            <input
              value={form.pinCode}
              onChange={(e) => setForm((p) => ({ ...p, pinCode: e.target.value }))}
              className="input-field font-mono"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={busy} className="btn-primary text-xs">
            <Save className="h-3.5 w-3.5" />
            {busy ? 'Saving...' : 'Save Profile'}
          </button>
        </div>
      </form>

      {/* <div className="card p-5 flex items-start gap-3">
        <ShieldAlert className="h-5 w-5 text-electric shrink-0 mt-0.5" />
        <div className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed space-y-1">
          <div className="text-sm font-medium text-slate-900 dark:text-white">Emergency Dispatch Policy</div>
          <p>
            Automated calls to public emergency services / ambulances are disabled by default
            (<code className="text-slate-800 dark:text-slate-300">ALLOW_EMERGENCY_SERVICES_DISPATCH=false</code>).
            Configure Twilio keys in <code className="text-slate-800 dark:text-slate-300">backend/.env</code> to send
            real SMS and family voice alerts when <code className="text-slate-800 dark:text-slate-300">DEMO_MODE=false</code>.
          </p>
        </div>
      </div> */}
    </div>
  );
}
