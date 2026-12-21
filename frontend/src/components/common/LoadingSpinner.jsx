import React from 'react';

export default function LoadingSpinner({ label = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-slate-600 dark:text-slate-400 gap-3">
      <div className="h-7 w-7 animate-spin rounded-full border-2 border-hairline border-t-electric" />
      <span className="text-xs tracking-wide">{label}</span>
    </div>
  );
}
