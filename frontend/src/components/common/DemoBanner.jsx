import React from 'react';
import { FlaskConical } from 'lucide-react';

export default function DemoBanner({ message, compact = false }) {
  if (compact) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md border border-amber-500/35 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-300">
        <FlaskConical className="h-3 w-3" />
        DEMO DATA
      </span>
    );
  }

  return (
    <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 dark:bg-amber-500/[0.06] px-4 py-2.5 text-xs text-amber-900/90 dark:text-amber-200/90">
      <FlaskConical className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
      <p className="leading-relaxed">
        <span className="font-semibold text-amber-800 dark:text-amber-300 mr-1.5">DEMO DATA:</span>
        {message ||
          'Simulated telemetry is active because physical ESP32 hardware is not connected. Values shown are demonstration readings and kept separate from real device data.'}
      </p>
    </div>
  );
}
