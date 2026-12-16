import React, { useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  Plus,
  QrCode,
  Trash2,
  Upload,
} from 'lucide-react';
import type {
  CurrencyCode,
  FieldTemplate,
  SubFieldOption,
  Trip,
} from '../types/trip';
import { CURRENCIES } from '../utils/ledger';
import {
  DEFAULT_FIELD,
  getFieldTemplate,
  slugifyFieldId,
} from '../utils/fields';
import { compressQrImageFile } from '../utils/payment';
import type { SeasonalThemeDefinition, ThemeMode } from '../utils/themes';
import { CUSTOM_FIELD_ID, FieldLayerPicker } from './FieldLayerPicker';
import {
  CardSeasonalArt,
  SeasonalBrandIcon,
  TopBarHangingMotifs,
} from './SeasonalDecorations';
import { ThemeModeToggle } from './ThemeModeToggle';

export interface NewTravelerInput {
  name: string;
  paymentId?: string;
  paymentQrImage?: string;
}

export interface CreateLedgerPayload {
  name: string;
  fieldId: string;
  fieldLabel: string;
  subFields: SubFieldOption[];
  isCustomField: boolean;
  currency: CurrencyCode;
  travelers: NewTravelerInput[];
}

interface WelcomeSetupProps {
  customFields: FieldTemplate[];
  savedTrips: Trip[];
  activeTheme: SeasonalThemeDefinition;
  activeMode: ThemeMode;
  onChangeThemeMode: (mode: ThemeMode) => void;
  onCreateTrip: (payload: CreateLedgerPayload) => void;
  onOpenSavedTrip: (tripId: string) => void;
  onDeleteSavedTrip: (tripId: string) => void;
}

interface TravelerRow {
  key: string;
  name: string;
  paymentId: string;
  paymentQrImage?: string;
}

function makeRow(index: number): TravelerRow {
  return {
    key: `row-${Date.now()}-${index}-${Math.random().toString(36).slice(2, 6)}`,
    name: '',
    paymentId: '',
  };
}

