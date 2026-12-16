import React, { useState } from 'react';
import { Check, Copy, Menu, Pencil, Plus } from 'lucide-react';
import {
  getFestiveBannerTag,
  type SeasonalThemeDefinition,
  type ThemeMode,
} from '../utils/themes';
import { TopBarHangingMotifs } from './SeasonalDecorations';

interface TopBarProps {
  fieldLabel: string;
  tripName: string;
  activeTheme: SeasonalThemeDefinition;
  activeMode: ThemeMode;
  now: Date;
  onRenameTrip: (newName: string) => void;
  onAddExpense: () => void;
  onCopySummary: () => void;
  copied: boolean;
  onOpenMobileMenu: () => void;
}

export function TopBar({
  fieldLabel,
  tripName,
  activeTheme,
  activeMode,
  now,
  onRenameTrip,
  onAddExpense,
  onCopySummary,
  copied,
  onOpenMobileMenu,
}: TopBarProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(tripName);
  const festiveTag = getFestiveBannerTag(activeTheme, now);

  const startEdit = () => {
    setDraft(tripName);
    setEditing(true);
  };

  const commitEdit = () => {
    const trimmed = draft.trim();
    if (trimmed) {
      onRenameTrip(trimmed);
    }
    setEditing(false);
  };

  return (
    <header className="sticky top-0 z-30 h-14 sm:h-[72px] bg-[var(--t-header)] backdrop-blur-sm border-b border-[var(--t-border)] px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-2.5 sm:gap-4">
      <TopBarHangingMotifs themeId={activeTheme.id} mode={activeMode} />

      <div className="relative z-10 flex items-center gap-2 sm:gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open ledgers and members menu"
          className="lg:hidden inline-flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 -ml-1 rounded-lg text-[var(--t-text-secondary)] hover:text-[var(--t-heading)] hover:bg-[var(--t-surface-hover)] transition-colors shrink-0"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 text-sm">
          <span className="hidden sm:inline text-[var(--t-text-muted)] font-medium whitespace-nowrap">
            {fieldLabel}
          </span>
          <span className="hidden sm:inline text-[var(--t-border-input)]" aria-hidden="true">
            /
          </span>

          {editing ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                commitEdit();
              }}
              className="flex items-center gap-2 min-w-0"
            >
              <label htmlFor="rename-trip-input" className="sr-only">
                Ledger name
              </label>
              <input
                id="rename-trip-input"
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onBlur={commitEdit}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') setEditing(false);
                }}
                autoFocus
                className="h-8 sm:h-9 px-2.5 font-display text-base sm:text-lg font-semibold text-[var(--t-heading)] bg-[var(--t-input)] border border-[var(--t-secondary)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--t-soft-border)] w-44 sm:w-72"
              />
            </form>
          ) : (
            <div className="flex items-center gap-1 sm:gap-1.5 min-w-0">
              <h1 className="font-display text-base sm:text-[22px] font-bold text-[var(--t-heading)] tracking-tight truncate">
                {tripName}
              </h1>
              <button
                type="button"
                onClick={startEdit}
                aria-label="Rename ledger"
                className="p-1 sm:p-1.5 rounded-md text-[var(--t-text-muted)] hover:text-[var(--t-heading)] hover:bg-[var(--t-surface-hover)] transition-colors shrink-0"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
              {festiveTag && (
                <span className="hidden md:inline-flex items-center h-5 px-2.5 rounded-full text-[10px] font-semibold tracking-wide bg-[var(--t-brand-bg)] text-[var(--t-brand-fg)] whitespace-nowrap shrink-0">
                  {festiveTag}
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="relative z-10 flex items-center gap-2 sm:gap-2.5 shrink-0">
        <button
          type="button"
          onClick={onCopySummary}
          className="hidden sm:inline-flex items-center gap-2 h-10 px-4 rounded-lg border border-[var(--t-border-input)] bg-[var(--t-surface)] text-sm font-medium text-[var(--t-text)] hover:bg-[var(--t-surface-hover)] hover:text-[var(--t-heading)] transition-colors whitespace-nowrap shrink-0"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 text-[var(--t-positive)]" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4 text-[var(--t-text-muted)]" />
              <span>Copy Summary</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onAddExpense}
          className="inline-flex items-center gap-1.5 sm:gap-2 h-8 sm:h-10 px-3 sm:px-4 rounded-lg bg-[var(--t-primary)] text-[var(--t-primary-fg)] text-xs sm:text-sm font-semibold hover:bg-[var(--t-primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--t-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--t-canvas)] transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          <span>Add Expense</span>
        </button>
      </div>
    </header>
  );
}
