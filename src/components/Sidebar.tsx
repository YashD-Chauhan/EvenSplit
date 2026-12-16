import React, { useState } from 'react';
import { Plus, QrCode, Trash2, UserPlus, X } from 'lucide-react';
import type { CurrencyCode, Friend, Trip } from '../types/trip';
import { CURRENCIES } from '../utils/ledger';
import { hasPaymentQr } from '../utils/payment';
import type { SeasonalThemeDefinition, ThemeMode } from '../utils/themes';
import { SeasonalBrandIcon } from './SeasonalDecorations';
import { ThemeModeToggle } from './ThemeModeToggle';

interface SidebarProps {
  trips: Trip[];
  activeTrip: Trip;
  activeTheme: SeasonalThemeDefinition;
  activeMode: ThemeMode;
  onChangeThemeMode: (mode: ThemeMode) => void;
  onBackToStart: () => void;
  onSelectTrip: (tripId: string) => void;
  onOpenNewTrip: () => void;
  onDeleteTrip: (tripId: string) => void;
  onAddFriend: (name: string) => string | null;
  onRemoveFriend: (friendId: string) => string | null;
  onOpenFriendQr: (friend: Friend) => void;
  onChangeCurrency: (currency: CurrencyCode) => void;
  selectedFriendId: string | null;
  onSelectFriendFilter: (friendId: string | null) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function Sidebar({
  trips,
  activeTrip,
  activeTheme,
  activeMode,
  onChangeThemeMode,
  onBackToStart,
  onSelectTrip,
  onOpenNewTrip,
  onDeleteTrip,
  onAddFriend,
  onRemoveFriend,
  onOpenFriendQr,
  onChangeCurrency,
  selectedFriendId,
  onSelectFriendFilter,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const [newFriendName, setNewFriendName] = useState('');
  const [friendError, setFriendError] = useState<string | null>(null);

  const handleAddFriendSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const error = onAddFriend(newFriendName);
    if (error) {
      setFriendError(error);
    } else {
      setNewFriendName('');
      setFriendError(null);
    }
  };

  const handleRemoveFriendClick = (friend: Friend) => {
    const error = onRemoveFriend(friend.id);
    if (error) {
      setFriendError(error);
    } else {
      setFriendError(null);
    }
  };

  const sidebarContent = (
    <div className="flex h-full flex-col stitch-sidebar-bg border-r border-[var(--t-border)]">
      {/* Brand header — clicking returns to the starting field chooser */}
      <div className="flex items-center justify-between px-5 h-[72px] border-b border-[var(--t-border)] shrink-0">
        <button
          type="button"
          onClick={() => {
            onBackToStart();
            onCloseMobile();
          }}
          title="Back to starting ledger setup"
          className="flex items-center gap-3 min-w-0 text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--t-secondary)] rounded-lg"
        >
          <div
            className="w-9 h-9 rounded-lg bg-[var(--t-brand-bg)] text-[var(--t-brand-fg)] flex items-center justify-center shrink-0 shadow-xs transition-transform group-hover:scale-[1.03]"
            aria-hidden="true"
          >
            <SeasonalBrandIcon themeId={activeTheme.id} />
          </div>
          <div className="min-w-0">
            <span className="block font-display text-lg font-bold tracking-tight text-[var(--t-heading)] leading-none whitespace-nowrap">
              EvenSplit
            </span>
            <span className="block mt-1 text-[10px] font-semibold tracking-[0.14em] uppercase text-[var(--t-secondary)] leading-none whitespace-nowrap">
              {activeTheme.editionLabel}
            </span>
          </div>
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg text-[var(--t-text-muted)] hover:text-[var(--t-heading)] hover:bg-[var(--t-surface-hover)] transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-5 space-y-6">
        {/* Ledgers Section */}
        <section aria-labelledby="sidebar-trips-heading">
          <div className="flex items-center justify-between px-1 mb-2.5">
            <h2
              id="sidebar-trips-heading"
              className="font-sans text-[11px] font-semibold tracking-[0.08em] uppercase text-[var(--t-text-muted)]"
            >
              Ledgers
            </h2>
            <button
              type="button"
              onClick={() => {
                onOpenNewTrip();
                onCloseMobile();
              }}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--t-secondary)] hover:text-[var(--t-heading)] transition-colors whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              New Ledger
            </button>
          </div>

