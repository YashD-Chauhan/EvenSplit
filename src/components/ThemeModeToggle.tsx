import React from 'react';
import { Moon, Sun } from 'lucide-react';
import type { ThemeMode } from '../utils/themes';

interface ThemeModeToggleProps {
  mode: ThemeMode;
  onChangeMode: (mode: ThemeMode) => void;
  compact?: boolean;
}

export function ThemeModeToggle({
  mode,
  onChangeMode,
  compact = false,
}: ThemeModeToggleProps) {
  return (
    <div
      role="group"
      aria-label="Appearance mode"
      className={`inline-grid grid-cols-2 p-0.5 rounded-lg bg-[var(--t-surface-alt)] border border-[var(--t-border-input)] ${
        compact ? '' : 'w-full'
      }`}
    >
      <button
        type="button"
        aria-pressed={mode === 'light'}
        onClick={() => onChangeMode('light')}
        className={`inline-flex items-center justify-center gap-1.5 rounded-md font-semibold transition-colors whitespace-nowrap ${
          compact ? 'h-7 px-2.5 text-xs' : 'h-8 px-3 text-xs'
        } ${
          mode === 'light'
            ? 'bg-[var(--t-primary)] text-[var(--t-primary-fg)] shadow-xs'
            : 'text-[var(--t-text-secondary)] hover:text-[var(--t-heading)]'
        }`}
      >
        <Sun className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Light</span>
      </button>
      <button
        type="button"
        aria-pressed={mode === 'dark'}
        onClick={() => onChangeMode('dark')}
        className={`inline-flex items-center justify-center gap-1.5 rounded-md font-semibold transition-colors whitespace-nowrap ${
          compact ? 'h-7 px-2.5 text-xs' : 'h-8 px-3 text-xs'
        } ${
          mode === 'dark'
            ? 'bg-[var(--t-primary)] text-[var(--t-primary-fg)] shadow-xs'
            : 'text-[var(--t-text-secondary)] hover:text-[var(--t-heading)]'
        }`}
      >
        <Moon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Dark</span>
      </button>
    </div>
  );
}
