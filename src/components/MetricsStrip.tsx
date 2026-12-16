import React from 'react';
import type { CurrencyCode, TripSummary } from '../types/trip';
import { formatCents } from '../utils/ledger';

interface MetricsStripProps {
  summary: TripSummary;
  currency: CurrencyCode;
  friendCount: number;
}

export function MetricsStrip({ summary, currency, friendCount }: MetricsStripProps) {
  const top = summary.topCategory;
  const pct =
    top && summary.totalSpendCents > 0
      ? Math.round((top.amountCents / summary.totalSpendCents) * 100)
      : 0;

  return (
    <section
      aria-label="Ledger financial summary"
      className="grid grid-cols-2 xl:grid-cols-4 gap-2 sm:gap-4"
    >
      <div className="bg-[var(--t-surface)] border border-[var(--t-border)] border-t-2 border-t-[var(--t-kpi-top-a)] rounded-lg sm:rounded-xl px-3 py-2.5 sm:p-5 shadow-[var(--t-shadow)]">
        <p className="text-[10px] sm:text-[11px] font-semibold tracking-[0.05em] sm:tracking-[0.06em] uppercase text-[var(--t-text-muted)] truncate">
          Total Spend
        </p>
        <p
          data-testid="total-trip-spend"
          className="mt-1 sm:mt-2 font-display tabular-nums text-base sm:text-[26px] font-bold text-[var(--t-heading)] tracking-tight leading-tight truncate"
        >
          {formatCents(summary.totalSpendCents, currency)}
        </p>
        <p className="mt-0.5 sm:mt-1.5 text-[11px] sm:text-xs text-[var(--t-text-muted)] truncate">
          {summary.expenseCount} {summary.expenseCount === 1 ? 'receipt' : 'receipts'}
        </p>
      </div>

      <div className="bg-[var(--t-surface)] border border-[var(--t-border)] border-t-2 border-t-[var(--t-kpi-top-b)] rounded-lg sm:rounded-xl px-3 py-2.5 sm:p-5 shadow-[var(--t-shadow)]">
        <p className="text-[10px] sm:text-[11px] font-semibold tracking-[0.05em] sm:tracking-[0.06em] uppercase text-[var(--t-text-muted)] truncate">
          Avg per Person
        </p>
        <p className="mt-1 sm:mt-2 font-display tabular-nums text-base sm:text-[26px] font-bold text-[var(--t-heading)] tracking-tight leading-tight truncate">
          {formatCents(summary.averagePerPersonCents, currency)}
        </p>
        <p className="mt-0.5 sm:mt-1.5 text-[11px] sm:text-xs text-[var(--t-text-muted)] truncate">
          Across {friendCount} {friendCount === 1 ? 'member' : 'members'}
        </p>
      </div>

      <div className="bg-[var(--t-surface)] border border-[var(--t-border)] border-t-2 border-t-[var(--t-kpi-top-b)] rounded-lg sm:rounded-xl px-3 py-2.5 sm:p-5 shadow-[var(--t-shadow)]">
        <p className="text-[10px] sm:text-[11px] font-semibold tracking-[0.05em] sm:tracking-[0.06em] uppercase text-[var(--t-text-muted)] truncate">
          Top Sub-Field
        </p>
        <p
          data-testid="top-category-label"
          className="mt-1 sm:mt-2 font-display text-base sm:text-[26px] font-bold text-[var(--t-heading)] tracking-tight leading-tight truncate"
        >
          {top ? top.label : 'None yet'}
        </p>
        <p className="mt-0.5 sm:mt-1.5 text-[11px] sm:text-xs text-[var(--t-text-muted)] font-mono tabular-nums truncate">
          {top
            ? `${formatCents(top.amountCents, currency)} · ${pct}%`
            : 'No receipts yet'}
        </p>
      </div>

      <div className="bg-[var(--t-surface)] border border-[var(--t-border)] border-t-2 border-t-[var(--t-kpi-top-a)] rounded-lg sm:rounded-xl px-3 py-2.5 sm:p-5 shadow-[var(--t-shadow)]">
        <p className="text-[10px] sm:text-[11px] font-semibold tracking-[0.05em] sm:tracking-[0.06em] uppercase text-[var(--t-text-muted)] truncate">
          Transfers to Settle
        </p>
        <p
          data-testid="transfers-count"
          className="mt-1 sm:mt-2 font-display tabular-nums text-base sm:text-[26px] font-bold text-[var(--t-heading)] tracking-tight leading-tight"
        >
          {summary.transfers.length === 0 ? 'Settled' : summary.transfers.length}
        </p>
        <p className="mt-0.5 sm:mt-1.5 text-[11px] sm:text-xs text-[var(--t-text-muted)] truncate">
          {summary.transfers.length === 0
            ? 'All balances even'
            : summary.pairwiseTransferCount > summary.transfers.length
            ? `From ${summary.pairwiseTransferCount} pairwise`
            : 'Minimum needed'}
        </p>
      </div>
    </section>
  );
}
