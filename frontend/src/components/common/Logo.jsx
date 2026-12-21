
import React from 'react';

export default function Logo({ compact = false }) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <img
        src="/logo.png"
        alt="SMART SI HELMET"
        className="h-14 w-14 object-contain"
      />

      {!compact && (
        <div className="leading-none">
          <div className="text-sm font-semibold tracking-wider text-slate-900 dark:text-white">
            SMART SI HELMET
          </div>

          <div className="text-[10px] tracking-[0.18em] text-slate-500 dark:text-slate-400 uppercase mt-0.5">
            Protect. Detect. Respond.
          </div>
        </div>
      )}
    </div>
  );
}
