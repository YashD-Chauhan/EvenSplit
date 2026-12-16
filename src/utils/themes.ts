export type SeasonalThemeId =
  | 'new_year'
  | 'winter'
  | 'holi'
  | 'sakura'
  | 'summer'
  | 'monsoon'
  | 'autumn'
  | 'diwali'
  | 'halloween'
  | 'dia_de_muertos'
  | 'christmas';

export type ThemeMode = 'light' | 'dark';
export type ThemeModePreference = 'auto' | ThemeMode;

export interface SeasonalThemeDefinition {
  id: SeasonalThemeId;
  name: string;
  shortName: string;
  editionLabel: string;
  festiveTag?: string;
  calendarLabel: string;
  mode: ThemeMode;
  qrDarkColor: string;
}

export const SEASONAL_THEMES: Record<SeasonalThemeId, SeasonalThemeDefinition> = {
  new_year: {
    id: 'new_year',
    name: "New Year's Eve Art Deco Gala",
    shortName: "New Year's Gala",
    editionLabel: 'MIDNIGHT GALA',
    festiveTag: 'Gala',
    calendarLabel: 'Dec 28 – Jan 15',
    mode: 'dark',
    qrDarkColor: '#0B0E17',
  },
  winter: {
    id: 'winter',
    name: 'Winter Frost & Snowfall',
    shortName: 'Winter Frost',
    editionLabel: 'WINTER SOLSTICE',
    calendarLabel: 'Jan 16 – Feb 29',
    mode: 'light',
    qrDarkColor: '#0F1E36',
  },
  holi: {
    id: 'holi',
    name: 'Holi Festival of Colors',
    shortName: 'Holi Gulal',
    editionLabel: 'HOLI GULAL',
    festiveTag: 'Rang Barse',
    calendarLabel: 'Mar 1 – Mar 25',
    mode: 'light',
    qrDarkColor: '#4A102A',
  },
  sakura: {
    id: 'sakura',
    name: 'Spring Sakura Blossom',
    shortName: 'Spring Sakura',
    editionLabel: 'SAKURA EDITION',
    calendarLabel: 'Mar 26 – May 20',
    mode: 'light',
    qrDarkColor: '#4A1C2E',
  },
  summer: {
    id: 'summer',
    name: 'Summer Coastal Riviera',
    shortName: 'Summer Riviera',
    editionLabel: 'SUMMER RIVIERA',
    calendarLabel: 'May 21 – Jul 10',
    mode: 'light',
    qrDarkColor: '#14426B',
  },
  monsoon: {
    id: 'monsoon',
    name: 'Monsoon Petrichor & Rain',
    shortName: 'Monsoon Rain',
    editionLabel: 'MONSOON EDITION',
    festiveTag: 'Petrichor & Chai',
    calendarLabel: 'Jul 11 – Sep 15',
    mode: 'dark',
    qrDarkColor: '#121F26',
  },
  autumn: {
    id: 'autumn',
    name: 'Autumn Harvest & Maple',
    shortName: 'Autumn Harvest',
    editionLabel: 'AUTUMN HARVEST',
    calendarLabel: 'Sep 16 – Oct 15, Nov 11 – 30',
    mode: 'light',
    qrDarkColor: '#3D2414',
  },
  diwali: {
    id: 'diwali',
    name: 'Diwali Royal Lanterns',
    shortName: 'Diwali Lanterns',
    editionLabel: 'ROYAL DIWALI EDITION',
    festiveTag: 'Shubh Deepavali',
    calendarLabel: 'Oct 16 – Oct 24',
    mode: 'dark',
    qrDarkColor: '#180914',
  },
  halloween: {
    id: 'halloween',
    name: 'Halloween Midnight Manor',
    shortName: 'Halloween Manor',
    editionLabel: 'HALLOWEEN MANOR',
    festiveTag: "All Hallows' Eve",
    calendarLabel: 'Oct 25 – Oct 31',
    mode: 'dark',
    qrDarkColor: '#140F1D',
  },
  dia_de_muertos: {
    id: 'dia_de_muertos',
    name: 'Día de Muertos Marigold Altar',
    shortName: 'Día de Muertos',
    editionLabel: 'DÍA DE MUERTOS',
    festiveTag: 'Ofrenda & Marigold',
    calendarLabel: 'Nov 1 – Nov 10',
    mode: 'dark',
    qrDarkColor: '#1B0D26',
  },
  christmas: {
    id: 'christmas',
    name: 'Christmas Yuletide Pine',
    shortName: 'Yuletide Pine',
    editionLabel: 'YULETIDE LEDGER',
    festiveTag: 'Merry Yuletide',
    calendarLabel: 'Dec 1 – Dec 27',
    mode: 'dark',
    qrDarkColor: '#0D251A',
  },
};

