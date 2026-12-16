import React, { useState } from 'react';
import { Pencil, Plus, RotateCcw, Search, Trash2, X } from 'lucide-react';
import type {
  CurrencyCode,
  Expense,
  ExpenseCategory,
  Friend,
  Settlement,
  SubFieldOption,
} from '../types/trip';
import { computeExpenseShares, formatCents } from '../utils/ledger';
import { getSubFieldLabel } from '../utils/fields';
import type { SeasonalThemeId, ThemeMode } from '../utils/themes';
import { CardSeasonalArt } from './SeasonalDecorations';

export type CategoryFilter = 'all' | ExpenseCategory;
export type SortOption = 'date_desc' | 'amount_desc' | 'amount_asc';

interface ExpenseLedgerProps {
  expenses: Expense[];
  allExpenseCount: number;
  settlements: Settlement[];
  friends: Friend[];
  subFields: SubFieldOption[];
  fieldLabel: string;
  currency: CurrencyCode;
  themeId: SeasonalThemeId;
  themeMode: ThemeMode;
  now: Date;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  categoryFilter: CategoryFilter;
  onCategoryFilterChange: (c: CategoryFilter) => void;
  sortBy: SortOption;
  onSortChange: (s: SortOption) => void;
  selectedFriendId: string | null;
  onClearFriendFilter: () => void;
  onAddSubField: (label: string) => SubFieldOption | null;
  onAddExpense: () => void;
  onEditExpense: (expense: Expense) => void;
  onDeleteExpense: (expenseId: string) => void;
  onDeleteSettlement: (settlementId: string) => void;
}

