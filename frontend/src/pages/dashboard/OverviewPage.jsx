import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  Battery,
  Clock,
  HardDrive,
  HeartPulse,
  MapPin,
  ShieldCheck,
  Wifi,
} from 'lucide-react';
import api, { getApiError } from '../../api/client';
import { useSocket } from '../../context/SocketContext';
import StatusBadge from '../../components/common/StatusBadge';
import DemoBanner from '../../components/common/DemoBanner';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import HelmetMap from '../../components/maps/HelmetMap';

export default function OverviewPage() {
  const { latestSensor, connected } = useSocket();
  const [helmet, setHelmet] = useState(null);
  const [reading, setReading] = useState(null);
  const [accidents, setAccidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [simBusy, setSimBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [{ data: helmetData }, { data: accData }] = await Promise.all([
          api.get('/helmets/my-helmets'),
          api.get('/accidents'),
        ]);
        if (!active) return;
        const primary = helmetData.helmets?.[0] || null;
        setHelmet(primary);
        setAccidents(accData.accidents || []);

        if (primary) {
          const { data: mon } = await api.get(`/monitoring/${primary._id}`);
          if (active) setReading(mon.latest);
        }
      } catch (err) {
        if (active) setError(getApiError(err));
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (latestSensor && helmet && latestSensor.helmetId === helmet._id) {
      setReading(latestSensor);
    }
  }, [latestSensor, helmet]);

  const handleSimulateAccident = async () => {
    if (!helmet) return;
    setSimBusy(true);
    setError('');
    try {
      await api.post('/accidents/simulate', {
        helmetId: helmet._id,
        impactForceG: 5.4,
        severity: 'critical',
      });
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setSimBusy(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading overview..." />;

  if (!helmet) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">Overview</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">Welcome to your Smart SI Helmet console.</p>
        </div>
        <div className="card p-10 text-center space-y-4">
          <HardDrive className="h-10 w-10 text-electric mx-auto" />
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white">No Helmet Registered Yet</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
            Order a Smart SI Helmet through our demo checkout or activate an existing serial number
            to begin live monitoring and emergency response management.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <Link to="/checkout" className="btn-primary">
              Order Smart Helmet
            </Link>
            <Link to="/activate" className="btn-secondary">
              Activate Serial Number
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const activeAccident = accidents.find((a) =>
    ['countdown', 'active', 'response_initiated'].includes(a.eventStatus)
  );
  const battery = reading?.batteryLevel ?? helmet.batteryLevel ?? 87;
  const lastSync = reading?.timestamp || helmet.lastHeartbeat;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">Overview</h1>
            {reading?.isDemoData !== false && <DemoBanner compact />}
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            {helmet.modelName} · <span className="font-mono text-slate-700 dark:text-slate-300">{helmet.serialNumber}</span>
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link to="/dashboard/monitoring" className="btn-secondary !py-2 text-xs">
            <Activity className="h-3.5 w-3.5" />
            Live Telemetry
          </Link>
          <button
            onClick={handleSimulateAccident}
            disabled={simBusy}
            className="btn-danger !py-2 text-xs"
          >
            <AlertTriangle className="h-3.5 w-3.5" />
            {simBusy ? 'Triggering...' : 'Simulate Accident (Demo)'}
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      {reading?.isDemoData !== false && (
        <DemoBanner message="Overview values reflect clearly-labeled DEMO DATA until physical ESP32 hardware pushes telemetry to /api/device/sensor-data." />
      )}

      {/* Top KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
            <span>Connection Status</span>
            <Wifi className="h-4 w-4 text-electric" />
          </div>
          <div className="flex items-center gap-2">
            <StatusBadge status={helmet.deviceStatus} dot />
            <span className="text-[11px] text-slate-500">
              {connected ? 'Socket Live' : 'Polling'}
            </span>
          </div>
          <div className="text-[11px] text-slate-500 font-mono truncate">
            {helmet.serialNumber}
          </div>
        </div>

        <div className="card p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
            <span>Battery Level</span>
            <Battery className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">{battery}%</div>
          <div className="h-1.5 w-full rounded-full bg-elevated dark:bg-obsidian overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                battery <= 20 ? 'bg-red-500' : 'bg-emerald-500'
              }`}
              style={{ width: `${battery}%` }}
            />
          </div>
        </div>

        <div className="card p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
            <span>Latest Pulse</span>
            <HeartPulse className="h-4 w-4 text-electric" />
          </div>
          <div className="text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
            {reading?.pulse ? `${reading.pulse} BPM` : '—'}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            MAX30102 · SpO2 {reading?.spo2 ?? '—'}%
          </div>
        </div>

        <div className="card p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
            <span>Accident Event Status</span>
            <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          {activeAccident ? (
            <StatusBadge status="active" label="Active Alert" dot />
          ) : (
            <StatusBadge status="safe" label="All Clear" dot />
          )}
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            {accidents.length} total recorded event{accidents.length === 1 ? '' : 's'}
          </div>
        </div>
      </div>

      {/* Middle status row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-electric" />
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Latest GPS Location</h2>
            </div>
            <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
              {reading?.latitude?.toFixed(5) ?? '18.52040'},{' '}
              {reading?.longitude?.toFixed(5) ?? '73.85670'}
            </span>
          </div>
          <HelmetMap
            latitude={reading?.latitude ?? 18.5204}
            longitude={reading?.longitude ?? 73.8567}
            label={`${helmet.serialNumber} (${reading?.isDemoData ? 'DEMO' : 'LIVE'})`}
            isEmergency={Boolean(activeAccident)}
            height="280px"
          />
        </div>

        <div className="card p-5 space-y-4">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Current Helmet Status</h2>
          <div className="divide-y divide-hairline text-sm">
            <div className="py-2.5 flex items-center justify-between">
              <span className="text-slate-600 dark:text-slate-400">Registration</span>
              <StatusBadge status={helmet.activationStatus} />
            </div>
            <div className="py-2.5 flex items-center justify-between">
              <span className="text-slate-600 dark:text-slate-400">Wear Sensor (FSR)</span>
              <StatusBadge
                status={reading?.helmetWorn ? 'safe' : 'warning'}
                label={reading?.helmetWorn ? 'Worn' : 'Not Worn'}
              />
            </div>
            <div className="py-2.5 flex items-center justify-between">
              <span className="text-slate-600 dark:text-slate-400">Alcohol (MQ-3)</span>
              <StatusBadge status={reading?.alcoholStatus || 'safe'} />
            </div>
            <div className="py-2.5 flex items-center justify-between">
              <span className="text-slate-600 dark:text-slate-400">Motion (MPU6050)</span>
              <StatusBadge status={reading?.motionStatus || 'normal'} />
            </div>
            <div className="py-2.5 flex items-center justify-between">
              <span className="text-slate-600 dark:text-slate-400">ESP-NOW Bike Link</span>
              <StatusBadge
                status={reading?.espNowLinked !== false ? 'healthy' : 'offline'}
                label={reading?.espNowLinked !== false ? 'Linked' : 'Unlinked'}
              />
            </div>
            <div className="pt-3 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5" />
                Last sync
              </span>
              <span className="text-slate-800 dark:text-slate-300 font-mono">
                {lastSync ? new Date(lastSync).toLocaleTimeString() : 'Never'}
              </span>
            </div>
          </div>
          <Link to="/dashboard/helmet" className="btn-secondary w-full !py-2 text-xs">
            Manage Helmet & QR
          </Link>
        </div>
      </div>
    </div>
  );
}
