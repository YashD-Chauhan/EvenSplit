import React, { useEffect, useRef, useState } from 'react';
import { Plus, X } from 'lucide-react';
import type {
  CurrencyCode,
  Expense,
  ExpenseCategory,
  Friend,
  SplitMode,
  SubFieldOption,
} from '../types/trip';
import {
  CURRENCIES,
  formatCents,
  parseAmountToCents,
  validateExpenseInput,
} from '../utils/ledger';

interface ExpenseModalProps {
  open: boolean;
  editingExpense: Expense | null;
  friends: Friend[];
  subFields: SubFieldOption[];
  fieldLabel: string;
  placeholderExpense?: string;
  currency: CurrencyCode;
  onAddSubField: (label: string) => SubFieldOption | null;
  onClose: () => void;
  onSave: (expenseData: Omit<Expense, 'id'>, existingId?: string) => void;
}

function centsToInputString(cents: number, currency: CurrencyCode): string {
  const decimals = CURRENCIES[currency].decimals;
  if (decimals === 0) return String(Math.round(cents / 100));
  return (cents / 100).toFixed(2);
}

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function ExpenseModal({
  open,
  editingExpense,
  friends,
  subFields,
  fieldLabel,
  placeholderExpense,
  currency,
  onAddSubField,
  onClose,
  onSave,
}: ExpenseModalProps) {
  const [title, setTitle] = useState('');
  const [amountInput, setAmountInput] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>(
    subFields[0]?.id ?? 'other'
  );
  const [date, setDate] = useState(getTodayIso());
  const [paidById, setPaidById] = useState('');
  const [splitMode, setSplitMode] = useState<SplitMode>('equal');
  const [participantIds, setParticipantIds] = useState<string[]>([]);
  const [customInputs, setCustomInputs] = useState<Record<string, string>>({});
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [addingSubField, setAddingSubField] = useState(false);
  const [newSubFieldDraft, setNewSubFieldDraft] = useState('');
  const [subFieldHint, setSubFieldHint] = useState<string | null>(null);
  const initializedKeyRef = useRef<string | null>(null);

  useEffect(() => {
    if (!open) {
      initializedKeyRef.current = null;
      return;
    }

    const initKey = editingExpense ? `edit:${editingExpense.id}` : 'new';
    if (initializedKeyRef.current === initKey) {
      return;
    }
    initializedKeyRef.current = initKey;

    if (editingExpense) {
      setTitle(editingExpense.title);
      setAmountInput(centsToInputString(editingExpense.amountCents, currency));
      setCategory(editingExpense.category);
      setDate(editingExpense.date);
      setPaidById(editingExpense.paidById);
      setSplitMode(editingExpense.splitMode);
      setParticipantIds(editingExpense.participantIds);
      const nextCustom: Record<string, string> = {};
      if (editingExpense.customSharesCents) {
        for (const [id, cents] of Object.entries(editingExpense.customSharesCents)) {
          nextCustom[id] = centsToInputString(cents, currency);
        }
      }
      setCustomInputs(nextCustom);
      setNotes(editingExpense.notes ?? '');
    } else {
      setTitle('');
      setAmountInput('');
      setCategory(subFields[0]?.id ?? 'other');
      setDate(getTodayIso());
      setPaidById(friends[0]?.id ?? '');
      setSplitMode('equal');
      setParticipantIds(friends.map((f) => f.id));
      setCustomInputs({});
      setNotes('');
    }
    setErrors({});
    setAddingSubField(false);
    setNewSubFieldDraft('');
    setSubFieldHint(null);
  }, [open, editingExpense, friends, currency, subFields]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const parsedAmountCents = parseAmountToCents(amountInput, currency);
  const currencyConfig = CURRENCIES[currency];

  const handleCreateInlineSubField = () => {
    const trimmed = newSubFieldDraft.trim();
    if (!trimmed) {
      setSubFieldHint('Enter a sub-field name.');
      return;
    }
    const created = onAddSubField(trimmed);
    if (!created) {
      setSubFieldHint('That sub-field already exists.');
      return;
    }
    setCategory(created.id);
    setNewSubFieldDraft('');
    setSubFieldHint(null);
    setAddingSubField(false);
  };

  const toggleParticipant = (friendId: string) => {
    setParticipantIds((prev) =>
      prev.includes(friendId)
        ? prev.filter((id) => id !== friendId)
        : [...prev, friendId]
    );
    setErrors((prev) => {
      if (!prev.participants && !prev.customShares) return prev;
      const next = { ...prev };
      delete next.participants;
      delete next.customShares;
      return next;
    });
  };

  const selectAllParticipants = () => {
    setParticipantIds(friends.map((f) => f.id));
    setErrors((prev) => {
      const next = { ...prev };
      delete next.participants;
      return next;
    });
  };

  const clearParticipants = () => {
    setParticipantIds([]);
  };

  const switchSplitMode = (mode: SplitMode) => {
    setSplitMode(mode);
    if (mode === 'custom' && parsedAmountCents && participantIds.length > 0) {
      const hasAny = participantIds.some(
        (id) => (customInputs[id] ?? '').trim() !== ''
      );
      if (!hasAny) {
        const base = Math.floor(parsedAmountCents / participantIds.length);
        let rem = parsedAmountCents - base * participantIds.length;
        const seeded: Record<string, string> = {};
        for (const id of participantIds) {
          const share = base + (rem > 0 ? 1 : 0);
          if (rem > 0) rem -= 1;
          seeded[id] = centsToInputString(share, currency);
        }
        setCustomInputs(seeded);
      }
    }
    setErrors((prev) => {
      const next = { ...prev };
      delete next.customShares;
      return next;
    });
  };

  const buildCustomSharesCents = (): Record<string, number> => {
    const out: Record<string, number> = {};
    for (const id of participantIds) {
      const raw = (customInputs[id] ?? '').replace(/,/g, '').trim();
      if (!raw) {
        out[id] = 0;
      } else {
        const num = Number(raw);
        if (!Number.isFinite(num)) {
          out[id] = -1;
        } else {
          out[id] =
            currencyConfig.decimals === 0
              ? Math.round(num) * 100
              : Math.round(num * 100);
        }
      }
    }
    return out;
  };

  const liveCustomShares = splitMode === 'custom' ? buildCustomSharesCents() : {};
  const customAllocatedCents =
    splitMode === 'custom'
      ? participantIds.reduce((acc, id) => acc + Math.max(0, liveCustomShares[id] ?? 0), 0)
      : 0;
  const customRemainingCents =
    parsedAmountCents !== null ? parsedAmountCents - customAllocatedCents : 0;

  const equalPreviewCents =
    parsedAmountCents && participantIds.length > 0
      ? Math.round(parsedAmountCents / participantIds.length)
      : 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const customSharesCents = splitMode === 'custom' ? buildCustomSharesCents() : undefined;

    const validation = validateExpenseInput({
      title,
      amountCents: parsedAmountCents,
      paidById,
      participantIds,
      splitMode,
      customSharesCents,
      validFriendIds: friends.map((f) => f.id),
    });

    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    onSave(
      {
        title: title.trim(),
        amountCents: parsedAmountCents!,
        category: category || subFields[0]?.id || 'other',
        date: date || getTodayIso(),
        paidById,
        splitMode,
        participantIds,
        customSharesCents,
        notes: notes.trim() || undefined,
      },
      editingExpense?.id
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--t-backdrop)] backdrop-blur-[1px] overflow-y-auto"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="expense-modal-title"
        className="w-full max-w-xl bg-[var(--t-surface)] border border-[var(--t-border)] rounded-xl shadow-xl overflow-hidden my-auto"
      >
        <div className="px-6 py-4 border-b border-[var(--t-border-subtle)] flex items-center justify-between gap-4">
          <h2
            id="expense-modal-title"
            className="font-display text-xl font-bold text-[var(--t-heading)] tracking-tight"
          >
            {editingExpense ? 'Edit Receipt' : 'Add Shared Expense'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-[var(--t-text-muted)] hover:text-[var(--t-heading)] hover:bg-[var(--t-surface-hover)] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="p-6 space-y-5 max-h-[82vh] overflow-y-auto">
          {/* Description & Amount */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label
                htmlFor="expense-title"
                className="block text-xs font-semibold text-[var(--t-text-secondary)] mb-1.5"
              >
                Receipt Description
              </label>
              <input
                id="expense-title"
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (errors.title) setErrors((p) => ({ ...p, title: '' }));
                }}
                placeholder={
                  placeholderExpense ?? 'e.g. Shared Purchase, Group Meal, Supplies'
                }
                autoFocus
                className={`w-full h-10 px-3 text-sm bg-[var(--t-input)] border rounded-lg text-[var(--t-text)] placeholder:text-[var(--t-placeholder)] focus:outline-none focus:ring-2 transition-colors ${
                  errors.title
                    ? 'border-[var(--t-negative)] focus:border-[var(--t-negative)] focus:ring-[var(--t-negative-bg)]'
                    : 'border-[var(--t-border-input)] focus:border-[var(--t-secondary)] focus:ring-[var(--t-soft-border)]'
                }`}
              />
              {errors.title && (
                <p role="alert" className="mt-1 text-xs text-[var(--t-negative)]">
                  {errors.title}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="expense-amount"
                className="block text-xs font-semibold text-[var(--t-text-secondary)] mb-1.5"
              >
                Amount ({currencyConfig.symbol})
              </label>
              <input
                id="expense-amount"
                type="number"
                inputMode="decimal"
                step={currencyConfig.decimals === 0 ? '1' : '0.01'}
                min="0"
                value={amountInput}
                onChange={(e) => {
                  setAmountInput(e.target.value);
                  if (errors.amount) setErrors((p) => ({ ...p, amount: '' }));
                }}
                placeholder={currencyConfig.decimals === 0 ? '12000' : '4500.00'}
                className={`w-full h-10 px-3 text-sm font-mono tabular-nums bg-[var(--t-input)] border rounded-lg text-[var(--t-text)] placeholder:text-[var(--t-placeholder)] focus:outline-none focus:ring-2 transition-colors ${
                  errors.amount
                    ? 'border-[var(--t-negative)] focus:border-[var(--t-negative)] focus:ring-[var(--t-negative-bg)]'
                    : 'border-[var(--t-border-input)] focus:border-[var(--t-secondary)] focus:ring-[var(--t-soft-border)]'
                }`}
              />
              {errors.amount && (
                <p role="alert" className="mt-1 text-xs text-[var(--t-negative)]">
                  {errors.amount}
                </p>
              )}
            </div>
          </div>

          {/* Dynamic Sub-Field Selector */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="block text-xs font-semibold text-[var(--t-text-secondary)]">
                {fieldLabel} Sub-Field
              </span>
              <button
                type="button"
                onClick={() => {
                  setAddingSubField((prev) => !prev);
                  setSubFieldHint(null);
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--t-secondary)] hover:underline whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add sub-field</span>
              </button>
            </div>

            <div
              role="group"
              aria-label="Expense sub-field"
              className="flex flex-wrap items-center gap-1.5 p-1.5 bg-[var(--t-surface-alt)] border border-[var(--t-border)] rounded-lg"
            >
              {subFields.map((sf) => {
                const active = category === sf.id;
                return (
                  <button
                    key={sf.id}
                    type="button"
                    onClick={() => setCategory(sf.id)}
                    aria-pressed={active}
                    className={`h-8 px-3 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[var(--t-primary)] text-[var(--t-primary-fg)] shadow-xs'
                        : 'text-[var(--t-text-secondary)] hover:text-[var(--t-heading)] hover:bg-[var(--t-surface-hover)]'
                    }`}
                  >
                    {sf.label}
                  </button>
                );
              })}
            </div>

            {addingSubField && (
              <div className="flex items-center gap-2 pt-0.5">
                <label htmlFor="modal-new-subfield-input" className="sr-only">
                  New sub-field name
                </label>
                <input
                  id="modal-new-subfield-input"
                  type="text"
                  value={newSubFieldDraft}
                  onChange={(e) => {
                    setNewSubFieldDraft(e.target.value);
                    if (subFieldHint) setSubFieldHint(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleCreateInlineSubField();
                    }
                  }}
                  placeholder="Enter new sub-field name..."
                  className="flex-1 min-w-0 h-8 px-2.5 text-xs bg-[var(--t-input)] border border-[var(--t-border-input)] rounded-md text-[var(--t-text)] placeholder:text-[var(--t-placeholder)] focus:outline-none focus:border-[var(--t-secondary)]"
                />
                <button
                  type="button"
                  onClick={handleCreateInlineSubField}
                  className="h-8 px-3 rounded-md bg-[var(--t-primary)] text-[var(--t-primary-fg)] text-xs font-semibold hover:bg-[var(--t-primary-hover)] transition-colors whitespace-nowrap"
                >
                  Add
                </button>
              </div>
            )}
            {subFieldHint && (
              <p role="alert" className="text-xs text-[var(--t-negative)]">
                {subFieldHint}
              </p>
            )}
          </div>

          {/* Paid By & Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="expense-payer"
                className="block text-xs font-semibold text-[var(--t-text-secondary)] mb-1.5"
              >
                Paid By
              </label>
              <select
                id="expense-payer"
                value={paidById}
                onChange={(e) => {
                  setPaidById(e.target.value);
                  if (errors.paidById) setErrors((p) => ({ ...p, paidById: '' }));
                }}
                className="w-full h-10 px-3 text-sm bg-[var(--t-input)] border border-[var(--t-border-input)] rounded-lg text-[var(--t-text)] focus:outline-none focus:border-[var(--t-secondary)] focus:ring-2 focus:ring-[var(--t-soft-border)] transition-colors"
              >
                {friends.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name}
                  </option>
                ))}
              </select>
              {errors.paidById && (
                <p role="alert" className="mt-1 text-xs text-[var(--t-negative)]">
                  {errors.paidById}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="expense-date"
                className="block text-xs font-semibold text-[var(--t-text-secondary)] mb-1.5"
              >
                Receipt Date
              </label>
              <input
                id="expense-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full h-10 px-3 text-sm bg-[var(--t-input)] border border-[var(--t-border-input)] rounded-lg text-[var(--t-text)] focus:outline-none focus:border-[var(--t-secondary)] focus:ring-2 focus:ring-[var(--t-soft-border)] transition-colors"
              />
            </div>
          </div>

          {/* Who Participated & Split Mode */}
          <div className="pt-3 border-t border-[var(--t-border-subtle)] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-xs font-semibold text-[var(--t-text-secondary)]">
                  Who Participated ({participantIds.length} of {friends.length})
                </span>
                <div className="flex items-center gap-3 mt-0.5 text-xs">
                  <button
                    type="button"
                    onClick={selectAllParticipants}
                    className="font-semibold text-[var(--t-secondary)] hover:underline"
                  >
                    Select all
                  </button>
                  <button
                    type="button"
                    onClick={clearParticipants}
                    className="font-medium text-[var(--t-text-muted)] hover:text-[var(--t-heading)] hover:underline"
                  >
                    Clear
                  </button>
                </div>
              </div>

              <div
                role="group"
                aria-label="Split method"
                className="inline-flex items-center p-1 bg-[var(--t-surface-alt)] border border-[var(--t-border)] rounded-lg"
              >
                <button
                  type="button"
                  onClick={() => switchSplitMode('equal')}
                  aria-pressed={splitMode === 'equal'}
                  className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                    splitMode === 'equal'
                      ? 'bg-[var(--t-primary)] text-[var(--t-primary-fg)] shadow-xs'
                      : 'text-[var(--t-text-secondary)] hover:text-[var(--t-heading)]'
                  }`}
                >
                  Equal Split
                </button>
                <button
                  type="button"
                  onClick={() => switchSplitMode('custom')}
                  aria-pressed={splitMode === 'custom'}
                  className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                    splitMode === 'custom'
                      ? 'bg-[var(--t-primary)] text-[var(--t-primary-fg)] shadow-xs'
                      : 'text-[var(--t-text-secondary)] hover:text-[var(--t-heading)]'
                  }`}
                >
                  Custom Amounts
                </button>
              </div>
            </div>

            <div className="border border-[var(--t-border)] bg-[var(--t-surface-alt)] rounded-lg divide-y divide-[var(--t-border-subtle)]">
              {friends.map((friend) => {
                const checked = participantIds.includes(friend.id);
                return (
                  <div
                    key={friend.id}
                    className="px-3.5 py-2.5 flex items-center justify-between gap-3"
                  >
                    <label className="flex items-center gap-3 cursor-pointer flex-1 min-w-0">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleParticipant(friend.id)}
                        className="w-4 h-4 rounded border-[var(--t-border-input)] accent-[var(--t-primary)]"
                      />
                      <span className="text-sm font-medium text-[var(--t-heading)] truncate">
                        {friend.name}
                      </span>
                    </label>

                    {splitMode === 'equal' ? (
                      <span className="font-mono tabular-nums text-xs text-[var(--t-text-muted)] shrink-0">
                        {checked && parsedAmountCents
                          ? formatCents(equalPreviewCents, currency)
                          : formatCents(0, currency)}
                      </span>
                    ) : (
                      <div className="w-28 shrink-0">
                        <label
                          htmlFor={`custom-share-${friend.id}`}
                          className="sr-only"
                        >
                          Custom share for {friend.name}
                        </label>
                        <input
                          id={`custom-share-${friend.id}`}
                          type="number"
                          inputMode="decimal"
                          step={currencyConfig.decimals === 0 ? '1' : '0.01'}
                          min="0"
                          disabled={!checked}
                          value={checked ? customInputs[friend.id] ?? '' : ''}
                          onChange={(e) => {
                            const val = e.target.value;
                            setCustomInputs((prev) => ({
                              ...prev,
                              [friend.id]: val,
                            }));
                            if (errors.customShares) {
                              setErrors((p) => ({ ...p, customShares: '' }));
                            }
                          }}
                          placeholder="0.00"
                          className="w-full h-8 px-2 text-right font-mono tabular-nums text-xs bg-[var(--t-input)] border border-[var(--t-border-input)] rounded-md text-[var(--t-text)] disabled:opacity-50 focus:outline-none focus:border-[var(--t-secondary)]"
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {splitMode === 'custom' && parsedAmountCents !== null && (
              <div className="flex items-center justify-between text-xs px-1">
                <span className="text-[var(--t-text-muted)]">
                  Allocated: {formatCents(customAllocatedCents, currency)} of{' '}
                  {formatCents(parsedAmountCents, currency)}
                </span>
                <span
                  className={`font-mono tabular-nums font-semibold ${
                    customRemainingCents === 0
                      ? 'text-[var(--t-positive)]'
                      : 'text-[var(--t-negative)]'
                  }`}
                >
                  {customRemainingCents === 0
                    ? 'Matches total'
                    : customRemainingCents > 0
                    ? `${formatCents(customRemainingCents, currency)} left`
                    : `${formatCents(Math.abs(customRemainingCents), currency)} over`}
                </span>
              </div>
            )}

            {errors.participants && (
              <p role="alert" className="text-xs text-[var(--t-negative)]">
                {errors.participants}
              </p>
            )}
            {errors.customShares && (
              <p role="alert" className="text-xs text-[var(--t-negative)]">
                {errors.customShares}
              </p>
            )}
          </div>

          {/* Optional Note */}
          <div>
            <label
              htmlFor="expense-notes"
              className="block text-xs font-semibold text-[var(--t-text-secondary)] mb-1.5"
            >
              Note (optional)
            </label>
            <input
              id="expense-notes"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Includes 10% service charge, room 402"
              className="w-full h-10 px-3 text-sm bg-[var(--t-input)] border border-[var(--t-border-input)] rounded-lg text-[var(--t-text)] placeholder:text-[var(--t-placeholder)] focus:outline-none focus:border-[var(--t-secondary)] focus:ring-2 focus:ring-[var(--t-soft-border)] transition-colors"
            />
          </div>

          {/* Footer Buttons */}
          <div className="pt-3 border-t border-[var(--t-border-subtle)] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="h-10 px-4 rounded-lg border border-[var(--t-border-input)] bg-[var(--t-surface)] text-sm font-semibold text-[var(--t-text)] hover:bg-[var(--t-surface-hover)] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-10 px-5 rounded-lg bg-[var(--t-primary)] text-[var(--t-primary-fg)] text-sm font-semibold hover:bg-[var(--t-primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--t-primary)] focus-visible:ring-offset-2 transition-colors"
            >
              {editingExpense ? 'Update Expense' : 'Save Expense'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