function formatShortDate(isoDate: string): string {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return isoDate;
  const date = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

export function ExpenseLedger({
  expenses,
  allExpenseCount,
  settlements,
  friends,
  subFields,
  fieldLabel,
  currency,
  themeId,
  themeMode,
  now,
  searchQuery,
  onSearchChange,
  categoryFilter,
  onCategoryFilterChange,
  sortBy,
  onSortChange,
  selectedFriendId,
  onClearFriendFilter,
  onAddSubField,
  onAddExpense,
  onEditExpense,
  onDeleteExpense,
  onDeleteSettlement,
}: ExpenseLedgerProps) {
  const [addingSubField, setAddingSubField] = useState(false);
  const [newSubFieldLabel, setNewSubFieldLabel] = useState('');
  const [subFieldError, setSubFieldError] = useState<string | null>(null);

  const friendMap = new Map(friends.map((f) => [f.id, f]));
  const activeFilterFriend = selectedFriendId ? friendMap.get(selectedFriendId) : null;

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    categoryFilter !== 'all' ||
    selectedFriendId !== null;

  const filterOptions: Array<{ value: CategoryFilter; label: string }> = [
    { value: 'all', label: 'All' },
    ...subFields.map((sf) => ({ value: sf.id, label: sf.label })),
  ];

  const handleCreateSubField = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newSubFieldLabel.trim();
    if (!trimmed) {
      setSubFieldError('Enter a sub-field name.');
      return;
    }
    const created = onAddSubField(trimmed);
    if (!created) {
      setSubFieldError('That sub-field already exists.');
      return;
    }
    setNewSubFieldLabel('');
    setSubFieldError(null);
    setAddingSubField(false);
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <section
        aria-labelledby="receipts-ledger-heading"
        className="relative bg-[var(--t-surface)] border border-[var(--t-border)] rounded-xl overflow-hidden shadow-[var(--t-shadow)]"
      >
        <CardSeasonalArt
          themeId={themeId}
          mode={themeMode}
          variant="ledger"
          now={now}
        />
        {/* Header & Toolbar */}
        <div className="relative z-10 p-3 sm:p-6 border-b border-[var(--t-border-subtle)] space-y-2.5 sm:space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
            <div className="flex items-baseline gap-2 sm:block">
              <h2
                id="receipts-ledger-heading"
                className="font-display text-base sm:text-xl font-bold text-[var(--t-heading)] tracking-tight"
              >
                Shared Receipts
              </h2>
              <p className="text-[11px] sm:text-xs text-[var(--t-text-muted)] sm:mt-0.5">
                {expenses.length} of {allExpenseCount}{' '}
                {allExpenseCount === 1 ? 'receipt' : 'receipts'}
                <span className="hidden sm:inline"> shown</span>
                {activeFilterFriend ? ` · ${activeFilterFriend.name}` : ''}
              </p>
            </div>

            {activeFilterFriend && (
              <button
                type="button"
                onClick={onClearFriendFilter}
                className="inline-flex items-center gap-1.5 h-7 sm:h-8 px-2.5 sm:px-3 rounded-lg bg-[var(--t-surface-alt)] border border-[var(--t-border)] text-[11px] sm:text-xs font-semibold text-[var(--t-heading)] hover:bg-[var(--t-surface-hover)] transition-colors whitespace-nowrap"
              >
                <span>Showing {activeFilterFriend.name}</span>
                <X className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Search input */}
            <div className="relative flex-1 min-w-0">
              <Search
                className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[var(--t-placeholder)] absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <label htmlFor="receipt-search" className="sr-only">
                Search receipts
              </label>
              <input
                id="receipt-search"
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search receipts, sub-fields, or payer..."
                className="w-full h-8 sm:h-10 pl-8 sm:pl-9 pr-2.5 sm:pr-3 text-xs sm:text-sm bg-[var(--t-input)] border border-[var(--t-border-input)] rounded-lg text-[var(--t-text)] placeholder:text-[var(--t-placeholder)] focus:outline-none focus:border-[var(--t-secondary)] focus:ring-2 focus:ring-[var(--t-soft-border)] transition-colors"
              />
            </div>

            {/* Sort selector */}
            <div className="shrink-0">
              <label htmlFor="receipt-sort" className="sr-only">
                Sort receipts
              </label>
              <select
                id="receipt-sort"
                value={sortBy}
                onChange={(e) => onSortChange(e.target.value as SortOption)}
                className="w-[116px] sm:w-auto h-8 sm:h-10 px-2 sm:px-3 sm:pr-8 text-xs sm:text-sm font-medium bg-[var(--t-input)] border border-[var(--t-border-input)] rounded-lg text-[var(--t-text)] focus:outline-none focus:border-[var(--t-secondary)] focus:ring-2 focus:ring-[var(--t-soft-border)] transition-colors"
              >
                <option value="date_desc">Newest first</option>
                <option value="amount_desc">Highest</option>
                <option value="amount_asc">Lowest</option>
              </select>
            </div>
          </div>

          {/* Interactive sub-field segmented filter + inline custom sub-field adder */}
          <div className="flex items-center gap-2">
            <div
              role="group"
              aria-label="Filter receipts by sub-field"
              className="flex-1 min-w-0 flex items-center gap-0.5 sm:gap-1 p-0.5 sm:p-1 bg-[var(--t-surface-alt)] border border-[var(--t-border)] rounded-lg overflow-x-auto"
            >
              {filterOptions.map((opt) => {
                const active = categoryFilter === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onCategoryFilterChange(opt.value)}
                    aria-pressed={active}
                    className={`px-2 sm:px-3 py-1 sm:py-1.5 text-[11px] sm:text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[var(--t-primary)] text-[var(--t-primary-fg)] shadow-xs'
                        : 'text-[var(--t-text-secondary)] hover:text-[var(--t-heading)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                setAddingSubField((prev) => !prev);
                setSubFieldError(null);
              }}
              aria-expanded={addingSubField}
              aria-label="Add custom expense sub-field"
              className="inline-flex items-center gap-1 h-7 sm:h-9 px-2 sm:px-2.5 rounded-lg border border-dashed border-[var(--t-border-input)] bg-[var(--t-surface)] text-[11px] sm:text-xs font-semibold text-[var(--t-secondary)] hover:border-[var(--t-secondary)] hover:bg-[var(--t-surface-hover)] transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              <span className="hidden sm:inline">Sub-field</span>
            </button>
          </div>

          {addingSubField && (
            <form
              onSubmit={handleCreateSubField}
              className="p-2.5 bg-[var(--t-surface-alt)] border border-[var(--t-border)] rounded-lg space-y-1.5"
            >
              <div className="flex items-center gap-2">
                <label htmlFor="ledger-add-subfield" className="sr-only">
                  New sub-field name
                </label>
                <input
                  id="ledger-add-subfield"
                  type="text"
                  value={newSubFieldLabel}
                  onChange={(e) => {
                    setNewSubFieldLabel(e.target.value);
                    if (subFieldError) setSubFieldError(null);
                  }}
                  placeholder={`Add a ${fieldLabel.toLowerCase()} sub-field...`}
                  autoFocus
                  className="flex-1 min-w-0 h-8 px-2.5 text-xs bg-[var(--t-input)] border border-[var(--t-border-input)] rounded-md text-[var(--t-text)] placeholder:text-[var(--t-placeholder)] focus:outline-none focus:border-[var(--t-secondary)]"
                />
                <button
                  type="submit"
                  className="h-8 px-3 rounded-md bg-[var(--t-primary)] text-[var(--t-primary-fg)] text-xs font-semibold hover:bg-[var(--t-primary-hover)] transition-colors whitespace-nowrap"
                >
                  Add
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAddingSubField(false);
                    setNewSubFieldLabel('');
                    setSubFieldError(null);
                  }}
                  aria-label="Cancel adding sub-field"
                  className="inline-flex items-center justify-center w-8 h-8 rounded-md text-[var(--t-text-muted)] hover:text-[var(--t-heading)] hover:bg-[var(--t-surface-hover)]"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              {subFieldError && (
                <p role="alert" className="text-[11px] text-[var(--t-negative)]">
                  {subFieldError}
                </p>
              )}
            </form>
          )}
        </div>

        {/* Receipts Rows or Empty State */}
        {expenses.length === 0 ? (
          <div className="relative z-10 px-4 sm:px-6 py-10 sm:py-14 text-center">
            <h3 className="font-display text-base sm:text-lg font-semibold text-[var(--t-heading)]">
              {allExpenseCount === 0
                ? 'No receipts logged yet'
                : 'No receipts match your filters'}
            </h3>
            <p className="mt-1 text-xs sm:text-sm text-[var(--t-text-muted)] max-w-md mx-auto">
              {allExpenseCount === 0
                ? `Add your first ${fieldLabel.toLowerCase()} expense to see live balances and minimum transfers.`
                : 'Try clearing your search term or switching back to all sub-fields.'}
            </p>
            <div className="mt-4 sm:mt-5 flex items-center justify-center gap-3">
              {hasActiveFilters ? (
                <button
                  type="button"
                  onClick={() => {
                    onSearchChange('');
                    onCategoryFilterChange('all');
                    onClearFriendFilter();
                  }}
                  className="h-9 sm:h-10 px-3.5 sm:px-4 rounded-lg border border-[var(--t-border-input)] bg-[var(--t-surface)] text-xs sm:text-sm font-semibold text-[var(--t-text)] hover:bg-[var(--t-surface-hover)] transition-colors"
                >
                  Reset Filters
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onAddExpense}
                  className="inline-flex items-center gap-2 h-9 sm:h-10 px-3.5 sm:px-4 rounded-lg bg-[var(--t-primary)] text-[var(--t-primary-fg)] text-xs sm:text-sm font-semibold hover:bg-[var(--t-primary-hover)] transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add First Expense</span>
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="relative z-10 divide-y divide-[var(--t-border-subtle)]" data-testid="receipts-list">
            {expenses.map((expense) => {
              const payer = friendMap.get(expense.paidById);
              const shares = computeExpenseShares(expense);
              const participants = expense.participantIds
                .map((id) => friendMap.get(id))
                .filter((f): f is Friend => Boolean(f));

              const allIncluded =
                participants.length === friends.length && friends.length > 0;
              const participantSummary = allIncluded
                ? `All ${friends.length} members`
                : participants.map((p) => p.name).join(', ');

              const perPersonEqual =
                expense.splitMode === 'equal' && participants.length > 0
                  ? Math.round(expense.amountCents / participants.length)
                  : null;

              const selectedShare =
                selectedFriendId && shares[selectedFriendId] !== undefined
                  ? shares[selectedFriendId]
                  : null;

              const subFieldLabel = getSubFieldLabel(subFields, expense.category);

              return (
                <article
                  key={expense.id}
                  className="px-3 py-2.5 sm:px-6 sm:py-4 hover:bg-[var(--t-surface-hover)]/45 transition-colors flex items-start justify-between gap-2.5 sm:gap-3"
                >
                  <div className="min-w-0 flex-1 space-y-0.5 sm:space-y-1">
                    <h3 className="text-[13px] sm:text-[15px] font-semibold text-[var(--t-heading)] leading-snug">
                      {expense.title}
                    </h3>

                    <p className="hidden sm:block text-xs text-[var(--t-text-muted)] font-medium">
                      {formatShortDate(expense.date)}
                    </p>

                    {/* Clean unboxed inline metadata */}
                    <div className="flex flex-wrap items-center gap-x-1.5 sm:gap-x-2 gap-y-0.5 text-[11px] sm:text-xs text-[var(--t-text-secondary)] sm:pt-0.5">
                      <span className="sm:hidden text-[var(--t-text-muted)] font-medium">
                        {formatShortDate(expense.date)}
                      </span>
                      <span className="sm:hidden text-[var(--t-border-input)]" aria-hidden="true">
                        ·
                      </span>
                      <span className="font-semibold text-[var(--t-heading)]">
                        {subFieldLabel}
                      </span>
                      <span className="text-[var(--t-border-input)]" aria-hidden="true">
                        ·
                      </span>
                      <span>
                        Paid by{' '}
                        <strong className="font-semibold text-[var(--t-heading)]">
                          {payer ? payer.name : 'Unknown'}
                        </strong>
                      </span>
                      <span className="text-[var(--t-border-input)]" aria-hidden="true">
                        ·
                      </span>
                      <span>
                        {participants.length}/{friends.length}{' '}
                        <span className="hidden sm:inline">split </span>(
                        {expense.splitMode === 'custom' ? 'Custom' : 'Equal'})
                      </span>
                    </div>

                    <p className="text-[11px] sm:text-xs text-[var(--t-text-muted)] leading-snug sm:leading-relaxed line-clamp-1 sm:line-clamp-none">
                      Split among: {participantSummary}
                      {expense.notes ? ` — ${expense.notes}` : ''}
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row items-end sm:items-center justify-end gap-1 sm:gap-3.5 shrink-0">
                    <div className="text-right">
                      <p className="font-mono tabular-nums text-[13px] sm:text-[15px] font-semibold text-[var(--t-heading)] leading-snug">
                        {formatCents(expense.amountCents, currency)}
                      </p>
                      <p className="font-mono tabular-nums text-[10px] sm:text-xs text-[var(--t-text-muted)] mt-0.5">
                        {selectedShare !== null
                          ? `${activeFilterFriend?.name}: ${formatCents(selectedShare, currency)}`
                          : perPersonEqual !== null
                          ? `${formatCents(perPersonEqual, currency)} / person`
                          : 'Custom shares'}
                      </p>
                    </div>

                    <div className="flex items-center gap-0.5">
                      <button
                        type="button"
                        onClick={() => onEditExpense(expense)}
                        aria-label={`Edit ${expense.title}`}
                        className="inline-flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-lg text-[var(--t-text-muted)] hover:text-[var(--t-heading)] hover:bg-[var(--t-surface-hover)] transition-colors"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteExpense(expense.id)}
                        aria-label={`Delete ${expense.title}`}
                        className="inline-flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-lg text-[var(--t-text-muted)] hover:text-[var(--t-negative)] hover:bg-[var(--t-negative-bg)] transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Recorded Settlements History */}
      {settlements.length > 0 && (
        <section
          aria-labelledby="recorded-settlements-heading"
          className="bg-[var(--t-surface)] border border-[var(--t-border)] rounded-xl overflow-hidden shadow-[var(--t-shadow)]"
        >
          <div className="px-3 sm:px-6 py-2.5 sm:py-4 border-b border-[var(--t-border-subtle)] flex items-center justify-between">
            <div>
              <h2
                id="recorded-settlements-heading"
                className="font-display text-base sm:text-lg font-bold text-[var(--t-heading)]"
              >
                Recorded Settlements
              </h2>
              <p className="text-[11px] sm:text-xs text-[var(--t-text-muted)] mt-0.5">
                Payments marked as settled reduce live balances automatically.
              </p>
            </div>
            <span className="text-[11px] sm:text-xs font-mono tabular-nums text-[var(--t-text-muted)]">
              {settlements.length} paid
            </span>
          </div>

          <ul className="divide-y divide-[var(--t-border-subtle)]">
            {settlements.map((s) => {
              const from = friendMap.get(s.fromId)?.name ?? 'Unknown';
              const to = friendMap.get(s.toId)?.name ?? 'Unknown';
              return (
                <li
                  key={s.id}
                  className="px-3 sm:px-6 py-2.5 sm:py-3.5 flex items-center justify-between gap-3 sm:gap-4"
                >
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-medium text-[var(--t-heading)]">
                      {from} paid {to}
                    </p>
                    <p className="text-[11px] sm:text-xs text-[var(--t-text-muted)] mt-0.5">
                      Settled on {formatShortDate(s.date)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                    <span className="font-mono tabular-nums text-xs sm:text-sm font-semibold text-[var(--t-positive)]">
                      {formatCents(s.amountCents, currency)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onDeleteSettlement(s.id)}
                      aria-label={`Undo settlement ${from} to ${to}`}
                      className="inline-flex items-center gap-1 h-7 sm:h-8 px-2 sm:px-2.5 rounded-lg text-[11px] sm:text-xs font-medium text-[var(--t-text-secondary)] hover:text-[var(--t-heading)] hover:bg-[var(--t-surface-hover)] transition-colors"
                    >
                      <RotateCcw className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                      <span>Undo</span>
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
