import React, { useEffect, useState } from 'react';
import { Battery, Clock, Cpu, HeartPulse, Radio, Zap } from 'lucide-react';
import api, { getApiError } from '../../api/client';
import StatusBadge from '../../components/common/StatusBadge';
import DemoBanner from '../../components/common/DemoBanner';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const MODULE_LABELS = [
  { key: 'esp32', label: 'ESP32 Core Controller', desc: 'Wi-Fi, processing & task scheduler' },
  { key: 'fsr', label: 'FSR / Touch Sensor', desc: 'Helmet wear verification pad' },
  { key: 'mq3', label: 'MQ-3 Alcohol Sensor', desc: 'Analog gas sensing channel' },
  { key: 'mpu6050', label: 'MPU6050 6-Axis IMU', desc: 'I2C accelerometer & gyroscope' },
  { key: 'max30102', label: 'MAX30102 Optical Sensor', desc: 'Heart rate & SpO2 biometric link' },
  { key: 'gps', label: 'Neo-6M GPS Receiver', desc: 'UART GNSS positioning module' },
  { key: 'gsm', label: 'SIM800L GSM Module', desc: 'Cellular SMS & voice fallback' },
  { key: 'espNow', label: 'ESP-NOW Bike Link', desc: 'Peer-to-peer motorcycle RF unit' },
];

function formatUptime(sec = 0) {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return `${h}h ${m}m ${s}s`;
}

export default function DeviceHealthPage() {
  const [helmet, setHelmet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/helmets/my-helmets')
      .then(({ data }) => setHelmet(data.helmets?.[0] || null))
      .catch((err) => setError(getApiError(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner label="Checking device health..." />;

  if (!helmet) {
    return (
      <div className="card p-10 text-center text-sm text-slate-600 dark:text-slate-400">
        No helmet found for health diagnostics.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">Device Health</h1>
            {helmet.isDemoDevice && <DemoBanner compact />}
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Subsystem diagnostics and heartbeat monitoring for{' '}
            <span className="font-mono text-slate-800 dark:text-slate-200">{helmet.serialNumber}</span>
          </p>
        </div>
        <StatusBadge status={helmet.deviceStatus} dot />
      </div>

      {helmet.isDemoDevice && (
        <DemoBanner message="Heartbeat and module status metrics are simulated for demo purposes. Physical ESP32 hardware reports health via POST /api/device/heartbeat." />
      )}

      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
            <span>Battery Level</span>
            <Battery className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
            {helmet.batteryLevel}%
          </div>
          <div className="text-xs text-slate-500 font-mono">
            {helmet.batteryVoltage?.toFixed(2) ?? '4.12'} V ·{' '}
            {helmet.isCharging ? 'Charging' : 'On Battery'}
          </div>
        </div>

        <div className="card p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
            <span>ESP32 Connectivity</span>
            <Radio className="h-4 w-4 text-electric" />
          </div>
          <StatusBadge status={helmet.deviceStatus} dot />
          <div className="text-xs text-slate-500">Auto-offline after 90s silence</div>
        </div>

        <div className="card p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
            <span>Last Heartbeat</span>
            <Clock className="h-4 w-4 text-electric" />
          </div>
          <div className="text-sm font-mono text-slate-900 dark:text-white">
            {helmet.lastHeartbeat
              ? new Date(helmet.lastHeartbeat).toLocaleTimeString()
              : 'No heartbeat'}
          </div>
          <div className="text-xs text-slate-500">
            {helmet.lastHeartbeat
              ? new Date(helmet.lastHeartbeat).toLocaleDateString()
              : 'Awaiting device'}
          </div>
        </div>

        <div className="card p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
            <span>Firmware & Uptime</span>
            <Zap className="h-4 w-4 text-electric" />
          </div>
          <div className="text-sm font-mono text-slate-900 dark:text-white">{helmet.firmwareVersion}</div>
          <div className="text-xs text-slate-500 font-mono">
            Up {formatUptime(helmet.uptimeSeconds)}
          </div>
        </div>
      </div>

      <div className="card p-6 space-y-4">
        <div className="flex items-center gap-2 border-b border-hairline pb-3">
          <HeartPulse className="h-4 w-4 text-electric" />
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Sensor & Module Connectivity</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {MODULE_LABELS.map((mod) => {
            const st = helmet.moduleHealth?.[mod.key] || 'offline';
            return (
              <div
                key={mod.key}
                className="rounded-xl border border-hairline bg-obsidian p-4 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <Cpu className="h-4 w-4 text-slate-500 dark:text-slate-400" />
                  <StatusBadge status={st} dot />
                </div>
                <div className="text-xs font-semibold text-slate-900 dark:text-white">{mod.label}</div>
                <div className="text-[11px] text-slate-500">{mod.desc}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
