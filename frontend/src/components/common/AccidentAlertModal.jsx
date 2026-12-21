import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Phone,
  MapPin,
  CheckCircle2,
  XCircle,
  Send,
  ShieldAlert,
  ExternalLink,
} from 'lucide-react';
import api, { getApiError } from '../../api/client';
import { useSocket } from '../../context/SocketContext';
import StatusBadge from './StatusBadge';

export default function AccidentAlertModal() {
  const { activeAccident, setActiveAccident } = useSocket();
  const [remaining, setRemaining] = useState(0);
  const [contacts, setContacts] = useState([]);
  const [logs, setLogs] = useState([]);
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    if (!activeAccident) {
      setContacts([]);
      setLogs([]);
      setStatusMsg('');
      return;
    }

    let cancelled = false;
    api
      .get(`/accidents/${activeAccident._id}`)
      .then(({ data }) => {
        if (cancelled) return;
        setContacts(data.emergencyContacts || []);
        setLogs(data.notificationLogs || []);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [activeAccident?._id, activeAccident?.notificationStatus]);

  useEffect(() => {
    if (!activeAccident || activeAccident.eventStatus !== 'countdown' || !activeAccident.countdownExpiresAt) {
      setRemaining(0);
      return;
    }

    const tick = () => {
      const diff = Math.max(
        0,
        Math.ceil((new Date(activeAccident.countdownExpiresAt).getTime() - Date.now()) / 1000)
      );
      setRemaining(diff);
    };

    tick();
    const id = setInterval(tick, 500);
    return () => clearInterval(id);
  }, [activeAccident]);

  if (!activeAccident) return null;

  const isCountdown = activeAccident.eventStatus === 'countdown';
  const gpsUrl =
    typeof activeAccident.latitude === 'number' && typeof activeAccident.longitude === 'number'
      ? `https://www.openstreetmap.org/?mlat=${activeAccident.latitude}&mlon=${activeAccident.longitude}#map=16/${activeAccident.latitude}/${activeAccident.longitude}`
      : null;

  const handleDispatch = async () => {
    setBusy(true);
    setStatusMsg('');
    try {
      const { data } = await api.post(`/accidents/${activeAccident._id}/dispatch`);
      setActiveAccident(data.accident);
      setLogs(data.notificationLogs || []);
      setStatusMsg(data.message);
    } catch (err) {
      setStatusMsg(getApiError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleAction = async (action) => {
    setBusy(true);
    setStatusMsg('');
    try {
      const { data } = await api.put(`/accidents/${activeAccident._id}/acknowledge`, { action });
      if (action === 'cancel' || action === 'resolve') {
        setActiveAccident(null);
      } else {
        setActiveAccident(data.accident);
        setStatusMsg(data.message);
      }
    } catch (err) {
      setStatusMsg(getApiError(err));
    } finally {
      setBusy(false);
    }
  };

  const primaryContact = contacts.find((c) => c.isPrimary) || contacts[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 dark:bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-2xl rounded-2xl border border-red-500/40 dark:border-red-500/50 bg-white dark:bg-[#120A0C] shadow-2xl overflow-hidden">
        {/* Emergency header */}
        <div className="flex items-center justify-between gap-3 bg-red-500/10 dark:bg-red-600/20 border-b border-red-500/25 dark:border-red-500/30 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-500/15 dark:bg-red-500/25 border border-red-500/35 dark:border-red-500/40">
              <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold tracking-wider text-red-700 dark:text-red-300 uppercase">
                  ACCIDENT DETECTED
                </h2>
                {activeAccident.isDemoData && (
                  <span className="rounded bg-amber-500/15 dark:bg-amber-500/20 border border-amber-500/35 dark:border-amber-500/40 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700 dark:text-amber-300">
                    DEMO DRILL
                  </span>
                )}
              </div>
              <p className="text-xs text-red-700/80 dark:text-red-200/80 font-mono">
                {activeAccident.eventId} · {activeAccident.serialNumber}
              </p>
            </div>
          </div>
          <StatusBadge status={activeAccident.eventStatus} dot />
        </div>

        <div className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          {/* Countdown banner */}
          {isCountdown && (
            <div className="rounded-xl border border-red-500/35 dark:border-red-500/40 bg-red-500/[0.07] dark:bg-red-500/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">False-Alarm Cancellation Window</p>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                  Cancel immediately if you are safe. Otherwise dispatch simulated/configured alerts.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-3xl font-bold font-mono tabular-nums text-red-600 dark:text-red-400">
                  {remaining}s
                </span>
                <button
                  onClick={handleDispatch}
                  disabled={busy}
                  className="btn-danger !py-2 !px-3.5 text-xs"
                >
                  <Send className="h-3.5 w-3.5" />
                  Send Alerts Now
                </button>
              </div>
            </div>
          )}

          {/* Event telemetry summary */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl border border-hairline bg-elevated dark:bg-surface p-3">
              <div className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">Rider</div>
              <div className="text-sm font-semibold text-slate-900 dark:text-white mt-1 truncate">
                {activeAccident.riderName}
              </div>
            </div>
            <div className="rounded-xl border border-hairline bg-elevated dark:bg-surface p-3">
              <div className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">Impact</div>
              <div className="text-sm font-semibold text-red-600 dark:text-red-400 font-mono mt-1">
                {activeAccident.impactForceG} G
              </div>
            </div>
            <div className="rounded-xl border border-hairline bg-elevated dark:bg-surface p-3">
              <div className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">Notifications</div>
              <div className="mt-1">
                <StatusBadge status={activeAccident.notificationStatus} />
              </div>
            </div>
            <div className="rounded-xl border border-hairline bg-elevated dark:bg-surface p-3">
              <div className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">Time</div>
              <div className="text-xs font-medium text-slate-800 dark:text-slate-200 mt-1">
                {new Date(activeAccident.eventTime).toLocaleTimeString()}
              </div>
            </div>
          </div>

          {/* Coordinates & contacts */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-xl border border-hairline bg-elevated dark:bg-surface p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                <MapPin className="h-3.5 w-3.5 text-electric" />
                GPS Coordinates
              </div>
              <p className="text-sm font-mono text-slate-900 dark:text-slate-100">
                {activeAccident.latitude ?? '—'}, {activeAccident.longitude ?? '—'}
              </p>
              {gpsUrl && (
                <a
                  href={gpsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs text-electric hover:text-electric-dark dark:hover:text-electric-glow"
                >
                  Open GPS location on map
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>

            <div className="rounded-xl border border-hairline bg-elevated dark:bg-surface p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                <Phone className="h-3.5 w-3.5 text-electric" />
                Primary Emergency Contact
              </div>
              {primaryContact ? (
                <>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    {primaryContact.name}{' '}
                    <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                      ({primaryContact.relationship})
                    </span>
                  </p>
                  <a
                    href={`tel:${primaryContact.mobile}`}
                    className="inline-flex items-center gap-1.5 text-xs text-emerald-700 dark:text-emerald-400 hover:underline font-mono"
                  >
                    Call {primaryContact.mobile}
                  </a>
                </>
              ) : (
                <p className="text-xs text-slate-600 dark:text-slate-400">No emergency contacts registered.</p>
              )}
            </div>
          </div>

          {/* Notification delivery logs */}
          {logs.length > 0 && (
            <div className="rounded-xl border border-hairline bg-elevated dark:bg-surface p-4">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Notification Dispatch Log
              </div>
              <div className="space-y-2 max-h-36 overflow-y-auto">
                {logs.map((log) => (
                  <div
                    key={log._id}
                    className="flex items-center justify-between gap-2 text-xs border-b border-hairline/60 pb-1.5 last:border-0 last:pb-0"
                  >
                    <div className="truncate">
                      <span className="font-medium text-slate-800 dark:text-slate-200">{log.recipientName}</span>
                      <span className="text-slate-500 ml-1.5 uppercase">{log.notificationType}</span>
                    </div>
                    <StatusBadge
                      status={log.deliveryStatus}
                      label={log.isSimulated ? `${log.deliveryStatus} (demo)` : log.deliveryStatus}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {statusMsg && (
            <p className="text-xs text-amber-800 dark:text-amber-200 bg-amber-500/10 border border-amber-500/25 rounded-lg px-3 py-2">
              {statusMsg}
            </p>
          )}

          {/* Safety notice */}
          <div className="flex items-start gap-2 text-[11px] text-slate-600 dark:text-slate-400 bg-obsidian border border-hairline rounded-lg p-3">
            <ShieldAlert className="h-4 w-4 text-slate-500 dark:text-slate-400 shrink-0 mt-0.5" />
            <span>
              Public emergency/ambulance dispatch is disabled by default. Use click-to-call to dial
              your family contact directly. Simulated notifications never send real SMS or calls.
            </span>
          </div>

          {/* Action buttons */}
          <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
            {primaryContact && (
              <a href={`tel:${primaryContact.mobile}`} className="btn-secondary text-xs !py-2">
                <Phone className="h-3.5 w-3.5" />
                Call Contact
              </a>
            )}
            <button
              onClick={() => handleAction('cancel')}
              disabled={busy}
              className="btn-secondary text-xs !py-2"
            >
              <XCircle className="h-3.5 w-3.5" />
              False Alarm / Cancel
            </button>
            <button
              onClick={() => handleAction('acknowledge')}
              disabled={busy}
              className="btn-primary text-xs !py-2"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Acknowledge Alert
            </button>
            <button
              onClick={() => handleAction('initiate_response')}
              disabled={busy}
              className="btn-danger text-xs !py-2"
            >
              <AlertTriangle className="h-3.5 w-3.5" />
              Mark Response Initiated
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
