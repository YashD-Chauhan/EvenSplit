import type { FieldTemplate, Trip } from '../types/trip';
import { normalizeTripLayers } from './fields';

const STORAGE_KEY = 'evensplit_trips_v3';

export interface StoredAppState {
  trips: Trip[];
  activeTripId: string;
  customFields: FieldTemplate[];
}

const EMPTY_STATE: StoredAppState = {
  trips: [],
  activeTripId: '',
  customFields: [],
};

export function loadAppState(): StoredAppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return EMPTY_STATE;
    }
    const parsed = JSON.parse(raw) as Partial<StoredAppState>;
    const customFields = Array.isArray(parsed.customFields)
      ? parsed.customFields
      : [];
    if (!Array.isArray(parsed.trips) || parsed.trips.length === 0) {
      return { trips: [], activeTripId: '', customFields };
    }
    const normalizedTrips = parsed.trips.map((t) => normalizeTripLayers(t));
    const validActive = normalizedTrips.some((t) => t.id === parsed.activeTripId)
      ? parsed.activeTripId!
      : normalizedTrips[0].id;
    return {
      trips: normalizedTrips,
      activeTripId: validActive,
      customFields,
    };
  } catch {
    return EMPTY_STATE;
  }
}

export function saveAppState(state: StoredAppState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in private browsing modes
  }
}

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
