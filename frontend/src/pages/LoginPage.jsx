import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight } from 'lucide-react';
import Logo from '../components/common/Logo';
import ThemeToggle from '../components/common/ThemeToggle';
import { useAuth } from '../context/AuthContext';
import { getApiError } from '../api/client';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const loggedUser = await login(email, password);
      if (loggedUser.role === 'admin' && from === '/dashboard') {
        navigate('/admin', { replace: true });
      } else {
        navigate(from, { replace: true });
      }
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setBusy(false);
    }
  };

  const fillDemo = (demoEmail, demoPass) => {
    setEmail(demoEmail);
    setPassword(demoPass);
  };

  return (
    <div className="relative min-h-screen flex flex-col justify-center bg-obsidian px-4 py-12">
      <div className="absolute top-4 right-4 sm:top-6 sm:right-6">
        <ThemeToggle />
      </div>
      <div className="mx-auto w-full max-w-md space-y-6">
        <div className="text-center space-y-3">
          <Link to="/" className="inline-block">
            <Logo />
          </Link>
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-white pt-2">Sign in to your account</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Access your helmet telemetry, emergency contacts, and orders.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="card p-6 space-y-4">
          {error && (
            <div className="flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-700 dark:text-red-300">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {error}
            </div>
          )}

          <div>
            <label className="label-text">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="you@example.com"
              className="input-field"
            />
          </div>

          <div>
            <label className="label-text">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="••••••••"
              className="input-field"
            />
          </div>

          <button type="submit" disabled={busy} className="btn-primary w-full !py-2.5">
            {busy ? 'Signing in...' : 'Sign In'}
            <ArrowRight className="h-4 w-4" />
          </button>

          <p className="text-center text-xs text-slate-600 dark:text-slate-400 pt-1">
            New to Smart SI Helmet?{' '}
            <Link to="/register" className="text-electric hover:text-electric-dark dark:hover:text-electric-glow font-medium">
              Create an account
            </Link>
          </p>
        </form>

        {/* Demo quick-fill helper */}
        {/* <div className="card p-4 space-y-2.5">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Demo Credentials
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => fillDemo('aditya@smartsihelmet.com', 'Rider@12345')}
              className="rounded-lg border border-hairline bg-obsidian px-3 py-2 text-left hover:border-slate-300 dark:hover:border-slate-600 transition-colors"
            >
              <div className="text-xs font-medium text-slate-900 dark:text-white">Demo Rider</div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">aditya@smartsihelmet.com</div>
            </button>
            <button
              type="button"
              onClick={() => fillDemo('admin@smartsihelmet.com', 'Admin@12345')}
              className="rounded-lg border border-hairline bg-obsidian px-3 py-2 text-left hover:border-slate-300 dark:hover:border-slate-600 transition-colors"
            >
              <div className="text-xs font-medium text-slate-900 dark:text-white">Demo Admin</div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">admin@smartsihelmet.com</div>
            </button>
          </div>
        </div> */}
      </div>
    </div>
  );
}
