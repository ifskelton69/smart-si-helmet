import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  HardDrive,
  Activity,
  Users,
  AlertTriangle,
  HeartPulse,
  ShoppingBag,
  Settings,
  LogOut,
  Menu,
  X,
  ShieldCheck,
  Wifi,
  WifiOff,
} from 'lucide-react';
import Logo from '../common/Logo';
import ThemeToggle from '../common/ThemeToggle';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/dashboard/helmet', label: 'My Helmet', icon: HardDrive },
  { to: '/dashboard/monitoring', label: 'Live Monitoring', icon: Activity },
  { to: '/dashboard/contacts', label: 'Emergency Contacts', icon: Users },
  { to: '/dashboard/accidents', label: 'Accident History', icon: AlertTriangle },
  { to: '/dashboard/health', label: 'Device Health', icon: HeartPulse },
  { to: '/dashboard/orders', label: 'My Orders', icon: ShoppingBag },
  { to: '/dashboard/settings', label: 'Settings', icon: Settings },
];

export default function DashboardLayout() {
  const { user, isAdmin, logout } = useAuth();
  const { connected } = useSocket();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm transition-colors ${
      isActive
        ? 'bg-electric/15 text-blue-700 dark:text-white font-medium border border-electric/25'
        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-elevated border border-transparent'
    }`;

  return (
    <div className="min-h-screen flex bg-obsidian text-slate-900 dark:text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col border-r border-hairline bg-surface shrink-0">
        <div className="flex h-16 items-center px-5 border-b border-hairline">
          <Link to="/">
            <Logo />
          </Link>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={linkClass}>
              <Icon className="h-4 w-4 shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}

          {isAdmin && (
            <div className="pt-4 mt-4 border-t border-hairline">
              <div className="px-3.5 pb-1.5 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
                Administration
              </div>
              <NavLink to="/admin" className={linkClass}>
                <ShieldCheck className="h-4 w-4 shrink-0 text-electric" />
                <span>Admin Console</span>
              </NavLink>
            </div>
          )}
        </nav>

        <div className="border-t border-hairline p-4 space-y-3">
          {/* <div className="flex items-center justify-between text-xs px-1">
            <span className="text-slate-400">Realtime Link</span>
            <span
              className={`inline-flex items-center gap-1.5 font-medium ${
                connected ? 'text-emerald-400' : 'text-slate-500'
              }`}
            >
              {connected ? <Wifi className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />}
              {connected ? 'Live' : 'Offline'}
            </span>
          </div> */}
          <div className="flex items-center gap-2.5 px-1">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-elevated border border-hairline text-xs font-semibold text-slate-900 dark:text-white">
              {(user?.name || 'R')[0].toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-medium text-slate-900 dark:text-white truncate">{user?.name}</div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{user?.email}</div>
            </div>
          </div>
          <button onClick={handleLogout} className="btn-secondary w-full !py-2 text-xs">
            <LogOut className="h-3.5 w-3.5" />
            Logout
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/70" onClick={() => setSidebarOpen(false)} />
          <aside className="relative z-10 flex w-64 flex-col bg-surface border-r border-hairline">
            <div className="flex h-16 items-center justify-between px-4 border-b border-hairline">
              <Link to="/" onClick={() => setSidebarOpen(false)}>
                <Logo />
              </Link>
              <button
                onClick={() => setSidebarOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
              {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  onClick={() => setSidebarOpen(false)}
                  className={linkClass}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{label}</span>
                </NavLink>
              ))}
              {isAdmin && (
                <NavLink
                  to="/admin"
                  onClick={() => setSidebarOpen(false)}
                  className={linkClass}
                >
                  <ShieldCheck className="h-4 w-4 shrink-0 text-electric" />
                  <span>Admin Console</span>
                </NavLink>
              )}
            </nav>
            <div className="border-t border-hairline p-4">
              <button onClick={handleLogout} className="btn-secondary w-full !py-2 text-xs">
                <LogOut className="h-3.5 w-3.5" />
                Logout
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-hairline bg-obsidian/85 backdrop-blur-md px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-elevated"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Rider Safety Console</span>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/activate" className="btn-secondary !py-1.5 !px-3 text-xs hidden sm:inline-flex">
              Activate Helmet
            </Link>
            <Link to="/checkout" className="btn-primary !py-1.5 !px-3 text-xs">
              Order Helmet
            </Link>
            <ThemeToggle />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
