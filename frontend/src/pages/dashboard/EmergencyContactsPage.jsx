import React, { useEffect, useState } from 'react';
import { Edit2, Phone, Plus, Star, Trash2, Users, X } from 'lucide-react';
import api, { getApiError } from '../../api/client';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const EMPTY_FORM = {
  name: '',
  relationship: '',
  mobile: '',
  email: '',
  priority: 1,
  isPrimary: false,
};

export default function EmergencyContactsPage() {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const load = () => {
    api
      .get('/emergency-contacts')
      .then(({ data }) => setContacts(data.contacts || []))
      .catch((err) => setError(getApiError(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (editingId) {
        await api.put(`/emergency-contacts/${editingId}`, form);
      } else {
        await api.post('/emergency-contacts', form);
      }
      setForm(EMPTY_FORM);
      setEditingId(null);
      load();
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setBusy(false);
    }
  };

  const startEdit = (c) => {
    setEditingId(c._id);
    setForm({
      name: c.name,
      relationship: c.relationship,
      mobile: c.mobile,
      email: c.email || '',
      priority: c.priority,
      isPrimary: Boolean(c.isPrimary),
    });
  };

  const handleDelete = async (id) => {
    setError('');
    try {
      await api.delete(`/emergency-contacts/${id}`);
      load();
    } catch (err) {
      setError(getApiError(err));
    }
  };

  const makePrimary = async (c) => {
    try {
      await api.put(`/emergency-contacts/${c._id}`, { isPrimary: true, priority: 1 });
      load();
    } catch (err) {
      setError(getApiError(err));
    }
  };

  if (loading) return <LoadingSpinner label="Loading emergency contacts..." />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">Emergency Contacts</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Family and trusted contacts notified immediately during an accident alert workflow.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form onSubmit={handleSubmit} className="card p-6 h-fit space-y-4">
          <div className="flex items-center justify-between border-b border-hairline pb-3">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              {editingId ? 'Edit Contact' : 'Add Emergency Contact'}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setForm(EMPTY_FORM);
                }}
                className="text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div>
            <label className="label-text">Contact Name</label>
            <input
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              required
              placeholder="Rajesh Birajdar"
              className="input-field"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-text">Relationship</label>
              <input
                value={form.relationship}
                onChange={(e) => setForm((p) => ({ ...p, relationship: e.target.value }))}
                required
                placeholder="Father"
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">Priority</label>
              <input
                type="number"
                min={1}
                max={10}
                value={form.priority}
                onChange={(e) => setForm((p) => ({ ...p, priority: Number(e.target.value) }))}
                required
                className="input-field font-mono"
              />
            </div>
          </div>

          <div>
            <label className="label-text">Mobile Number</label>
            <input
              value={form.mobile}
              onChange={(e) => setForm((p) => ({ ...p, mobile: e.target.value }))}
              required
              placeholder="+919811112222"
              className="input-field font-mono"
            />
          </div>

          <div>
            <label className="label-text">Email (Optional)</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
              placeholder="family@example.com"
              className="input-field"
            />
          </div>

          <label className="flex items-center gap-2 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={form.isPrimary}
              onChange={(e) => setForm((p) => ({ ...p, isPrimary: e.target.checked }))}
              className="rounded border-hairline bg-obsidian text-electric focus:ring-electric"
            />
            <span className="text-xs text-slate-700 dark:text-slate-300">Primary contact (receives voice call)</span>
          </label>

          <button type="submit" disabled={busy} className="btn-primary w-full text-xs">
            <Plus className="h-3.5 w-3.5" />
            {busy ? 'Saving...' : editingId ? 'Update Contact' : 'Add Contact'}
          </button>
        </form>

        <div className="lg:col-span-2 space-y-3">
          {contacts.length === 0 ? (
            <div className="card p-10 text-center space-y-2">
              <Users className="h-8 w-8 text-slate-400 dark:text-slate-600 mx-auto" />
              <p className="text-sm text-slate-600 dark:text-slate-400">No emergency contacts registered yet.</p>
            </div>
          ) : (
            contacts.map((c) => (
              <div
                key={c._id}
                className="card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-slate-900 dark:text-white">{c.name}</span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">· {c.relationship}</span>
                    <span className="rounded bg-elevated border border-hairline px-2 py-0.5 text-[10px] font-mono text-slate-700 dark:text-slate-300">
                      P{c.priority}
                    </span>
                    {c.isPrimary && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-electric/15 border border-electric/30 px-2 py-0.5 text-[10px] font-medium text-blue-700 dark:text-electric-glow">
                        <Star className="h-2.5 w-2.5" />
                        Primary
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 dark:text-slate-400">
                    <a
                      href={`tel:${c.mobile}`}
                      className="inline-flex items-center gap-1.5 font-mono text-emerald-700 dark:text-emerald-400 hover:underline"
                    >
                      <Phone className="h-3 w-3" />
                      {c.mobile}
                    </a>
                    {c.email && <span>{c.email}</span>}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {!c.isPrimary && (
                    <button
                      onClick={() => makePrimary(c)}
                      className="btn-secondary !py-1.5 !px-3 text-xs"
                    >
                      Set Primary
                    </button>
                  )}
                  <button
                    onClick={() => startEdit(c)}
                    className="p-2 rounded-lg border border-hairline text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white hover:bg-elevated"
                    aria-label="Edit contact"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(c._id)}
                    className="p-2 rounded-lg border border-hairline text-red-600 dark:text-red-400 hover:bg-red-500/10"
                    aria-label="Delete contact"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
