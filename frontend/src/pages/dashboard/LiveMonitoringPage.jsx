import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import {
  Battery,
  Gauge,
  Hand,
  HeartPulse,
  MapPin,
  Radio,
  Wind,
  AlertTriangle,
} from 'lucide-react';
import api, { getApiError } from '../../api/client';
import { useSocket } from '../../context/SocketContext';
import { useTheme } from '../../context/ThemeContext';
import DemoBanner from '../../components/common/DemoBanner';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import HelmetMap from '../../components/maps/HelmetMap';

export default function LiveMonitoringPage() {
  const { latestSensor, connected } = useSocket();
  const { isDark } = useTheme();
  const [helmet, setHelmet] = useState(null);
  const [mode, setMode] = useState('demo');
  const [latest, setLatest] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/helmets/my-helmets')
      .then(({ data }) => {
        const primary = data.helmets?.[0] || null;
        setHelmet(primary);
        if (primary?.settings?.dataMode) {
          setMode(primary.settings.dataMode);
        }
      })
      .catch((err) => setError(getApiError(err)))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!helmet) return;
    setError('');
    api
      .get(`/monitoring/${helmet._id}?mode=${mode}`)
      .then(({ data }) => {
        setLatest(data.latest);
        setHistory(data.history || []);
      })
      .catch((err) => setError(getApiError(err)));
  }, [helmet?._id, mode]);

  // Append incoming Socket.IO telemetry matching the selected mode
  useEffect(() => {
    if (!latestSensor || !helmet) return;
    if (latestSensor.helmetId !== helmet._id) return;
    const isDemoMatch = mode === 'demo' ? latestSensor.isDemoData === true : latestSensor.isDemoData === false;
    if (!isDemoMatch) return;

    setLatest(latestSensor);
    setHistory((prev) => [...prev.slice(-23), latestSensor]);
  }, [latestSensor, helmet, mode]);

  if (loading) return <LoadingSpinner label="Initializing telemetry console..." />;

  if (!helmet) {
    return (
      <div className="card p-10 text-center space-y-4">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white">No Active Helmet Found</h2>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Purchase and activate a Smart SI Helmet to view real-time sensor graphs.
        </p>
        <Link to="/checkout" className="btn-primary">
          Order Smart Helmet
        </Link>
      </div>
    );
  }

  const chartData = history.map((h) => ({
    time: new Date(h.timestamp).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }),
    pulse: h.pulse,
    alcohol: h.alcoholReading,
    gForce: h.acceleration?.magnitudeG ?? 1.0,
  }));

  const battery = latest?.batteryLevel ?? helmet.batteryLevel ?? 87;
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
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">Live IoT Monitoring</h1>
            {mode === 'demo' ? (
              <DemoBanner compact />
            ) : (
              <StatusBadge status="online" label="LIVE ESP32" dot />
            )}
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            {helmet.serialNumber} · Socket.IO:{' '}
            <span className={connected ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-400'}>
              {connected ? 'Connected' : 'Disconnected'}
            </span>
            {latest?.timestamp && (
              <>
                {' '}
                · Updated{' '}
                <span className="font-mono text-slate-800 dark:text-slate-300">
                  {new Date(latest.timestamp).toLocaleTimeString()}
                </span>
              </>
            )}
          </p>
        </div>

        {/* Strict separation toggle between DEMO DATA and real ESP32 hardware telemetry */}
        <div className="inline-flex rounded-lg border border-hairline bg-surface p-1">
          <button
            onClick={() => setMode('demo')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              mode === 'demo'
                ? 'bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/30'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            DEMO DATA
          </button>
          <button
            onClick={() => setMode('live')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              mode === 'live'
                ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            LIVE ESP32
          </button>
        </div>
      </div>

      {mode === 'demo' ? (
        <DemoBanner message="All sensor readings below (FSR, MQ-3, MPU6050, MAX30102, Neo-6M GPS, Battery) are simulated DEMO DATA streamed every 5 seconds via Socket.IO. They are kept completely separate from real ESP32 hardware readings." />
      ) : !latest ? (
        <div className="card p-6 flex items-start gap-3 border-electric/30 bg-electric/[0.04]">
          <Radio className="h-5 w-5 text-electric shrink-0 mt-0.5" />
          <div className="text-sm text-slate-700 dark:text-slate-300 space-y-1">
            <div className="font-semibold text-slate-900 dark:text-white">Awaiting Physical ESP32 Hardware Data</div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              No authentic ESP32 sensor packets have been received yet for{' '}
              <span className="font-mono text-slate-900 dark:text-slate-200">{helmet.serialNumber}</span>. Send JSON
              telemetry via <code className="text-electric">POST /api/device/sensor-data</code> with
              your <code className="text-electric">x-device-token</code> header, or switch back to
              DEMO DATA to preview live graphs.
            </p>
          </div>
        </div>
      ) : null}

      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      {/* Sensor Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <div className="card p-4 space-y-2">
          <div className="flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-400">
            <span>FSR / Touch</span>
            <Hand className="h-3.5 w-3.5 text-electric" />
          </div>
          <div className="text-base font-semibold text-slate-900 dark:text-white">
            {latest ? (latest.helmetWorn ? 'Worn' : 'Not Worn') : '—'}
          </div>
          <div className="text-[11px] font-mono text-slate-500">
            Pressure: {latest?.fsrPressure ?? '—'}
          </div>
        </div>

        <div className="card p-4 space-y-2">
          <div className="flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-400">
            <span>MQ-3 Alcohol</span>
            <Wind className="h-3.5 w-3.5 text-electric" />
          </div>
          <div className="flex items-center justify-between gap-1">
            <span className="text-base font-semibold text-slate-900 dark:text-white font-mono tabular-nums">
              {latest?.alcoholReading ?? '—'}
            </span>
            {latest && <StatusBadge status={latest.alcoholStatus} />}
          </div>
          <div className="text-[11px] text-slate-500">
            Limit: {helmet.settings?.alcoholThreshold ?? 400}
          </div>
        </div>

        <div className="card p-4 space-y-2">
          <div className="flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-400">
            <span>MPU6050 IMU</span>
            <Gauge className="h-3.5 w-3.5 text-electric" />
          </div>
          <div className="flex items-center justify-between gap-1">
            <span className="text-base font-semibold text-slate-900 dark:text-white font-mono tabular-nums">
              {latest?.acceleration?.magnitudeG ?? '—'} G
            </span>
            {latest && <StatusBadge status={latest.motionStatus} />}
          </div>
          <div className="text-[11px] text-slate-500">
            Threshold: {helmet.settings?.impactThresholdG ?? 3.5} G
          </div>
        </div>

        <div className="card p-4 space-y-2">
          <div className="flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-400">
            <span>MAX30102 Pulse</span>
            <HeartPulse className="h-3.5 w-3.5 text-electric" />
          </div>
          <div className="text-base font-semibold text-slate-900 dark:text-white font-mono tabular-nums">
            {latest?.pulse ? `${latest.pulse} BPM` : '—'}
          </div>
          <div className="text-[11px] text-slate-500">SpO2: {latest?.spo2 ?? '—'}%</div>
        </div>

        <div className="card p-4 space-y-2">
          <div className="flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-400">
            <span>Neo-6M GPS</span>
            <MapPin className="h-3.5 w-3.5 text-electric" />
          </div>
          <div className="text-xs font-mono text-slate-900 dark:text-white leading-snug">
            {latest?.latitude != null ? latest.latitude.toFixed(5) : '—'}
            <br />
            {latest?.longitude != null ? latest.longitude.toFixed(5) : '—'}
          </div>
        </div>

        <div className="card p-4 space-y-2">
          <div className="flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-400">
            <span>Battery</span>
            <Battery className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-base font-semibold text-slate-900 dark:text-white tabular-nums">{battery}%</span>
            {battery <= 20 && <AlertTriangle className="h-4 w-4 text-red-500 dark:text-red-400" />}
          </div>
          <div className="text-[11px] text-slate-500">
            {latest?.isCharging ? 'Charging' : `${latest?.batteryVoltage?.toFixed(2) ?? '4.12'}V`}
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Heart Rate Trend (MAX30102)</h2>
              <p className="text-xs text-slate-600 dark:text-slate-400">Beats per minute (BPM)</p>
            </div>
            {mode === 'demo' && <DemoBanner compact />}
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="pulseGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                <XAxis dataKey="time" stroke={axisStroke} fontSize={10} />
                <YAxis domain={[50, 130]} stroke={axisStroke} fontSize={10} />
                <Tooltip contentStyle={tooltipStyle} />
                <Area
                  type="monotone"
                  dataKey="pulse"
                  stroke="#3B82F6"
                  strokeWidth={2}
                  fill="url(#pulseGrad)"
                  name="Pulse (BPM)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Impact G-Force (MPU6050)</h2>
              <p className="text-xs text-slate-600 dark:text-slate-400">Acceleration magnitude vs safety baseline</p>
            </div>
            {mode === 'demo' && <DemoBanner compact />}
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                <XAxis dataKey="time" stroke={axisStroke} fontSize={10} />
                <YAxis domain={[0, 5]} stroke={axisStroke} fontSize={10} />
                <Tooltip contentStyle={tooltipStyle} />
                <Line
                  type="monotone"
                  dataKey="gForce"
                  stroke="#10B981"
                  strokeWidth={2}
                  dot={false}
                  name="Force (G)"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Motion Axes + Map */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card p-5 space-y-4">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">MPU6050 Raw Vector Readings</h2>
          <div className="space-y-3 text-xs">
            <div className="rounded-lg bg-obsidian border border-hairline p-3.5 space-y-2">
              <div className="text-slate-500 dark:text-slate-400 uppercase tracking-wider text-[10px]">
                Acceleration (m/s²)
              </div>
              <div className="grid grid-cols-3 gap-2 font-mono text-slate-900 dark:text-white">
                <div>X: {latest?.acceleration?.x ?? '0.00'}</div>
                <div>Y: {latest?.acceleration?.y ?? '0.00'}</div>
                <div>Z: {latest?.acceleration?.z ?? '9.81'}</div>
              </div>
            </div>
            <div className="rounded-lg bg-obsidian border border-hairline p-3.5 space-y-2">
              <div className="text-slate-500 dark:text-slate-400 uppercase tracking-wider text-[10px]">
                Gyroscope (°/s)
              </div>
              <div className="grid grid-cols-3 gap-2 font-mono text-slate-900 dark:text-white">
                <div>X: {latest?.gyroscope?.x ?? '0.00'}</div>
                <div>Y: {latest?.gyroscope?.y ?? '0.00'}</div>
                <div>Z: {latest?.gyroscope?.z ?? '0.00'}</div>
              </div>
            </div>
            <div className="rounded-lg bg-obsidian border border-hairline p-3.5 flex items-center justify-between">
              <span className="text-slate-600 dark:text-slate-400">ESP-NOW Bike Unit</span>
              <StatusBadge
                status={latest?.espNowLinked !== false ? 'healthy' : 'offline'}
                label={latest?.espNowLinked !== false ? 'Connected' : 'No Signal'}
              />
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Neo-6M GPS Live Map</h2>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              {mode === 'demo' ? 'Demo Coordinates (Pune)' : 'Hardware GNSS Fix'}
            </span>
          </div>
          <HelmetMap
            latitude={latest?.latitude ?? 18.5204}
            longitude={latest?.longitude ?? 73.8567}
            label={`${helmet.serialNumber} (${mode.toUpperCase()})`}
            height="250px"
          />
        </div>
      </div>
    </div>
  );
}
