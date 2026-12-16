import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getFestiveBannerTag,
  getMsUntilNextDayChange,
  getSeasonalThemeForDate,
  parseSimulatedDate,
  resolveSeasonalTheme,
  resolveThemeMode,
} from './themes';

test('getSeasonalThemeForDate maps all 11 seasons and boundary dates across the full year', () => {
  const cases: Array<[number, number, number, string]> = [
    [2026, 1, 1, 'new_year'],
    [2026, 1, 15, 'new_year'],
    [2026, 1, 16, 'winter'],
    [2024, 2, 29, 'winter'], // leap day
    [2026, 3, 1, 'holi'],
    [2026, 3, 25, 'holi'],
    [2026, 3, 26, 'sakura'],
    [2026, 5, 20, 'sakura'],
    [2026, 5, 21, 'summer'],
    [2026, 7, 10, 'summer'],
    [2026, 7, 11, 'monsoon'],
    [2026, 9, 15, 'monsoon'],
    [2026, 9, 16, 'autumn'],
    [2026, 10, 15, 'autumn'],
    [2026, 10, 16, 'diwali'],
    [2026, 10, 24, 'diwali'],
    [2026, 10, 25, 'halloween'],
    [2026, 10, 31, 'halloween'],
    [2026, 11, 1, 'dia_de_muertos'],
    [2026, 11, 10, 'dia_de_muertos'],
    [2026, 11, 11, 'autumn'],
    [2026, 11, 30, 'autumn'],
    [2026, 12, 1, 'christmas'],
    [2026, 12, 16, 'christmas'],
    [2026, 12, 27, 'christmas'],
    [2026, 12, 28, 'new_year'],
    [2026, 12, 31, 'new_year'],
  ];

  for (const [y, m, d, expectedId] of cases) {
    const dt = new Date(y, m - 1, d, 12, 0, 0);
    assert.equal(
      getSeasonalThemeForDate(dt).id,
      expectedId,
      `Expected ${y}-${m}-${d} to resolve to ${expectedId}`
    );
  }
});

test('resolveSeasonalTheme locks season to date and resolveThemeMode toggles light/dark cleanly', () => {
  const dec16 = new Date(2026, 11, 16, 10, 0, 0);
  const christmas = resolveSeasonalTheme({ now: dec16 });
  assert.equal(christmas.id, 'christmas');
  assert.equal(getFestiveBannerTag(christmas, dec16), 'Merry Yuletide');

  const dec29 = new Date(2026, 11, 29, 10, 0, 0);
  assert.equal(getFestiveBannerTag(getSeasonalThemeForDate(dec29), dec29), '2027 Gala');

  const oct20 = new Date(2026, 9, 20, 10, 0, 0);
  const diwali = resolveSeasonalTheme({ now: oct20 });
  assert.equal(diwali.id, 'diwali');
  assert.equal(getFestiveBannerTag(diwali, oct20), 'Shubh Deepavali');

  // ?theme= overrides cannot alter the seasonal theme
  assert.equal(
    resolveSeasonalTheme({ now: dec16, search: '?theme=sakura' }).id,
    'christmas'
  );
  // Simulated date still resolves the corresponding calendar season
  assert.equal(
    resolveSeasonalTheme({ now: dec16, search: '?date=2026-02-05' }).id,
    'winter'
  );
  assert.equal(parseSimulatedDate('2026-02-30'), null);

  // Light and dark toggle preserves the seasonal theme while changing appearance mode
  assert.equal(resolveThemeMode(christmas, 'auto'), 'dark');
  assert.equal(resolveThemeMode(christmas, 'light'), 'light');
  assert.equal(resolveThemeMode(diwali, 'light'), 'light');

  const winter = getSeasonalThemeForDate(new Date(2026, 1, 5, 12, 0, 0));
  assert.equal(resolveThemeMode(winter, 'auto'), 'light');
  assert.equal(resolveThemeMode(winter, 'dark'), 'dark');
});

test('getMsUntilNextDayChange computes positive milliseconds until next local midnight', () => {
  const justBeforeMidnight = new Date(2026, 11, 16, 23, 59, 50, 0);
  const ms = getMsUntilNextDayChange(justBeforeMidnight);
  assert.equal(ms, 11_000);
});
