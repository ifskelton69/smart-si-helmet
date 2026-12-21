import React, { useEffect, useState } from 'react';
import { AlertTriangle, ExternalLink, MapPin, Phone, X } from 'lucide-react';
import api, { getApiError } from '../../api/client';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import HelmetMap from '../../components/maps/HelmetMap';

export default function AccidentHistoryPage() {
  const [accidents, setAccidents] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [startDate, setStartDate] = useState('');
  const [selected, setSelected] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = () => {
    const params = new URLSearchParams();
    if (statusFilter) params.set('status', statusFilter);
    if (startDate) params.set('startDate', startDate);
    api
      .get(`/accidents?${params.toString()}`)
      .then(({ data }) => setAccidents(data.accidents || []))
      .catch((err) => setError(getApiError(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [statusFilter, startDate]);

  const openDetail = async (id) => {
    setDetailLoading(true);
    try {
      const { data } = await api.get(`/accidents/${id}`);
      setSelected(data);
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setDetailLoading(false);
    }
  };

  const handleAcknowledge = async (id, action) => {
    try {
      await api.put(`/accidents/${id}/acknowledge`, { action });
      load();
      openDetail(id);
    } catch (err) {
      setError(getApiError(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">Accident History</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Audit trail of detected impact events, GPS snapshots, and notification delivery logs.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-field !w-auto text-xs"
          >
            <option value="">All Statuses</option>
            <option value="countdown">Countdown</option>
            <option value="active">Active</option>
            <option value="response_initiated">Response Initiated</option>
            <option value="resolved">Resolved</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="input-field !w-auto text-xs"
          />
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      {loading ? (
        <LoadingSpinner label="Loading accident history..." />
      ) : accidents.length === 0 ? (
        <div className="card p-10 text-center space-y-2">
          <AlertTriangle className="h-8 w-8 text-slate-400 dark:text-slate-600 mx-auto" />
          <p className="text-sm text-slate-600 dark:text-slate-400">No accident events match the selected filters.</p>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-hairline bg-elevated/80 dark:bg-elevated/60 text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                <tr>
                  <th className="px-4 py-3 font-medium">Event ID</th>
                  <th className="px-4 py-3 font-medium">Helmet</th>
                  <th className="px-4 py-3 font-medium">Date & Time</th>
                  <th className="px-4 py-3 font-medium">Location</th>
                  <th className="px-4 py-3 font-medium">Severity</th>
                  <th className="px-4 py-3 font-medium">Notifications</th>
                  <th className="px-4 py-3 font-medium">Acknowledgement</th>
                  <th className="px-4 py-3 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {accidents.map((evt) => (
                  <tr key={evt._id} className="hover:bg-elevated/60 dark:hover:bg-elevated/40 transition-colors">
                    <td className="px-4 py-3.5 font-mono text-slate-900 dark:text-white whitespace-nowrap">
                      {evt.eventId}
                      {evt.isDemoData && (
                        <span className="ml-2 text-[9px] text-amber-700 dark:text-amber-300 uppercase">Demo</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-slate-700 dark:text-slate-300">{evt.serialNumber}</td>
                    <td className="px-4 py-3.5 text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {new Date(evt.eventTime).toLocaleString()}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {evt.latitude != null
                        ? `${evt.latitude.toFixed(4)}, ${evt.longitude.toFixed(4)}`
                        : 'Unavailable'}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={evt.severity} />
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={evt.notificationStatus} />
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={evt.acknowledgementStatus} />
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        onClick={() => openDetail(evt._id)}
                        className="text-electric hover:text-electric-dark dark:hover:text-electric-glow font-medium"
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {(selected || detailLoading) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 dark:bg-black/75 p-4">
          <div className="w-full max-w-2xl card p-6 max-h-[85vh] overflow-y-auto space-y-5">
            {detailLoading && !selected ? (
              <LoadingSpinner label="Loading event record..." />
            ) : (
              <>
                <div className="flex items-start justify-between border-b border-hairline pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-lg font-semibold text-slate-900 dark:text-white font-mono">
                        {selected.accident.eventId}
                      </h2>
                      <StatusBadge status={selected.accident.eventStatus} dot />
                      {selected.accident.isDemoData && (
                        <StatusBadge status="simulated" label="Demo Data" />
                      )}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                      {new Date(selected.accident.eventTime).toLocaleString()} · Helmet{' '}
                      <span className="font-mono text-slate-800 dark:text-slate-200">
                        {selected.accident.serialNumber}
                      </span>
                    </p>
                  </div>
                  <button
                    onClick={() => setSelected(null)}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <HelmetMap
                  latitude={selected.accident.latitude ?? 18.5204}
                  longitude={selected.accident.longitude ?? 73.8567}
                  label={selected.accident.eventId}
                  isEmergency={selected.accident.eventStatus !== 'resolved'}
                  height="220px"
                />

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="inline-flex items-center gap-1.5 font-mono text-slate-700 dark:text-slate-300">
                    <MapPin className="h-3.5 w-3.5 text-electric" />
                    {selected.accident.latitude}, {selected.accident.longitude}
                  </div>
                  {selected.gpsLink && (
                    <a
                      href={selected.gpsLink}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-electric hover:text-electric-dark dark:hover:text-electric-glow"
                    >
                      Open in OpenStreetMap <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>

                <div className="space-y-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    Notification Logs
                  </h3>
                  {selected.notificationLogs?.length ? (
                    <div className="rounded-xl border border-hairline bg-obsidian divide-y divide-hairline">
                      {selected.notificationLogs.map((l) => (
                        <div key={l._id} className="p-3 text-xs flex items-start justify-between gap-3">
                          <div>
                            <div className="text-slate-900 dark:text-white font-medium">
                              {l.recipientName}{' '}
                              <span className="text-slate-500 uppercase text-[10px]">
                                ({l.notificationType})
                              </span>
                            </div>
                            <p className="text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                              {l.messagePreview}
                            </p>
                          </div>
                          <StatusBadge status={l.deliveryStatus} />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-600 dark:text-slate-400">No notification attempts recorded.</p>
                  )}
                </div>

                <div className="flex flex-wrap justify-end gap-2 pt-2 border-t border-hairline">
                  {selected.emergencyContacts?.[0] && (
                    <a
                      href={`tel:${selected.emergencyContacts[0].mobile}`}
                      className="btn-secondary !py-2 text-xs"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      Call Primary Contact
                    </a>
                  )}
                  <button
                    onClick={() => handleAcknowledge(selected.accident._id, 'resolve')}
                    className="btn-primary !py-2 text-xs"
                  >
                    Mark Resolved
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
