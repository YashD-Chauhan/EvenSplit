import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { CurrencyCode, FieldTemplate, SubFieldOption } from '../types/trip';
import { CURRENCIES } from '../utils/ledger';
import {
  DEFAULT_FIELD,
  getFieldTemplate,
  slugifyFieldId,
} from '../utils/fields';
import { CUSTOM_FIELD_ID, FieldLayerPicker } from './FieldLayerPicker';
import type { CreateLedgerPayload } from './WelcomeSetup';

interface NewTripModalProps {
  open: boolean;
  customFields: FieldTemplate[];
  onClose: () => void;
  onCreate: (payload: CreateLedgerPayload) => void;
}

export function NewTripModal({
  open,
  customFields,
  onClose,
  onCreate,
}: NewTripModalProps) {
  const [selectedFieldId, setSelectedFieldId] = useState<string>(DEFAULT_FIELD.id);
  const [customFieldName, setCustomFieldName] = useState('');
  const [subFields, setSubFields] = useState<SubFieldOption[]>(() =>
    DEFAULT_FIELD.subFields.map((s) => ({ ...s }))
  );
  const [name, setName] = useState('');
  const [currency, setCurrency] = useState<CurrencyCode>('INR');
  const [membersRaw, setMembersRaw] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setSelectedFieldId(DEFAULT_FIELD.id);
    setCustomFieldName('');
    setSubFields(DEFAULT_FIELD.subFields.map((s) => ({ ...s })));
    setName('');
    setCurrency('INR');
    setMembersRaw('');
    setError(null);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const activeTemplate = getFieldTemplate(selectedFieldId, customFields);

  const handleSelectField = (nextFieldId: string) => {
    setSelectedFieldId(nextFieldId);
    if (error) setError(null);
    if (nextFieldId === CUSTOM_FIELD_ID) {
      setSubFields([]);
    } else {
      const tpl = getFieldTemplate(nextFieldId, customFields);
      if (tpl) {
        setSubFields(tpl.subFields.map((s) => ({ ...s })));
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const isCustom = selectedFieldId === CUSTOM_FIELD_ID;
    const resolvedFieldLabel = isCustom
      ? customFieldName.trim()
      : activeTemplate?.label ?? 'Travel';

    if (isCustom && !resolvedFieldLabel) {
      setError('Enter a name for your custom field.');
      return;
    }

    if (subFields.length === 0) {
      setError('Add at least one expense sub-field.');
      return;
    }

    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('Enter a ledger or project name.');
      return;
    }

    const names = Array.from(
      new Set(
        membersRaw
          .split(',')
          .map((n) => n.trim())
          .filter(Boolean)
      )
    );

    if (names.length < 2) {
      setError('Enter at least two comma-separated member names.');
      return;
    }

    onCreate({
      name: trimmedName,
      fieldId: isCustom ? slugifyFieldId(resolvedFieldLabel) : selectedFieldId,
      fieldLabel: resolvedFieldLabel,
      subFields,
      isCustomField: isCustom,
      currency,
      travelers: names.map((fname) => ({ name: fname })),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[var(--t-backdrop)] backdrop-blur-[1px] overflow-y-auto"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="new-trip-modal-title"
        className="w-full max-w-lg bg-[var(--t-surface)] border border-[var(--t-border)] rounded-xl shadow-xl overflow-hidden my-auto"
      >
        <div className="px-5 sm:px-6 py-4 border-b border-[var(--t-border-subtle)] flex items-center justify-between">
          <h2
            id="new-trip-modal-title"
            className="font-display text-xl font-bold text-[var(--t-heading)] tracking-tight"
          >
            New Shared Ledger
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close new ledger modal"
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-[var(--t-text-muted)] hover:text-[var(--t-heading)] hover:bg-[var(--t-surface-hover)] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="p-5 sm:p-6 space-y-4 max-h-[82vh] overflow-y-auto"
        >
          <FieldLayerPicker
            customFields={customFields}
            selectedFieldId={selectedFieldId}
            customFieldName={customFieldName}
            subFields={subFields}
            onSelectField={handleSelectField}
            onCustomFieldNameChange={(val) => {
              setCustomFieldName(val);
              if (error) setError(null);
            }}
            onSubFieldsChange={(next) => {
              setSubFields(next);
              if (error) setError(null);
            }}
            idPrefix="modal"
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label
                htmlFor="new-trip-name"
                className="block text-xs font-semibold text-[var(--t-text-secondary)] mb-1.5"
              >
                Ledger / Project Name
              </label>
              <input
                id="new-trip-name"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (error) setError(null);
                }}
                placeholder={
                  activeTemplate?.placeholderName ?? 'e.g. Weekend Event, Flat Expenses'
                }
                className="w-full h-10 px-3 text-sm bg-[var(--t-input)] border border-[var(--t-border-input)] rounded-lg text-[var(--t-text)] placeholder:text-[var(--t-placeholder)] focus:outline-none focus:border-[var(--t-secondary)] focus:ring-2 focus:ring-[var(--t-soft-border)]"
              />
            </div>

            <div>
              <label
                htmlFor="new-trip-currency"
                className="block text-xs font-semibold text-[var(--t-text-secondary)] mb-1.5"
              >
                Currency
              </label>
              <select
                id="new-trip-currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                className="w-full h-10 px-3 text-sm bg-[var(--t-input)] border border-[var(--t-border-input)] rounded-lg text-[var(--t-text)] focus:outline-none focus:border-[var(--t-secondary)] focus:ring-2 focus:ring-[var(--t-soft-border)]"
              >
                {Object.values(CURRENCIES).map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="new-trip-travelers"
              className="block text-xs font-semibold text-[var(--t-text-secondary)] mb-1.5"
            >
              Members (comma-separated)
            </label>
            <input
              id="new-trip-travelers"
              type="text"
              value={membersRaw}
              onChange={(e) => {
                setMembersRaw(e.target.value);
                if (error) setError(null);
              }}
              placeholder="e.g. Aarav, Meera, Rohan"
              className="w-full h-10 px-3 text-sm bg-[var(--t-input)] border border-[var(--t-border-input)] rounded-lg text-[var(--t-text)] placeholder:text-[var(--t-placeholder)] focus:outline-none focus:border-[var(--t-secondary)] focus:ring-2 focus:ring-[var(--t-soft-border)]"
            />
            <p className="mt-1 text-xs text-[var(--t-text-muted)]">
              You can add members and their payment QR codes anytime in the sidebar.
            </p>
          </div>

          {error && (
            <p role="alert" className="text-xs text-[var(--t-negative)]">
              {error}
            </p>
          )}

          <div className="pt-2 border-t border-[var(--t-border-subtle)] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="h-10 px-4 rounded-lg border border-[var(--t-border-input)] bg-[var(--t-surface)] text-sm font-semibold text-[var(--t-text)] hover:bg-[var(--t-surface-hover)] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-10 px-5 rounded-lg bg-[var(--t-primary)] text-[var(--t-primary-fg)] text-sm font-semibold hover:bg-[var(--t-primary-hover)] transition-colors"
            >
              Create Ledger
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
