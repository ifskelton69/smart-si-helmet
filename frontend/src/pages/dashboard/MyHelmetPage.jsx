import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Cpu, Download, QrCode, Save } from 'lucide-react';
import api, { getApiError } from '../../api/client';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function MyHelmetPage() {
  const [helmets, setHelmets] = useState([]);
  const [selected, setSelected] = useState(null);
  const [qrData, setQrData] = useState(null);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/helmets/my-helmets')
      .then(({ data }) => {
        const list = data.helmets || [];
        setHelmets(list);
        if (list.length) {
          setSelected(list[0]);
          setSettings(list[0].settings);
        }
      })
      .catch((err) => setError(getApiError(err)))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selected) return;
    setQrData(null);
    api
      .get(`/helmets/${selected._id}/qr`)
      .then(({ data }) => setQrData(data))
      .catch(() => {});
  }, [selected?._id]);

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    setMessage('');
    setError('');
    try {
      const { data } = await api.put(`/helmets/${selected._id}/settings`, { settings });
      setSelected(data.helmet);
      setSettings(data.helmet.settings);
      setHelmets((prev) => prev.map((h) => (h._id === data.helmet._id ? data.helmet : h)));
      setMessage('Device settings updated successfully.');
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading helmet details..." />;

  if (!selected) {
    return (
      <div className="card p-10 text-center space-y-4">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white">No Helmet Linked</h2>
        <p className="text-sm text-slate-600 dark:text-slate-400">Purchase or activate a helmet to manage its profile.</p>
        <div className="flex justify-center gap-3">
          <Link to="/checkout" className="btn-primary">
            Order Helmet
          </Link>
          <Link to="/activate" className="btn-secondary">
            Activate Serial
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">My Helmet</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Hardware identity, activation QR code, and configurable thresholds.
          </p>
        </div>
        {helmets.length > 1 && (
          <select
            value={selected._id}
            onChange={(e) => {
              const found = helmets.find((h) => h._id === e.target.value);
              if (found) {
                setSelected(found);
                setSettings(found.settings);
              }
            }}
            className="input-field !w-auto font-mono"
          >
            {helmets.map((h) => (
              <option key={h._id} value={h._id}>
                {h.serialNumber}
              </option>
            ))}
          </select>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Product & Device Identity */}
        <div className="lg:col-span-2 card p-6 space-y-5">
          <div className="flex flex-col sm:flex-row gap-5 items-start sm:items-center border-b border-hairline pb-5">
            <img
              src="/images/helmet-detail.jpg"
              alt={selected.modelName}
              className="h-24 w-32 rounded-xl object-cover border border-hairline"
            />
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white">{selected.modelName}</h2>
                <StatusBadge status={selected.activationStatus} />
                <StatusBadge status={selected.deviceStatus} dot />
              </div>
              <p className="text-sm font-mono text-electric">{selected.serialNumber}</p>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Order Reference: <span className="font-mono text-slate-800 dark:text-slate-300">{selected.orderId}</span>
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
            <div>
              <div className="text-[11px] uppercase tracking-wider text-slate-500">Firmware</div>
              <div className="font-mono text-slate-900 dark:text-white mt-1 flex items-center gap-1.5">
                <Cpu className="h-3.5 w-3.5 text-electric" />
                {selected.firmwareVersion}
              </div>
            </div>
            <div>
              <div className="text-[11px] uppercase tracking-wider text-slate-500">Battery</div>
              <div className="text-slate-900 dark:text-white font-semibold tabular-nums mt-1">
                {selected.batteryLevel}% ({selected.batteryVoltage?.toFixed(2) || '4.12'}V)
              </div>
            </div>
            <div>
              <div className="text-[11px] uppercase tracking-wider text-slate-500">Activated</div>
              <div className="text-slate-700 dark:text-slate-200 mt-1 text-xs">
                {selected.activatedAt
                  ? new Date(selected.activatedAt).toLocaleDateString()
                  : 'Pending'}
              </div>
            </div>
            <div>
              <div className="text-[11px] uppercase tracking-wider text-slate-500">Data Mode</div>
              <div className="mt-1">
                <StatusBadge
                  status={selected.settings?.dataMode === 'live' ? 'online' : 'simulated'}
                  label={selected.settings?.dataMode === 'live' ? 'Live ESP32' : 'Demo Mode'}
                />
              </div>
            </div>
          </div>

          {selected.activationStatus === 'pending' && (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 dark:bg-amber-500/[0.06] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs text-amber-800 dark:text-amber-200">
                This helmet is pending customer activation. Verify your serial number to enable full monitoring.
              </p>
              <Link
                to={`/activate?serial=${encodeURIComponent(selected.serialNumber)}`}
                className="btn-primary !py-2 !px-4 text-xs shrink-0"
              >
                Activate Now
              </Link>
            </div>
          )}
        </div>

        {/* Safe Activation QR Card */}
        <div className="card p-6 flex flex-col items-center text-center space-y-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            <QrCode className="h-4 w-4 text-electric" />
            Secure Activation QR
          </div>
          {qrData?.qrDataUrl ? (
            <div className="rounded-xl bg-white p-3 border border-hairline">
              <img
                src={qrData.qrDataUrl}
                alt={`QR for ${selected.serialNumber}`}
                className="h-40 w-40"
              />
            </div>
          ) : (
            <div className="h-44 w-44 rounded-xl bg-obsidian border border-hairline flex items-center justify-center text-xs text-slate-500">
              Generating QR...
            </div>
          )}
          <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
            Encodes only the activation URL and serial identifier. Zero private customer details are stored in the QR code.
          </p>
          {qrData?.qrDataUrl && (
            <a
              href={qrData.qrDataUrl}
              download={`${selected.serialNumber}-qr.png`}
              className="btn-secondary w-full !py-2 text-xs"
            >
              <Download className="h-3.5 w-3.5" />
              Download QR Code
            </a>
          )}
        </div>
      </div>

      {/* Permitted Device Settings */}
      {settings && (
        <form onSubmit={handleSaveSettings} className="card p-6 space-y-5">
          <div className="border-b border-hairline pb-3">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">Device Safety Settings</h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              Customize detection thresholds, countdown timers, and alert routing preferences.
            </p>
          </div>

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

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="label-text">Alcohol Threshold (MQ-3)</label>
              <input
                type="number"
                min={150}
                max={2000}
                value={settings.alcoholThreshold}
                onChange={(e) =>
                  setSettings((p) => ({ ...p, alcoholThreshold: Number(e.target.value) }))
                }
                className="input-field font-mono"
              />
            </div>
            <div>
              <label className="label-text">Impact Threshold (G)</label>
              <input
                type="number"
                step={0.1}
                min={2}
                max={10}
                value={settings.impactThresholdG}
                onChange={(e) =>
                  setSettings((p) => ({ ...p, impactThresholdG: Number(e.target.value) }))
                }
                className="input-field font-mono"
              />
            </div>
            <div>
              <label className="label-text">Cancel Countdown (sec)</label>
              <input
                type="number"
                min={10}
                max={60}
                value={settings.cancellationCountdownSec}
                onChange={(e) =>
                  setSettings((p) => ({ ...p, cancellationCountdownSec: Number(e.target.value) }))
                }
                className="input-field font-mono"
              />
            </div>
            <div>
              <label className="label-text">Telemetry Mode</label>
              <select
                value={settings.dataMode}
                onChange={(e) => setSettings((p) => ({ ...p, dataMode: e.target.value }))}
                className="input-field"
              >
                <option value="demo">DEMO DATA (Simulated)</option>
                <option value="live">LIVE ESP32 Hardware</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
            {[
              { key: 'autoSmsEnabled', label: 'SMS Alerts to Contacts' },
              { key: 'voiceCallEnabled', label: 'Automated Voice Call' },
              { key: 'espNowIgnitionLock', label: 'ESP-NOW Ignition Lock' },
              { key: 'thingspeakSyncEnabled', label: 'ThingSpeak Cloud Sync' },
            ].map((toggle) => (
              <label
                key={toggle.key}
                className="flex items-center justify-between gap-2 rounded-lg border border-hairline bg-obsidian px-3.5 py-2.5 cursor-pointer"
              >
                <span className="text-xs text-slate-700 dark:text-slate-200">{toggle.label}</span>
                <input
                  type="checkbox"
                  checked={Boolean(settings[toggle.key])}
                  onChange={(e) =>
                    setSettings((p) => ({ ...p, [toggle.key]: e.target.checked }))
                  }
                  className="rounded border-hairline bg-surface text-electric focus:ring-electric"
                />
              </label>
            ))}
          </div>

          <div className="flex justify-end">
            <button type="submit" disabled={saving} className="btn-primary text-xs">
              <Save className="h-3.5 w-3.5" />
              {saving ? 'Saving...' : 'Save Device Settings'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