          <ul className="space-y-2">
            {trips.map((trip) => {
              const isActive = trip.id === activeTrip.id;
              return (
                <li key={trip.id} className="group flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      onSelectTrip(trip.id);
                      onCloseMobile();
                    }}
                    className={`flex-1 min-w-0 text-left px-3.5 py-3 rounded-xl text-sm transition-colors border ${
                      isActive
                        ? 'bg-[var(--t-surface)] border-[var(--t-secondary)] text-[var(--t-heading)] font-semibold shadow-xs'
                        : 'bg-transparent border-transparent text-[var(--t-text-secondary)] hover:bg-[var(--t-surface-hover)] font-medium'
                    }`}
                  >
                    <span className="flex items-start justify-between gap-2">
                      <span className="block leading-snug">{trip.name}</span>
                      {isActive && (
                        <span
                          className="w-2 h-2 rounded-full bg-[var(--t-secondary)] mt-1.5 shrink-0"
                          aria-hidden="true"
                        />
                      )}
                    </span>
                    <span className="block text-xs font-normal text-[var(--t-text-muted)] truncate mt-1">
                      {trip.fieldLabel} · {trip.friends.length}{' '}
                      {trip.friends.length === 1 ? 'member' : 'members'} ·{' '}
                      {trip.expenses.length}{' '}
                      {trip.expenses.length === 1 ? 'receipt' : 'receipts'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteTrip(trip.id)}
                    aria-label={`Delete ledger ${trip.name}`}
                    className="opacity-0 group-hover:opacity-100 focus-visible:opacity-100 p-2 rounded-lg text-[var(--t-text-muted)] hover:text-[var(--t-negative)] hover:bg-[var(--t-negative-bg)] transition-all shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        {/* Members Section */}
        <section aria-labelledby="sidebar-friends-heading">
          <div className="flex items-center justify-between px-1 mb-2.5">
            <h2
              id="sidebar-friends-heading"
              className="font-sans text-[11px] font-semibold tracking-[0.08em] uppercase text-[var(--t-text-muted)]"
            >
              Members ({activeTrip.friends.length})
            </h2>
            {selectedFriendId && (
              <button
                type="button"
                onClick={() => onSelectFriendFilter(null)}
                className="text-xs font-semibold text-[var(--t-secondary)] hover:underline whitespace-nowrap"
              >
                Show all
              </button>
            )}
          </div>

          <ul className="space-y-1 mb-3">
            {activeTrip.friends.map((friend) => {
              const isSelected = selectedFriendId === friend.id;
              const qrReady = hasPaymentQr(friend);
              return (
                <li
                  key={friend.id}
                  className={`group flex items-center justify-between rounded-lg px-2 py-1.5 transition-colors ${
                    isSelected
                      ? 'bg-[var(--t-soft-bg)] ring-1 ring-[var(--t-soft-border)]'
                      : 'hover:bg-[var(--t-surface-hover)]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      onSelectFriendFilter(isSelected ? null : friend.id);
                      onCloseMobile();
                    }}
                    className="flex items-center gap-2.5 min-w-0 flex-1 text-left"
                  >
                    <span
                      className="w-7 h-7 rounded-full text-white text-[11px] font-semibold flex items-center justify-center shrink-0"
                      style={{ backgroundColor: friend.color }}
                      aria-hidden="true"
                    >
                      {getInitials(friend.name)}
                    </span>
                    <span className="text-sm font-medium text-[var(--t-text)] truncate">
                      {friend.name}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onOpenFriendQr(friend);
                      onCloseMobile();
                    }}
                    aria-label={
                      qrReady
                        ? `View or edit payment QR for ${friend.name}`
                        : `Add payment QR for ${friend.name}`
                    }
                    title={
                      qrReady
                        ? 'Payment QR ready — click to view or edit'
                        : 'Add payment QR / UPI ID'
                    }
                    className={`p-1.5 rounded-md transition-colors shrink-0 ${
                      qrReady
                        ? 'text-[var(--t-positive)] bg-[var(--t-positive-bg)] hover:opacity-85'
                        : 'text-[var(--t-text-muted)] hover:text-[var(--t-heading)] hover:bg-[var(--t-surface-hover)]'
                    }`}
                  >
                    <QrCode className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemoveFriendClick(friend)}
                    aria-label={`Remove member ${friend.name}`}
                    className="opacity-0 group-hover:opacity-100 focus-visible:opacity-100 p-1.5 rounded-md text-[var(--t-text-muted)] hover:text-[var(--t-negative)] hover:bg-[var(--t-negative-bg)] transition-all shrink-0"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </li>
              );
            })}
          </ul>

          <form onSubmit={handleAddFriendSubmit} className="space-y-1.5">
            <label htmlFor="add-friend-input" className="sr-only">
              Add member name
            </label>
            <div className="flex items-center gap-2">
              <input
                id="add-friend-input"
                type="text"
                value={newFriendName}
                onChange={(e) => {
                  setNewFriendName(e.target.value);
                  if (friendError) setFriendError(null);
                }}
                placeholder="Add a member..."
                className="flex-1 min-w-0 h-9 px-3 text-sm bg-[var(--t-input)] border border-[var(--t-border-input)] rounded-lg text-[var(--t-text)] placeholder:text-[var(--t-placeholder)] focus:outline-none focus:border-[var(--t-secondary)] focus:ring-2 focus:ring-[var(--t-soft-border)] transition-colors"
              />
              <button
                type="submit"
                aria-label="Add member to ledger"
                className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[var(--t-primary)] text-[var(--t-primary-fg)] hover:bg-[var(--t-primary-hover)] transition-colors shrink-0"
              >
                <UserPlus className="w-4 h-4" />
              </button>
            </div>
            {friendError && (
              <p role="alert" className="text-xs text-[var(--t-negative)] px-1 leading-snug">
                {friendError}
              </p>
            )}
          </form>
        </section>
      </div>

      {/* Appearance & Currency Footer */}
      <div className="p-4 border-t border-[var(--t-border)] space-y-3 shrink-0">
        <div>
          <span className="block text-[11px] font-semibold tracking-[0.08em] uppercase text-[var(--t-text-muted)] mb-1.5">
            Appearance
          </span>
          <ThemeModeToggle mode={activeMode} onChangeMode={onChangeThemeMode} />
        </div>

        <div>
          <label
            htmlFor="trip-currency-select"
            className="block text-[11px] font-semibold tracking-[0.08em] uppercase text-[var(--t-text-muted)] mb-1.5"
          >
            Ledger Currency
          </label>
          <select
            id="trip-currency-select"
            value={activeTrip.currency}
            onChange={(e) => onChangeCurrency(e.target.value as CurrencyCode)}
            className="w-full h-9 px-3 text-xs sm:text-sm font-medium bg-[var(--t-input)] border border-[var(--t-border-input)] rounded-lg text-[var(--t-text)] focus:outline-none focus:border-[var(--t-secondary)] focus:ring-2 focus:ring-[var(--t-soft-border)] transition-colors"
          >
            {Object.values(CURRENCIES).map((c) => (
              <option key={c.code} value={c.code}>
                {c.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="relative z-20 hidden lg:block w-[264px] shrink-0 h-screen sticky top-0">
        {sidebarContent}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-[var(--t-backdrop)] backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[280px] max-w-[85vw] h-full shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
