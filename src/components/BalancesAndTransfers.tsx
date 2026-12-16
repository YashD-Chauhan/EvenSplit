import React from 'react';
import { ArrowRight, Check, CheckCircle2, Copy, QrCode } from 'lucide-react';
import type { CurrencyCode, Friend, PersonBalance, Transfer } from '../types/trip';
import { formatCents } from '../utils/ledger';
import { hasPaymentQr } from '../utils/payment';
import type { SeasonalThemeId, ThemeMode } from '../utils/themes';
import { CardSeasonalArt } from './SeasonalDecorations';

interface BalancesAndTransfersProps {
  friends: Friend[];
  balances: PersonBalance[];
  transfers: Transfer[];
  pairwiseTransferCount: number;
  currency: CurrencyCode;
  themeId: SeasonalThemeId;
  themeMode: ThemeMode;
  now: Date;
  selectedFriendId: string | null;
  onSelectFriendFilter: (friendId: string | null) => void;
  onOpenFriendQr: (friendId: string) => void;
  onPayTransferQr: (transfer: Transfer) => void;
  onMarkSettled: (transfer: Transfer) => void;
  onCopySummary: () => void;
  copied: boolean;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function BalancesAndTransfers({
  friends,
  balances,
  transfers,
  pairwiseTransferCount,
  currency,
  themeId,
  themeMode,
  now,
  selectedFriendId,
  onSelectFriendFilter,
  onOpenFriendQr,
  onPayTransferQr,
  onMarkSettled,
  onCopySummary,
  copied,
}: BalancesAndTransfersProps) {
  const friendById = new Map(friends.map((f) => [f.id, f]));

  const maxAbsNet = Math.max(
    1,
    ...balances.map((b) => Math.abs(b.netCents))
  );

  const sortedBalances = [...balances].sort(
    (a, b) => b.netCents - a.netCents || a.name.localeCompare(b.name)
  );

  return (
    <div className="space-y-3 sm:space-y-5">
      {/* Section 1: Per-Person Live Balances */}
      <section
        aria-labelledby="balances-heading"
        className="bg-[var(--t-surface)] border border-[var(--t-border)] rounded-xl p-3 sm:p-5 shadow-[var(--t-shadow)]"
      >
        <div className="mb-2.5 sm:mb-4">
          <h2
            id="balances-heading"
            className="font-display text-base sm:text-xl font-bold text-[var(--t-heading)] tracking-tight"
          >
            Per-Person Balances
          </h2>
          <p className="text-[11px] sm:text-xs text-[var(--t-text-muted)] mt-0.5">
            Select a member to filter receipts, or tap QR to set their payment code.
          </p>
        </div>

        {sortedBalances.length === 0 ? (
          <div className="py-6 sm:py-8 text-center text-xs sm:text-sm text-[var(--t-text-muted)]">
            Add members in the sidebar to track balances.
          </div>
        ) : (
          <ul className="space-y-2 sm:space-y-3" data-testid="balances-list">
            {sortedBalances.map((person) => {
              const isSelected = selectedFriendId === person.friendId;
              const isOwed = person.netCents > 0;
              const owes = person.netCents < 0;
              const friendRecord = friendById.get(person.friendId);
              const hasQr = hasPaymentQr(friendRecord);
              const barPct = Math.min(
                100,
                Math.round((Math.abs(person.netCents) / maxAbsNet) * 100)
              );
              const statusLabel = isOwed
                ? 'Owed back'
                : owes
                ? 'Owes group'
                : 'Settled';

              return (
                <li
                  key={person.friendId}
                  className={`rounded-lg sm:rounded-xl border transition-colors overflow-hidden ${
                    isSelected
                      ? 'bg-[var(--t-soft-bg)] border-[var(--t-secondary)]'
                      : 'bg-[var(--t-surface-alt)] border-[var(--t-border)] hover:border-[var(--t-border-input)]'
                  }`}
                >
                  <div className="flex items-stretch">
                    <button
                      type="button"
                      aria-pressed={isSelected}
                      aria-label={`Filter receipts for ${person.name}: ${formatCents(person.netCents, currency, { showSign: true })} ${statusLabel}`}
                      onClick={() =>
                        onSelectFriendFilter(isSelected ? null : person.friendId)
                      }
                      className="flex-1 min-w-0 text-left px-3 py-2 sm:px-4 sm:py-3.5 hover:bg-[var(--t-surface-hover)]/60 transition-colors block"
                    >
                      <div className="flex items-start justify-between gap-2.5 sm:gap-3">
                        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                          <span
                            className="w-7 h-7 sm:w-9 sm:h-9 rounded-full text-[10px] sm:text-xs font-semibold text-white ring-1 ring-white/20 flex items-center justify-center shrink-0"
                            style={{ backgroundColor: person.color }}
                            aria-hidden="true"
                          >
                            {getInitials(person.name)}
                          </span>
                          <div className="min-w-0">
                            <p className="text-[13px] sm:text-sm font-semibold text-[var(--t-heading)] truncate leading-snug">
                              {person.name}
                            </p>
                            <p className="text-[10px] sm:text-xs text-[var(--t-text-muted)] font-mono tabular-nums leading-tight sm:leading-snug mt-0.5">
                              Paid {formatCents(person.paidCents, currency)} · Share{' '}
                              {formatCents(person.shareCents, currency)}
                            </p>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <p
                            className={`font-mono tabular-nums text-[13px] sm:text-sm font-semibold leading-snug ${
                              isOwed
                                ? 'text-[var(--t-positive)]'
                                : owes
                                ? 'text-[var(--t-negative)]'
                                : 'text-[var(--t-text-muted)]'
                            }`}
                          >
                            {formatCents(person.netCents, currency, {
                              showSign: true,
                            })}
                          </p>
                          <p
                            className={`text-[10px] sm:text-xs font-medium mt-0.5 ${
                              isOwed
                                ? 'text-[var(--t-positive)]'
                                : owes
                                ? 'text-[var(--t-negative)]'
                                : 'text-[var(--t-text-muted)]'
                            }`}
                          >
                            {statusLabel}
                          </p>
                        </div>
                      </div>

                      {/* Slim proportional balance bar */}
                      <div className="mt-2 sm:mt-3 h-1 w-full bg-[var(--t-bar-track)] rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-200 ${
                            isOwed
                              ? 'bg-[var(--t-positive)]'
                              : owes
                              ? 'bg-[var(--t-negative)]'
                              : 'bg-[var(--t-border-input)]'
                          }`}
                          style={{
                            width: `${
                              person.netCents === 0 ? 0 : Math.max(barPct, 4)
                            }%`,
                          }}
                        />
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => onOpenFriendQr(person.friendId)}
                      aria-label={`${hasQr ? 'View or edit' : 'Add'} payment QR for ${person.name}`}
                      title={
                        hasQr
                          ? `View ${person.name}'s payment QR`
                          : `Add ${person.name}'s payment QR`
                      }
                      className={`w-11 sm:w-12 border-l border-[var(--t-border)] flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors shrink-0 ${
                        hasQr
                          ? 'text-[var(--t-soft-fg)] bg-[var(--t-soft-bg)] hover:opacity-85'
                          : 'text-[var(--t-text-muted)] hover:text-[var(--t-heading)] hover:bg-[var(--t-surface-hover)]'
                      }`}
                    >
                      <QrCode className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      <span className="whitespace-nowrap">{hasQr ? 'QR' : '+ QR'}</span>
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Section 2: Minimum Transfers to Settle Up */}
      <section
        aria-labelledby="settlements-plan-heading"
        className="relative bg-[var(--t-surface)] border border-[var(--t-border)] rounded-xl overflow-hidden shadow-[var(--t-shadow)]"
      >
        <CardSeasonalArt
          themeId={themeId}
          mode={themeMode}
          variant="transfers"
          now={now}
        />
        <div className="relative z-10 px-3 py-2.5 sm:px-5 sm:py-4 border-b border-[var(--t-border-subtle)] flex items-start justify-between gap-2.5 sm:gap-3">
          <div className="min-w-0">
            <h2
              id="settlements-plan-heading"
              className="font-display text-base sm:text-xl font-bold text-[var(--t-heading)] tracking-tight"
            >
              Minimum Transfers to Settle
            </h2>
            <p className="text-[11px] sm:text-xs text-[var(--t-text-muted)] mt-0.5">
              {transfers.length === 0
                ? 'No payments required right now.'
                : pairwiseTransferCount > transfers.length
                ? `Simplified to ${transfers.length} ${
                    transfers.length === 1 ? 'transfer' : 'transfers'
                  } (down from ${pairwiseTransferCount} pairwise debts).`
                : `Exact minimum ${transfers.length} ${
                    transfers.length === 1 ? 'transfer' : 'transfers'
                  } to bring everyone to zero.`}
            </p>
          </div>
          <button
            type="button"
            onClick={onCopySummary}
            aria-label="Copy settlement plan"
            className="sm:hidden inline-flex items-center gap-1 h-7 px-2 rounded-lg border border-[var(--t-border-input)] bg-[var(--t-surface)] text-[11px] font-semibold text-[var(--t-text)] hover:bg-[var(--t-surface-hover)] transition-colors whitespace-nowrap shrink-0"
          >
            {copied ? (
              <>
                <Check className="w-3 h-3 text-[var(--t-positive)]" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3 h-3 text-[var(--t-text-muted)]" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>

        {transfers.length === 0 ? (
          <div className="relative z-10 px-4 py-8 sm:px-5 sm:py-10 text-center">
            <CheckCircle2
              className="w-7 h-7 sm:w-8 sm:h-8 text-[var(--t-positive)] mx-auto"
              aria-hidden="true"
            />
            <p className="mt-2 text-xs sm:text-sm font-semibold text-[var(--t-heading)]">
              Everyone is settled up
            </p>
            <p className="mt-0.5 sm:mt-1 text-[11px] sm:text-xs text-[var(--t-text-muted)]">
              All member balances are at {formatCents(0, currency)}.
            </p>
          </div>
        ) : (
          <ul className="relative z-10 divide-y divide-[var(--t-border-subtle)]" data-testid="transfers-list">
            {transfers.map((transfer) => {
              const recipient = friendById.get(transfer.toId);
              const recipientHasQr = hasPaymentQr(recipient);
              return (
                <li
                  key={`${transfer.fromId}->${transfer.toId}`}
                  className="px-3 py-2.5 sm:px-5 sm:py-3.5 flex flex-wrap items-center justify-between gap-2 sm:gap-3"
                >
                  <div className="min-w-0 flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm font-medium text-[var(--t-heading)]">
                    <span className="truncate font-semibold">{transfer.fromName}</span>
                    <ArrowRight
                      className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[var(--t-text-muted)] shrink-0"
                      aria-hidden="true"
                    />
                    <span className="truncate font-semibold">{transfer.toName}</span>
                  </div>

                  <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 ml-auto">
                    <span className="font-mono tabular-nums text-xs sm:text-sm font-semibold text-[var(--t-heading)] mr-0.5">
                      {formatCents(transfer.amountCents, currency)}
                    </span>

                    <button
                      type="button"
                      onClick={() => onPayTransferQr(transfer)}
                      aria-label={`Pay ${transfer.toName} ${formatCents(transfer.amountCents, currency)} via QR`}
                      className={`inline-flex items-center gap-1 h-7 sm:h-8 px-2 sm:px-2.5 rounded-lg border text-[11px] sm:text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        recipientHasQr
                          ? 'border-[var(--t-soft-border)] bg-[var(--t-soft-bg)] text-[var(--t-soft-fg)] hover:bg-[var(--t-primary)] hover:text-[var(--t-primary-fg)]'
                          : 'border-[var(--t-border-input)] bg-[var(--t-surface-alt)] text-[var(--t-text-secondary)] hover:border-[var(--t-secondary)] hover:text-[var(--t-heading)]'
                      }`}
                    >
                      <QrCode className="w-3 h-3" />
                      <span>Pay QR</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onMarkSettled(transfer)}
                      aria-label={`Mark settled: ${transfer.fromName} pays ${transfer.toName} ${formatCents(transfer.amountCents, currency)}`}
                      className="inline-flex items-center gap-1 h-7 sm:h-8 px-2 sm:px-2.5 rounded-lg border border-[var(--t-border-input)] bg-[var(--t-surface-alt)] text-[11px] sm:text-xs font-semibold text-[var(--t-text)] hover:border-[var(--t-primary)] hover:bg-[var(--t-primary)] hover:text-[var(--t-primary-fg)] transition-colors whitespace-nowrap shrink-0"
                    >
                      <Check className="w-3 h-3" />
                      <span>Settle</span>
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
