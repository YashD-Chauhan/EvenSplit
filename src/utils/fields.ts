import type { FieldTemplate, SubFieldOption, Trip } from '../types/trip';

export const PRESET_FIELDS: FieldTemplate[] = [
  {
    id: 'travel',
    label: 'Travel',
    subtitle: 'Trips & getaways',
    placeholderName: 'e.g. Goa Beach Weekend',
    placeholderExpense: 'e.g. Villa Stay, Airport Cab, Breakfast',
    subFields: [
      { id: 'lodging', label: 'Lodging' },
      { id: 'meals', label: 'Meals' },
      { id: 'transit', label: 'Transit' },
      { id: 'other', label: 'Other' },
    ],
  },
  {
    id: 'food',
    label: 'Food',
    subtitle: 'Dinner, lunch & outings',
    placeholderName: 'e.g. Friday Team Dinner',
    placeholderExpense: 'e.g. Main Course, Beverages, Dessert',
    subFields: [
      { id: 'mains', label: 'Mains' },
      { id: 'drinks', label: 'Drinks' },
      { id: 'desserts', label: 'Desserts' },
      { id: 'tip-tax', label: 'Tip & Tax' },
    ],
  },
  {
    id: 'project',
    label: 'Project',
    subtitle: 'Work, college & builds',
    placeholderName: 'e.g. Capstone Prototype',
    placeholderExpense: 'e.g. Cloud Hosting, Hardware Kit, Printing',
    subFields: [
      { id: 'supplies', label: 'Supplies' },
      { id: 'software', label: 'Software' },
      { id: 'equipment', label: 'Equipment' },
      { id: 'services', label: 'Services' },
    ],
  },
];

export const DEFAULT_FIELD: FieldTemplate = PRESET_FIELDS[0];

export function slugifyFieldId(label: string): string {
  const slug = label
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug || 'custom';
}

export function createSubFieldOption(
  rawLabel: string,
  existing: SubFieldOption[] = []
): SubFieldOption | null {
  const label = rawLabel.trim();
  if (!label) return null;

  const existsByLabel = existing.some(
    (s) => s.label.toLowerCase() === label.toLowerCase()
  );
  if (existsByLabel) return null;

  const baseId = slugifyFieldId(label);
  const existingIds = new Set(existing.map((s) => s.id));
  let id = baseId;
  let counter = 2;
  while (existingIds.has(id)) {
    id = `${baseId}-${counter}`;
    counter += 1;
  }

  return { id, label };
}

export function parseSubFieldsFromList(labels: string[]): SubFieldOption[] {
  const result: SubFieldOption[] = [];
  for (const raw of labels) {
    const opt = createSubFieldOption(raw, result);
    if (opt) result.push(opt);
  }
  return result;
}

export function getFieldTemplate(
  fieldId: string,
  customFields: FieldTemplate[] = []
): FieldTemplate | undefined {
  return (
    PRESET_FIELDS.find((f) => f.id === fieldId) ??
    customFields.find((f) => f.id === fieldId)
  );
}

export function getSubFieldLabel(
  subFields: SubFieldOption[],
  categoryId: string
): string {
  const found = subFields.find((s) => s.id === categoryId);
  if (found) return found.label;
  if (!categoryId) return 'Other';
  return categoryId
    .split(/[-_]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

/**
 * Ensure any previously stored trip/ledger has valid Layer 1 (field) and
 * Layer 2 (subFields) metadata even if created before layers were added.
 */
export function normalizeTripLayers(trip: Trip): Trip {
  const fieldId = trip.fieldId || DEFAULT_FIELD.id;
  const preset = PRESET_FIELDS.find((f) => f.id === fieldId);
  const fieldLabel = trip.fieldLabel || preset?.label || 'Travel';
  const subFields =
    Array.isArray(trip.subFields) && trip.subFields.length > 0
      ? trip.subFields
      : (preset ?? DEFAULT_FIELD).subFields.map((s) => ({ ...s }));

  return {
    ...trip,
    fieldId,
    fieldLabel,
    subFields,
  };
}