export function isThemeModePreference(value: unknown): value is ThemeModePreference {
  return value === 'auto' || value === 'light' || value === 'dark';
}

/**
 * Determines which of the 11 seasonal/holiday themes corresponds to a given local calendar date.
 * Covers every calendar day of the year cleanly with zero gaps.
 */
export function getSeasonalThemeForDate(date: Date = new Date()): SeasonalThemeDefinition {
  const month = date.getMonth() + 1; // 1..12
  const day = date.getDate(); // 1..31
  const mmdd = month * 100 + day;

  if (mmdd >= 1228 || mmdd <= 115) {
    return SEASONAL_THEMES.new_year;
  }
  if (mmdd >= 116 && mmdd <= 229) {
    return SEASONAL_THEMES.winter;
  }
  if (mmdd >= 301 && mmdd <= 325) {
    return SEASONAL_THEMES.holi;
  }
  if (mmdd >= 326 && mmdd <= 520) {
    return SEASONAL_THEMES.sakura;
  }
  if (mmdd >= 521 && mmdd <= 710) {
    return SEASONAL_THEMES.summer;
  }
  if (mmdd >= 711 && mmdd <= 915) {
    return SEASONAL_THEMES.monsoon;
  }
  if (mmdd >= 916 && mmdd <= 1015) {
    return SEASONAL_THEMES.autumn;
  }
  if (mmdd >= 1016 && mmdd <= 1024) {
    return SEASONAL_THEMES.diwali;
  }
  if (mmdd >= 1025 && mmdd <= 1031) {
    return SEASONAL_THEMES.halloween;
  }
  if (mmdd >= 1101 && mmdd <= 1110) {
    return SEASONAL_THEMES.dia_de_muertos;
  }
  if (mmdd >= 1111 && mmdd <= 1130) {
    return SEASONAL_THEMES.autumn;
  }
  // Dec 1 – Dec 27
  return SEASONAL_THEMES.christmas;
}

export function getFestiveBannerTag(
  theme: SeasonalThemeDefinition,
  now: Date = new Date()
): string | undefined {
  if (!theme.festiveTag) return undefined;
  if (theme.id === 'new_year') {
    const year =
      now.getMonth() === 11 && now.getDate() >= 28
        ? now.getFullYear() + 1
        : now.getFullYear();
    return `${year} Gala`;
  }
  return theme.festiveTag;
}

export function parseSimulatedDate(rawDate: string | null): Date | null {
  if (!rawDate) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(rawDate.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const constructed = new Date(year, month - 1, day, 12, 0, 0);
  if (
    constructed.getFullYear() !== year ||
    constructed.getMonth() !== month - 1 ||
    constructed.getDate() !== day
  ) {
    return null;
  }
  return constructed;
}

/**
 * Resolves the seasonal theme strictly from the current calendar date (or ?date= simulation for QA).
 * Users cannot override the seasonal theme itself.
 */
export function resolveSeasonalTheme(options: {
  now?: Date;
  search?: string;
} = {}): SeasonalThemeDefinition {
  if (options.search) {
    const params = new URLSearchParams(options.search);
    const urlDate = parseSimulatedDate(params.get('date'));
    if (urlDate) {
      return getSeasonalThemeForDate(urlDate);
    }
  }
  return getSeasonalThemeForDate(options.now ?? new Date());
}

/**
 * Resolves light or dark appearance mode while keeping the seasonal theme intact.
 */
export function resolveThemeMode(
  theme: SeasonalThemeDefinition,
  modePreference: ThemeModePreference
): ThemeMode {
  if (modePreference === 'light' || modePreference === 'dark') {
    return modePreference;
  }
  return theme.mode;
}

/**
 * Returns milliseconds until the next local midnight (+ 1 second) so the app
 * automatically transitions themes when the calendar day changes.
 */
export function getMsUntilNextDayChange(now: Date = new Date()): number {
  const nextMidnight = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + 1,
    0,
    0,
    1,
    0
  );
  return Math.max(1000, nextMidnight.getTime() - now.getTime());
}

const MODE_PREF_STORAGE_KEY = 'evensplit_theme_mode_v1';

export function loadThemeModePreference(): ThemeModePreference {
  try {
    const raw = window.localStorage.getItem(MODE_PREF_STORAGE_KEY);
    if (isThemeModePreference(raw)) return raw;
  } catch {
    // Ignore storage read errors
  }
  return 'auto';
}

export function saveThemeModePreference(pref: ThemeModePreference): void {
  try {
    window.localStorage.setItem(MODE_PREF_STORAGE_KEY, pref);
  } catch {
    // Ignore storage write errors
  }
}
