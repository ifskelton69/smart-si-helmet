import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

export default function ThemeToggle({ className = '' }) {
  const { isDark, toggleTheme } = useTheme();
  const label = isDark ? 'Switch to light mode' : 'Switch to dark mode';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      title={label}
      aria-label={label}
      className={`group relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-hairline bg-surface/80 text-slate-700 dark:text-slate-300 shadow-sm shadow-slate-900/5 dark:shadow-none hover:border-electric/50 hover:bg-elevated hover:text-electric dark:hover:text-amber-300 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-electric transition-all duration-200 ${className}`}
    >
      {isDark ? (
        <Sun className="h-4 w-4 transition-transform duration-300 group-hover:rotate-45" />
      ) : (
        <Moon className="h-4 w-4 transition-transform duration-300 group-hover:-rotate-12" />
      )}
    </button>
  );
}
