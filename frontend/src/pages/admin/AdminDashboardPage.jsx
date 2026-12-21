import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import {
  AlertTriangle,
  ArrowLeft,
  Database,
  HardDrive,
  LogOut,
  Package,
  ShieldCheck,
  ShoppingBag,
  Users,
  Wifi,
} from 'lucide-react';
import api, { getApiError } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import Logo from '../../components/common/Logo';
import ThemeToggle from '../../components/common/ThemeToggle';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const PIE_COLORS = ['#10B981', '#F59E0B', '#64748B'];

export default function AdminDashboardPage() {
  const { logout, user } = useAuth();
  const { isDark } = useTheme();
  const [tab, setTab] = useState('overview');
  const [dashboard, setDashboard] = useState(null);
  const [users, setUsers] = useState([]);
  const [helmets, setHelmets] = useState([]);
  const [orders, setOrders] = useState([]);
  const [accidents, setAccidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAll = async () => {
    try {
      const [dRes, uRes, hRes, oRes, aRes] = await Promise.all([
        api.get('/admin/dashboard'),
        api.get('/admin/users'),
        api.get('/admin/helmets'),
        api.get('/admin/orders'),
        api.get('/admin/accidents'),
      ]);
      setDashboard(dRes.data);
      setUsers(uRes.data.users || []);
      setHelmets(hRes.data.helmets || []);
      setOrders(oRes.data.orders || []);
      setAccidents(aRes.data.accidents || []);
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const updateOrderStatus = async (orderId, orderStatus) => {
    try {
      await api.put(`/admin/orders/${orderId}/status`, { orderStatus });
      loadAll();
    } catch (err) {
      setError(getApiError(err));
    }
  };

  const toggleProductAvailability = async (product) => {
    try {
      await api.put(`/admin/products/${product._id}`, {
        isAvailable: !product.isAvailable,
      });
      loadAll();
    } catch (err) {
      setError(getApiError(err));
    }
  };

  const stats = dashboard?.stats || {};
  const dbStatus = dashboard?.systemStatus?.database;

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'customers', label: 'Customers' },
    { id: 'helmets', label: 'Helmets' },
    { id: 'orders', label: 'Orders' },
    { id: 'accidents', label: 'Accidents' },
    { id: 'products', label: 'Products' },
  ];

  const gridStroke = isDark ? '#1E2530' : '#E2E8F0';
  const axisStroke = isDark ? '#64748B' : '#475569';
  const tooltipStyle = {
    backgroundColor: isDark ? '#0F131A' : '#FFFFFF',
    border: `1px solid ${isDark ? '#1E2530' : '#E2E8F0'}`,
    borderRadius: '8px',
    fontSize: '12px',
    color: isDark ? '#F8FAFC' : '#0F172A',
  };

  return (
    <div className="min-h-screen bg-obsidian text-slate-900 dark:text-slate-100">
      <header className="sticky top-0 z-30 border-b border-hairline bg-surface/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <Link to="/">
              <Logo compact />
            </Link>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-electric" />
              <span className="text-sm font-semibold text-slate-900 dark:text-white">Admin Console</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link to="/dashboard" className="btn-secondary !py-1.5 !px-3 text-xs">
              <ArrowLeft className="h-3.5 w-3.5" />
              Rider View
            </Link>
            <span className="hidden sm:inline text-xs text-slate-600 dark:text-slate-400">{user?.email}</span>
            <ThemeToggle />
            <button onClick={logout} className="btn-secondary !py-1.5 !px-3 text-xs">
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {loading ? (
          <LoadingSpinner label="Loading admin telemetry..." />
        ) : (
          <>
            {/* System DB Banner */}
            {/* <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-hairline bg-surface px-4 py-3 text-xs">
              <div className="flex items-center gap-2.5">
                <Database className="h-4 w-4 text-electric" />
                <span className="text-slate-300">
                  Storage Engine:{' '}
                  <strong className="text-white">
                    {dbStatus?.connected
                      ? `MongoDB Atlas (${dbStatus.databaseName})`
                      : 'Demo In-Memory Store (add MONGODB_URI in backend/.env for persistent Atlas)'}
                  </strong>
                </span>
              </div>
              <StatusBadge
                status={dbStatus?.connected ? 'online' : 'simulated'}
                label={dbStatus?.connected ? 'MongoDB Live' : 'Memory Demo'}
                dot
              />
            </div> */}

            {error && (
              <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs text-red-700 dark:text-red-300">
                {error}
              </div>
            )}

            {/* Tabs */}
            <div className="flex overflow-x-auto gap-2 border-b border-hairline pb-3">
              {tabs.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={`px-4 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                    tab === t.id
                      ? 'bg-electric text-white'
                      : 'bg-surface border border-hairline text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {tab === 'overview' && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
                  {[
                    { label: 'Customers', value: stats.totalCustomers, icon: Users },
                    { label: 'Helmets Sold', value: stats.totalHelmetsSold, icon: ShoppingBag },
                    { label: 'Activated', value: stats.totalActivatedHelmets, icon: HardDrive },
                    { label: 'Online', value: stats.onlineDevices, icon: Wifi },
                    { label: 'Offline', value: stats.offlineDevices, icon: Package },
                    { label: 'Accidents', value: stats.totalAccidentEvents, icon: AlertTriangle },
                  ].map(({ label, value, icon: Icon }) => (
                    <div key={label} className="card p-4 space-y-2">
                      <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
                        <span>{label}</span>
                        <Icon className="h-3.5 w-3.5 text-electric" />
                      </div>
                      <div className="text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
                        {value ?? 0}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="card p-5 space-y-4">
                    <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Order Pipeline</h2>
                    <div className="h-60">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={dashboard?.orderStatusCounts || []}>
                          <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                          <XAxis dataKey="status" stroke={axisStroke} fontSize={11} />
                          <YAxis allowDecimals={false} stroke={axisStroke} fontSize={11} />
                          <Tooltip contentStyle={tooltipStyle} />
                          <Bar dataKey="count" fill="#3B82F6" radius={[6, 6, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  <div className="card p-5 space-y-4">
                    <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Device Fleet Connectivity</h2>
                    <div className="h-60">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={dashboard?.deviceStatusCounts || []}
                            dataKey="value"
                            nameKey="name"
                            innerRadius={55}
                            outerRadius={85}
                            paddingAngle={3}
                          >
                            {(dashboard?.deviceStatusCounts || []).map((entry, idx) => (
                              <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip contentStyle={tooltipStyle} />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="flex justify-center gap-6 text-xs text-slate-600 dark:text-slate-400">
                      <span>Online: {stats.onlineDevices}</span>
                      <span>Warning: {stats.warningDevices}</span>
                      <span>Offline: {stats.offlineDevices}</span>
                    </div>
                  </div>
                </div>

                {/* Health alerts */}
                <div className="card p-5 space-y-3">
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Device Health Alerts</h2>
                  {dashboard?.healthAlerts?.length ? (
                    <div className="divide-y divide-hairline">
                      {dashboard.healthAlerts.map((a) => (
                        <div
                          key={a.serialNumber}
                          className="py-3 flex flex-wrap items-center justify-between gap-2 text-xs"
                        >
                          <div>
                            <span className="font-mono text-slate-900 dark:text-white">{a.serialNumber}</span>
                            <span className="text-slate-600 dark:text-slate-400 ml-2">{a.reason}</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="font-mono text-slate-600 dark:text-slate-400">Bat: {a.batteryLevel}%</span>
                            <StatusBadge status={a.deviceStatus} dot />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-600 dark:text-slate-400">All devices healthy.</p>
                  )}
                </div>
              </div>
            )}

            {tab === 'customers' && (
              <div className="card overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-hairline bg-elevated/80 dark:bg-elevated/60 text-slate-600 dark:text-slate-400 uppercase">
                      <tr>
                        <th className="px-4 py-3">Name</th>
                        <th className="px-4 py-3">Email</th>
                        <th className="px-4 py-3">Mobile</th>
                        <th className="px-4 py-3">Role</th>
                        <th className="px-4 py-3">Registered</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-hairline">
                      {users.map((u) => (
                        <tr key={u._id} className="hover:bg-elevated/50 dark:hover:bg-elevated/30 transition-colors">
                          <td className="px-4 py-3 text-slate-900 dark:text-white font-medium">{u.name}</td>
                          <td className="px-4 py-3 text-slate-700 dark:text-slate-300">{u.email}</td>
                          <td className="px-4 py-3 font-mono text-slate-500 dark:text-slate-400">{u.mobile}</td>
                          <td className="px-4 py-3">
                            <StatusBadge status={u.role === 'admin' ? 'confirmed' : 'safe'} label={u.role} />
                          </td>
                          <td className="px-4 py-3 text-slate-500 dark:text-slate-400">
                            {new Date(u.createdAt).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {tab === 'helmets' && (
              <div className="card overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-hairline bg-elevated/80 dark:bg-elevated/60 text-slate-600 dark:text-slate-400 uppercase">
                      <tr>
                        <th className="px-4 py-3">Serial Number</th>
                        <th className="px-4 py-3">Owner</th>
                        <th className="px-4 py-3">Activation</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3">Battery</th>
                        <th className="px-4 py-3">Firmware</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-hairline">
                      {helmets.map((h) => (
                        <tr key={h._id} className="hover:bg-elevated/50 dark:hover:bg-elevated/30 transition-colors">
                          <td className="px-4 py-3 font-mono text-slate-900 dark:text-white">{h.serialNumber}</td>
                          <td className="px-4 py-3 text-slate-700 dark:text-slate-300">
                            {typeof h.ownerId === 'object' ? h.ownerId.name : h.ownerId}
                          </td>
                          <td className="px-4 py-3">
                            <StatusBadge status={h.activationStatus} />
                          </td>
                          <td className="px-4 py-3">
                            <StatusBadge status={h.deviceStatus} dot />
                          </td>
                          <td className="px-4 py-3 font-mono text-slate-700 dark:text-slate-300">{h.batteryLevel}%</td>
                          <td className="px-4 py-3 font-mono text-slate-500 dark:text-slate-400">{h.firmwareVersion}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {tab === 'orders' && (
              <div className="card overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-hairline bg-elevated/80 dark:bg-elevated/60 text-slate-600 dark:text-slate-400 uppercase">
                      <tr>
                        <th className="px-4 py-3">Order ID</th>
                        <th className="px-4 py-3">Customer</th>
                        <th className="px-4 py-3">Serial</th>
                        <th className="px-4 py-3">Amount</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3">Update</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-hairline">
                      {orders.map((o) => (
                        <tr key={o._id} className="hover:bg-elevated/50 dark:hover:bg-elevated/30 transition-colors">
                          <td className="px-4 py-3 font-mono text-slate-900 dark:text-white">{o.orderId}</td>
                          <td className="px-4 py-3 text-slate-700 dark:text-slate-300">
                            {typeof o.userId === 'object' ? o.userId.name : o.shippingAddress?.fullName}
                          </td>
                          <td className="px-4 py-3 font-mono text-electric">{o.helmetSerialNumber}</td>
                          <td className="px-4 py-3 font-mono text-slate-900 dark:text-white">
                            ₹{Number(o.totalAmount).toLocaleString('en-IN')}
                          </td>
                          <td className="px-4 py-3">
                            <StatusBadge status={o.orderStatus} />
                          </td>
                          <td className="px-4 py-3">
                            <select
                              value={o.orderStatus}
                              onChange={(e) => updateOrderStatus(o._id, e.target.value)}
                              className="input-field !py-1 !px-2 !w-auto text-xs"
                            >
                              <option value="confirmed">confirmed</option>
                              <option value="processing">processing</option>
                              <option value="shipped">shipped</option>
                              <option value="delivered">delivered</option>
                              <option value="cancelled">cancelled</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {tab === 'accidents' && (
              <div className="card overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-hairline bg-elevated/80 dark:bg-elevated/60 text-slate-600 dark:text-slate-400 uppercase">
                      <tr>
                        <th className="px-4 py-3">Event ID</th>
                        <th className="px-4 py-3">Rider</th>
                        <th className="px-4 py-3">Serial</th>
                        <th className="px-4 py-3">Impact</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3">Notifications</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-hairline">
                      {accidents.map((a) => (
                        <tr key={a._id} className="hover:bg-elevated/50 dark:hover:bg-elevated/30 transition-colors">
                          <td className="px-4 py-3 font-mono text-slate-900 dark:text-white">{a.eventId}</td>
                          <td className="px-4 py-3 text-slate-700 dark:text-slate-300">{a.riderName}</td>
                          <td className="px-4 py-3 font-mono text-slate-500 dark:text-slate-400">{a.serialNumber}</td>
                          <td className="px-4 py-3 font-mono text-red-600 dark:text-red-400">{a.impactForceG} G</td>
                          <td className="px-4 py-3">
                            <StatusBadge status={a.eventStatus} dot />
                          </td>
                          <td className="px-4 py-3">
                            <StatusBadge status={a.notificationStatus} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {tab === 'products' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {(dashboard?.products || []).map((p) => (
                  <div key={p._id} className="card p-5 flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="text-base font-semibold text-slate-900 dark:text-white">{p.name}</div>
                      <div className="text-xs text-slate-600 dark:text-slate-400">
                        Price: ₹{Number(p.price).toLocaleString('en-IN')} · Stock: {p.stock}
                      </div>
                      <div className="pt-1">
                        <StatusBadge
                          status={p.isAvailable ? 'online' : 'offline'}
                          label={p.isAvailable ? 'Available' : 'Unavailable'}
                        />
                      </div>
                    </div>
                    <button
                      onClick={() => toggleProductAvailability(p)}
                      className="btn-secondary !py-1.5 !px-3 text-xs"
                    >
                      {p.isAvailable ? 'Pause Sales' : 'Enable Sales'}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
