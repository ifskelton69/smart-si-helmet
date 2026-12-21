import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AlertCircle, CheckCircle2, QrCode, ShieldCheck } from 'lucide-react';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import api, { getApiError } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function ActivateHelmetPage() {
  const { user, isAuthenticated } = useAuth();
  const [params] = useSearchParams();

  const [form, setForm] = useState({
    serialNumber: params.get('serial') || '',
    email: '',
    mobile: '',
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [activatedHelmet, setActivatedHelmet] = useState(null);

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        email: prev.email || user.email || '',
        mobile: prev.mobile || user.mobile || '',
      }));
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setActivatedHelmet(null);
    setBusy(true);
    try {
      const { data } = await api.post('/helmets/activate', form);
      setActivatedHelmet(data.helmet);
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-obsidian">
      <Navbar />
      <main className="flex-1 mx-auto max-w-xl w-full px-4 sm:px-6 py-14">
        <div className="text-center mb-8">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-electric/10 border border-electric/25 mb-4">
            <QrCode className="h-6 w-6 text-electric" />
          </div>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">Activate Your Helmet</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
            Verify ownership using the serial number from your order confirmation or QR card.
          </p>
        </div>

        {!isAuthenticated ? (
          <div className="card p-6 text-center space-y-4">
            <ShieldCheck className="h-8 w-8 text-electric mx-auto" />
            <p className="text-sm text-slate-700 dark:text-slate-300">
              Sign in to your customer account before activating a helmet. This ensures no one else
              can register your serial number.
            </p>
            <div className="flex justify-center gap-3">
              <Link
                to="/login"
                state={{
                  from: form.serialNumber
                    ? `/activate?serial=${encodeURIComponent(form.serialNumber)}`
                    : '/activate',
                }}
                className="btn-primary"
              >
                Sign In
              </Link>
              <Link to="/register" className="btn-secondary">
                Create Account
              </Link>
            </div>
          </div>
        ) : activatedHelmet ? (
          <div className="card p-6 text-center space-y-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/15 border border-emerald-500/30">
              <CheckCircle2 className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
            </div>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Helmet Activated</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Device <span className="font-mono text-slate-900 dark:text-white">{activatedHelmet.serialNumber}</span> is
              now exclusively bound to <span className="text-slate-900 dark:text-white">{user.email}</span>.
            </p>
            <div className="flex justify-center gap-3 pt-2">
              <Link to="/dashboard/helmet" className="btn-primary">
                View My Helmet
              </Link>
              <Link to="/dashboard/monitoring" className="btn-secondary">
                Live Monitoring
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="card p-6 space-y-4">
            {error && (
              <div className="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-700 dark:text-red-300">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="label-text">Helmet Serial Number</label>
              <input
                value={form.serialNumber}
                onChange={(e) =>
                  setForm((p) => ({ ...p, serialNumber: e.target.value.toUpperCase() }))
                }
                placeholder="SIH-2026-000001"
                required
                className="input-field font-mono uppercase"
              />
            </div>

            <div>
              <label className="label-text">Registered Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                required
                className="input-field"
              />
            </div>

            <div>
              <label className="label-text">Registered Mobile Number</label>
              <input
                value={form.mobile}
                onChange={(e) => setForm((p) => ({ ...p, mobile: e.target.value }))}
                required
                className="input-field"
              />
            </div>

            <button type="submit" disabled={busy} className="btn-primary w-full !py-3 mt-2">
              {busy ? 'Validating Serial Number...' : 'Verify & Activate Helmet'}
            </button>
            <p className="text-[11px] text-slate-500 text-center">
              Each helmet serial number can be activated only once by the purchasing account.
            </p>
          </form>
        )}
      </main>
      <Footer />
    </div>
  );
}
