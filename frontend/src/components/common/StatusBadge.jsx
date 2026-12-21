import React from 'react';

const VARIANTS = {
  online: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/25',
  healthy: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/25',
  safe: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/25',
  activated: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/25',
  delivered: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/25',
  resolved: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/25',
  acknowledged: 'bg-electric/10 text-blue-700 dark:text-electric-glow border-electric/25',
  confirmed: 'bg-electric/10 text-blue-700 dark:text-electric-glow border-electric/25',
  demo_confirmed: 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30',
  simulated: 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30',
  warning: 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30',
  pending: 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30',
  processing: 'bg-electric/10 text-blue-700 dark:text-electric-glow border-electric/25',
  shipped: 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border-indigo-500/25',
  offline: 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/25',
  cancelled: 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/25',
  false_alarm: 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/25',
  active: 'bg-red-500/15 text-red-700 dark:text-red-400 border-red-500/35',
  critical: 'bg-red-500/15 text-red-700 dark:text-red-400 border-red-500/35',
  countdown: 'bg-red-500/15 text-red-700 dark:text-red-400 border-red-500/35',
  response_initiated: 'bg-red-500/15 text-red-700 dark:text-red-400 border-red-500/35',
  abnormal: 'bg-red-500/15 text-red-700 dark:text-red-400 border-red-500/35',
  unacknowledged: 'bg-red-500/15 text-red-700 dark:text-red-400 border-red-500/35',
  failed: 'bg-red-500/15 text-red-700 dark:text-red-400 border-red-500/35',
  moderate: 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30',
  low: 'bg-slate-500/10 text-slate-700 dark:text-slate-300 border-slate-500/25',
  partial: 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30',
};

const DOTS = {
  online: 'bg-emerald-400',
  healthy: 'bg-emerald-400',
  safe: 'bg-emerald-400',
  warning: 'bg-amber-400',
  simulated: 'bg-amber-400',
  active: 'bg-red-400 animate-pulse',
  critical: 'bg-red-400 animate-pulse',
  countdown: 'bg-red-400 animate-pulse',
  offline: 'bg-slate-500',
};

export default function StatusBadge({ status, label, dot = false, className = '' }) {
  const key = String(status || '').toLowerCase();
  const classes = VARIANTS[key] || 'bg-slate-500/10 text-slate-700 dark:text-slate-300 border-slate-500/25';
  const text = label || String(status || 'unknown').replace(/_/g, ' ');

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium capitalize tracking-wide whitespace-nowrap ${classes} ${className}`}
    >
      {dot && <span className={`h-1.5 w-1.5 rounded-full ${DOTS[key] || 'bg-slate-400'}`} />}
      {text}
    </span>
  );
}