export function WelcomeSetup({
  customFields,
  savedTrips,
  activeTheme,
  activeMode,
  onChangeThemeMode,
  onCreateTrip,
  onOpenSavedTrip,
  onDeleteSavedTrip,
}: WelcomeSetupProps) {
  const [selectedFieldId, setSelectedFieldId] = useState<string>(DEFAULT_FIELD.id);
  const [customFieldName, setCustomFieldName] = useState('');
  const [subFields, setSubFields] = useState<SubFieldOption[]>(() =>
    DEFAULT_FIELD.subFields.map((s) => ({ ...s }))
  );
  const [tripName, setTripName] = useState('');
  const [currency, setCurrency] = useState<CurrencyCode>('INR');
  const [rows, setRows] = useState<TravelerRow[]>(() => [makeRow(1), makeRow(2)]);
  const [error, setError] = useState<string | null>(null);
  const [uploadingRowKey, setUploadingRowKey] = useState<string | null>(null);
  const fileRefs = useRef<Record<string, HTMLInputElement | null>>({});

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

  const updateRow = (key: string, patch: Partial<TravelerRow>) => {
    setRows((prev) => prev.map((r) => (r.key === key ? { ...r, ...patch } : r)));
    if (error) setError(null);
  };

  const addRow = () => {
    setRows((prev) => [...prev, makeRow(prev.length + 1)]);
  };

  const removeRow = (key: string) => {
    setRows((prev) => (prev.length <= 2 ? prev : prev.filter((r) => r.key !== key)));
  };

  const handleRowQrUpload = async (
    key: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingRowKey(key);
    setError(null);
    try {
      const compressed = await compressQrImageFile(file);
      updateRow(key, { paymentQrImage: compressed });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not load that QR code image.'
      );
    } finally {
      setUploadingRowKey(null);
      const input = fileRefs.current[key];
      if (input) input.value = '';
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

    const cleanedTripName = tripName.trim();
    if (!cleanedTripName) {
      setError('Enter a name for your ledger or project.');
      return;
    }

    const seen = new Set<string>();
    const travelers: NewTravelerInput[] = [];
    for (const row of rows) {
      const trimmed = row.name.trim();
      if (!trimmed) continue;
      const lower = trimmed.toLowerCase();
      if (seen.has(lower)) {
        setError(`Duplicate member name: ${trimmed}`);
        return;
      }
      seen.add(lower);
      travelers.push({
        name: trimmed,
        paymentId: row.paymentId.trim() || undefined,
        paymentQrImage: row.paymentQrImage,
      });
    }

    if (travelers.length < 2) {
      setError('Add at least two people to start splitting expenses.');
      return;
    }

    onCreateTrip({
      name: cleanedTripName,
      fieldId: isCustom ? slugifyFieldId(resolvedFieldLabel) : selectedFieldId,
      fieldLabel: resolvedFieldLabel,
      subFields,
      isCustomField: isCustom,
      currency,
      travelers,
    });
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Compact Brand Header */}
      <header className="relative h-14 sm:h-[72px] border-b border-[var(--t-border)] bg-[var(--t-header)] backdrop-blur-sm px-4 sm:px-8 flex items-center justify-between gap-3">
        <TopBarHangingMotifs themeId={activeTheme.id} mode={activeMode} />
        <div className="relative z-10 flex items-center gap-3 min-w-0">
          <div
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-[var(--t-brand-bg)] text-[var(--t-brand-fg)] flex items-center justify-center shrink-0 shadow-xs"
            aria-hidden="true"
          >
            <SeasonalBrandIcon themeId={activeTheme.id} />
          </div>
          <div className="min-w-0">
            <span className="block font-display text-base sm:text-lg font-bold tracking-tight text-[var(--t-heading)] leading-none">
              EvenSplit
            </span>
            <span className="block mt-1 text-[10px] font-semibold tracking-[0.14em] uppercase text-[var(--t-secondary)] leading-none">
              {activeTheme.editionLabel}
            </span>
          </div>
        </div>

        <div className="relative z-10 shrink-0">
          <ThemeModeToggle
            mode={activeMode}
            onChangeMode={onChangeThemeMode}
            compact
          />
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-3 sm:px-6 py-3 sm:py-5 gap-3">
        <section
          aria-labelledby="welcome-heading"
          className="relative w-full max-w-2xl bg-[var(--t-surface)] border border-[var(--t-border)] border-t-2 border-t-[var(--t-kpi-top-a)] rounded-xl shadow-[var(--t-shadow)] overflow-hidden"
        >
          <CardSeasonalArt
            themeId={activeTheme.id}
            mode={activeMode}
            variant="ledger"
          />
          <div className="relative z-10 px-4 sm:px-6 pt-4 sm:pt-5 pb-3 border-b border-[var(--t-border-subtle)]">
            <h1
              id="welcome-heading"
              className="font-display text-xl sm:text-2xl font-bold text-[var(--t-heading)] tracking-tight"
            >
              Start a Shared Ledger
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-[var(--t-text-muted)] leading-relaxed">
              Choose a field like Travel, Food, or Project—or create your own with custom expense sub-fields.
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="relative z-10 p-4 sm:px-6 sm:py-4 space-y-3.5">
            {/* Layer 1 & 2 Picker */}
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
              idPrefix="welcome"
            />

            {/* Ledger Name & Currency */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
              <div className="sm:col-span-2">
                <label
                  htmlFor="welcome-trip-name"
                  className="block text-xs font-semibold text-[var(--t-text-secondary)] mb-1.5"
                >
                  Ledger / Project Name
                </label>
                <input
                  id="welcome-trip-name"
                  type="text"
                  value={tripName}
                  onChange={(e) => {
                    setTripName(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder={
                    activeTemplate?.placeholderName ?? 'e.g. Weekend Event, House Budget'
                  }
                  className="w-full h-9 sm:h-10 px-3 text-sm bg-[var(--t-input)] border border-[var(--t-border-input)] rounded-lg text-[var(--t-text)] placeholder:text-[var(--t-placeholder)] focus:outline-none focus:border-[var(--t-secondary)] focus:ring-2 focus:ring-[var(--t-soft-border)] transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="welcome-trip-currency"
                  className="block text-xs font-semibold text-[var(--t-text-secondary)] mb-1.5"
                >
                  Currency
                </label>
                <select
                  id="welcome-trip-currency"
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                  className="w-full h-9 sm:h-10 px-3 text-sm bg-[var(--t-input)] border border-[var(--t-border-input)] rounded-lg text-[var(--t-text)] focus:outline-none focus:border-[var(--t-secondary)] focus:ring-2 focus:ring-[var(--t-soft-border)] transition-colors"
                >
                  {Object.values(CURRENCIES).map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Members + Optional QR / UPI */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--t-text-secondary)]">
                  Members &amp; Payment QR (optional)
                </span>
                <button
                  type="button"
                  onClick={addRow}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--t-secondary)] hover:text-[var(--t-heading)] transition-colors whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Member</span>
                </button>
              </div>

              <div className="space-y-2">
                {rows.map((row, index) => (
                  <div
                    key={row.key}
                    className="p-2 bg-[var(--t-surface-alt)] border border-[var(--t-border)] rounded-lg flex flex-col sm:flex-row sm:items-center gap-2"
                  >
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <label htmlFor={`traveler-name-${row.key}`} className="sr-only">
                        Member {index + 1} name
                      </label>
                      <input
                        id={`traveler-name-${row.key}`}
                        type="text"
                        value={row.name}
                        onChange={(e) => updateRow(row.key, { name: e.target.value })}
                        placeholder={`Person ${index + 1} name`}
                        className="flex-1 min-w-0 h-8 sm:h-9 px-2.5 text-sm bg-[var(--t-input)] border border-[var(--t-border-input)] rounded-md text-[var(--t-text)] placeholder:text-[var(--t-placeholder)] focus:outline-none focus:border-[var(--t-secondary)]"
                      />
                      {rows.length > 2 && (
                        <button
                          type="button"
                          onClick={() => removeRow(row.key)}
                          aria-label={`Remove member row ${index + 1}`}
                          className="sm:hidden inline-flex items-center justify-center w-8 h-8 rounded-md text-[var(--t-text-muted)] hover:text-[var(--t-negative)] hover:bg-[var(--t-negative-bg)] transition-colors shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 sm:w-[240px] shrink-0">
                      <label htmlFor={`traveler-upi-${row.key}`} className="sr-only">
                        Member {index + 1} UPI ID or payment link
                      </label>
                      <input
                        id={`traveler-upi-${row.key}`}
                        type="text"
                        value={row.paymentId}
                        onChange={(e) =>
                          updateRow(row.key, { paymentId: e.target.value })
                        }
                        placeholder="UPI ID (optional)"
                        className="flex-1 min-w-0 h-8 sm:h-9 px-2.5 text-xs font-mono bg-[var(--t-input)] border border-[var(--t-border-input)] rounded-md text-[var(--t-text)] placeholder:font-sans placeholder:text-[var(--t-placeholder)] focus:outline-none focus:border-[var(--t-secondary)]"
                      />

                      <input
                        ref={(el) => {
                          fileRefs.current[row.key] = el;
                        }}
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleRowQrUpload(row.key, e)}
                        className="sr-only"
                      />
                      <button
                        type="button"
                        disabled={uploadingRowKey === row.key}
                        onClick={() => fileRefs.current[row.key]?.click()}
                        aria-label={`Upload QR image for person ${index + 1}`}
                        title={
                          row.paymentQrImage
                            ? 'QR photo attached — click to replace'
                            : 'Upload payment QR photo'
                        }
                        className={`inline-flex items-center justify-center gap-1 h-8 sm:h-9 px-2.5 rounded-md border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                          row.paymentQrImage
                            ? 'bg-[var(--t-positive-bg)] border-[var(--t-positive)] text-[var(--t-positive)]'
                            : 'bg-[var(--t-surface)] border-[var(--t-border-input)] text-[var(--t-text-secondary)] hover:bg-[var(--t-surface-hover)]'
                        }`}
                      >
                        {row.paymentQrImage ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>QR</span>
                          </>
                        ) : (
                          <>
                            <Upload className="w-3.5 h-3.5" />
                            <span>QR</span>
                          </>
                        )}
                      </button>

                      {rows.length > 2 && (
                        <button
                          type="button"
                          onClick={() => removeRow(row.key)}
                          aria-label={`Remove member row ${index + 1}`}
                          className="hidden sm:inline-flex items-center justify-center w-8 h-9 rounded-md text-[var(--t-text-muted)] hover:text-[var(--t-negative)] hover:bg-[var(--t-negative-bg)] transition-colors shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <p className="text-[11px] text-[var(--t-text-muted)] flex items-center gap-1.5">
                <QrCode className="w-3.5 h-3.5 text-[var(--t-secondary)] shrink-0" aria-hidden="true" />
                <span>You can add or update members, sub-fields, and QR codes anytime later.</span>
              </p>
            </div>

            {error && (
              <p role="alert" className="text-xs font-medium text-[var(--t-negative)]">
                {error}
              </p>
            )}

            <div className="pt-2 border-t border-[var(--t-border-subtle)] flex items-center justify-end">
              <button
                type="submit"
                className="w-full sm:w-auto h-10 px-6 rounded-lg bg-[var(--t-primary)] text-[var(--t-primary-fg)] text-sm font-semibold hover:bg-[var(--t-primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--t-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--t-surface)] transition-colors"
              >
                Create Ledger
              </button>
            </div>
          </form>
        </section>

        {/* Saved Ledgers quick resume (only shown if user already created ledgers earlier) */}
        {savedTrips.length > 0 && (
          <section
            aria-labelledby="saved-ledgers-heading"
            className="w-full max-w-2xl bg-[var(--t-surface)] border border-[var(--t-border)] rounded-xl shadow-[var(--t-shadow)] px-4 sm:px-7 py-4"
          >
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <h2
                id="saved-ledgers-heading"
                className="font-sans text-xs font-semibold tracking-[0.08em] uppercase text-[var(--t-text-muted)]"
              >
                Saved Ledgers
              </h2>
              <span className="text-[11px] text-[var(--t-text-muted)]">
                {savedTrips.length} {savedTrips.length === 1 ? 'ledger' : 'ledgers'}
              </span>
            </div>
            <ul className="space-y-2">
              {savedTrips.map((trip) => (
                <li key={trip.id} className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenSavedTrip(trip.id)}
                    className="flex-1 min-w-0 flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg bg-[var(--t-surface-alt)] border border-[var(--t-border)] hover:border-[var(--t-secondary)] hover:bg-[var(--t-surface-hover)] text-left transition-colors"
                  >
                    <div className="min-w-0">
                      <span className="block text-sm font-semibold text-[var(--t-heading)] truncate">
                        {trip.name}
                      </span>
                      <span className="block text-xs text-[var(--t-text-muted)] truncate">
                        {trip.fieldLabel} · {trip.friends.length}{' '}
                        {trip.friends.length === 1 ? 'member' : 'members'} ·{' '}
                        {trip.expenses.length}{' '}
                        {trip.expenses.length === 1 ? 'receipt' : 'receipts'}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--t-secondary)] shrink-0">
                      <span>Open</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteSavedTrip(trip.id)}
                    aria-label={`Delete saved ledger ${trip.name}`}
                    className="p-2.5 rounded-lg border border-transparent text-[var(--t-text-muted)] hover:text-[var(--t-negative)] hover:bg-[var(--t-negative-bg)] transition-colors shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>
    </div>
  );
}
