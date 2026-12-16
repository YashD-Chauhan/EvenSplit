import React, { useState } from 'react';
import { Plus, X } from 'lucide-react';
import type { FieldTemplate, SubFieldOption } from '../types/trip';
import { createSubFieldOption, PRESET_FIELDS } from '../utils/fields';

export const CUSTOM_FIELD_ID = '__custom__';

interface FieldLayerPickerProps {
  customFields: FieldTemplate[];
  selectedFieldId: string;
  customFieldName: string;
  subFields: SubFieldOption[];
  onSelectField: (fieldId: string) => void;
  onCustomFieldNameChange: (name: string) => void;
  onSubFieldsChange: (next: SubFieldOption[]) => void;
  idPrefix: string;
}

export function FieldLayerPicker({
  customFields,
  selectedFieldId,
  customFieldName,
  subFields,
  onSelectField,
  onCustomFieldNameChange,
  onSubFieldsChange,
  idPrefix,
}: FieldLayerPickerProps) {
  const [subFieldDraft, setSubFieldDraft] = useState('');
  const [subFieldHint, setSubFieldHint] = useState<string | null>(null);

  const allTemplates = [...PRESET_FIELDS, ...customFields];
  const isCustom = selectedFieldId === CUSTOM_FIELD_ID;

  const handleAddSubField = () => {
    const rawParts = subFieldDraft
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (rawParts.length === 0) {
      setSubFieldHint('Enter a sub-field name first.');
      return;
    }

    let next = [...subFields];
    let addedAny = false;
    for (const part of rawParts) {
      const created = createSubFieldOption(part, next);
      if (created) {
        next = [...next, created];
        addedAny = true;
      }
    }

    if (!addedAny) {
      setSubFieldHint('That sub-field already exists.');
      return;
    }

    onSubFieldsChange(next);
    setSubFieldDraft('');
    setSubFieldHint(null);
  };

  const handleRemoveSubField = (id: string) => {
    onSubFieldsChange(subFields.filter((s) => s.id !== id));
    if (subFieldHint) setSubFieldHint(null);
  };

  return (
    <div className="space-y-3">
      {/* Layer 1: Choose Project / Ledger Field */}
      <div>
        <span className="block text-xs font-semibold text-[var(--t-text-secondary)] mb-1.5">
          Field / Type
        </span>
        <div
          role="group"
          aria-label="Choose project field"
          className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 sm:gap-2"
        >
          {allTemplates.map((tpl) => {
            const active = selectedFieldId === tpl.id;
            return (
              <button
                key={tpl.id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  onSelectField(tpl.id);
                  setSubFieldHint(null);
                }}
                className={`text-left px-2.5 py-2 rounded-lg border transition-colors ${
                  active
                    ? 'bg-[var(--t-primary)] border-[var(--t-primary)] text-[var(--t-primary-fg)] shadow-xs'
                    : 'bg-[var(--t-surface-alt)] border-[var(--t-border)] text-[var(--t-heading)] hover:border-[var(--t-secondary)] hover:bg-[var(--t-surface-hover)]'
                }`}
              >
                <span className="block text-xs sm:text-[13px] font-semibold leading-tight truncate">
                  {tpl.label}
                </span>
                <span
                  className={`block text-[10px] mt-0.5 truncate ${
                    active ? 'opacity-80' : 'text-[var(--t-text-muted)]'
                  }`}
                >
                  {tpl.subtitle}
                </span>
              </button>
            );
          })}

          <button
            type="button"
            aria-pressed={isCustom}
            onClick={() => {
              onSelectField(CUSTOM_FIELD_ID);
              setSubFieldHint(null);
            }}
            className={`text-left px-2.5 py-2 rounded-lg border transition-colors ${
              isCustom
                ? 'bg-[var(--t-primary)] border-[var(--t-primary)] text-[var(--t-primary-fg)] shadow-xs'
                : 'bg-[var(--t-surface)] border-dashed border-[var(--t-border-input)] text-[var(--t-text)] hover:border-[var(--t-secondary)] hover:bg-[var(--t-surface-hover)]'
            }`}
          >
            <span className="flex items-center gap-1 text-xs sm:text-[13px] font-semibold leading-tight">
              <Plus className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">Custom</span>
            </span>
            <span
              className={`block text-[10px] mt-0.5 truncate ${
                isCustom ? 'opacity-80' : 'text-[var(--t-text-muted)]'
              }`}
            >
              Add your own
            </span>
          </button>
        </div>
      </div>

      {/* Custom Field Name Input */}
      {isCustom && (
        <div>
          <label
            htmlFor={`${idPrefix}-custom-field-name`}
            className="block text-xs font-semibold text-[var(--t-text-secondary)] mb-1.5"
          >
            Custom Field Name
          </label>
          <input
            id={`${idPrefix}-custom-field-name`}
            type="text"
            value={customFieldName}
            onChange={(e) => onCustomFieldNameChange(e.target.value)}
            placeholder="e.g. Wedding, Flatmates, Hackathon, Club Event"
            className="w-full h-9 sm:h-10 px-3 text-sm bg-[var(--t-input)] border border-[var(--t-border-input)] rounded-lg text-[var(--t-text)] placeholder:text-[var(--t-placeholder)] focus:outline-none focus:border-[var(--t-secondary)] focus:ring-2 focus:ring-[var(--t-soft-border)] transition-colors"
          />
        </div>
      )}

      {/* Layer 2: Personalized Expense Sub-Fields */}
      <div className="p-2.5 sm:p-3 bg-[var(--t-surface-alt)] border border-[var(--t-border)] rounded-lg space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[var(--t-text-secondary)]">
            Expense Sub-Fields
          </span>
          <span className="text-[11px] text-[var(--t-text-muted)]">
            {subFields.length} {subFields.length === 1 ? 'sub-field' : 'sub-fields'}
          </span>
        </div>

        {subFields.length > 0 ? (
          <div className="flex flex-wrap items-center gap-1.5" data-testid={`${idPrefix}-subfields-list`}>
            {subFields.map((sf) => (
              <button
                key={sf.id}
                type="button"
                onClick={() => handleRemoveSubField(sf.id)}
                aria-label={`Remove sub-field ${sf.label}`}
                title={`Remove ${sf.label}`}
                className="inline-flex items-center gap-1 h-7 px-2.5 rounded-md bg-[var(--t-surface)] border border-[var(--t-border-input)] text-xs font-medium text-[var(--t-text)] hover:border-[var(--t-negative)] hover:bg-[var(--t-negative-bg)] hover:text-[var(--t-negative)] transition-colors whitespace-nowrap"
              >
                <span>{sf.label}</span>
                <X className="w-3 h-3 opacity-70" />
              </button>
            ))}
          </div>
        ) : (
          <p className="text-[11px] text-[var(--t-text-muted)]">
            Add expense sub-fields below (e.g. Venue, Decor, Catering).
          </p>
        )}

        <div className="flex items-center gap-1.5">
          <label htmlFor={`${idPrefix}-new-subfield`} className="sr-only">
            Add expense sub-field
          </label>
          <input
            id={`${idPrefix}-new-subfield`}
            type="text"
            value={subFieldDraft}
            onChange={(e) => {
              setSubFieldDraft(e.target.value);
              if (subFieldHint) setSubFieldHint(null);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddSubField();
              }
            }}
            placeholder="Add sub-field (comma-separated or one at a time)..."
            className="flex-1 min-w-0 h-8 px-2.5 text-xs bg-[var(--t-input)] border border-[var(--t-border-input)] rounded-md text-[var(--t-text)] placeholder:text-[var(--t-placeholder)] focus:outline-none focus:border-[var(--t-secondary)]"
          />
          <button
            type="button"
            onClick={handleAddSubField}
            className="inline-flex items-center gap-1 h-8 px-2.5 rounded-md border border-[var(--t-secondary)] bg-[var(--t-surface)] text-xs font-semibold text-[var(--t-secondary)] hover:bg-[var(--t-primary)] hover:border-[var(--t-primary)] hover:text-[var(--t-primary-fg)] transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-3 h-3" />
            <span>Add</span>
          </button>
        </div>

        {subFieldHint && (
          <p role="alert" className="text-[11px] text-[var(--t-negative)]">
            {subFieldHint}
          </p>
        )}
      </div>
    </div>
  );
}
