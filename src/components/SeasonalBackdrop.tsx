import React from 'react';
import type { SeasonalThemeId, ThemeMode } from '../utils/themes';

interface SeasonalBackdropProps {
  themeId: SeasonalThemeId;
  mode: ThemeMode;
  now?: Date;
}

/**
 * Renders subtle ambient canvas accents matching the active seasonal theme.
 * Card-level illustrations live inside CardSeasonalArt for crisp Stitch parity.
 */
export function SeasonalBackdrop({ themeId, mode, now }: SeasonalBackdropProps) {
  const current = now ?? new Date();
  const galaYear =
    current.getMonth() === 11 && current.getDate() >= 28
      ? current.getFullYear() + 1
      : current.getFullYear();

  const isLight = mode === 'light';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden z-0 select-none"
    >
      {themeId === 'winter' && (
        <svg
          className={`absolute bottom-0 inset-x-0 w-full h-20 sm:h-28 ${
            isLight ? 'opacity-45' : 'opacity-30'
          }`}
          viewBox="0 0 1440 140"
          preserveAspectRatio="none"
          fill="none"
        >
          <path
            d="M0 112L180 78L360 116L620 84L880 120L1160 72L1440 108V140H0V112Z"
            fill={isLight ? '#DCE6F2' : '#162A42'}
          />
        </svg>
      )}

      {themeId === 'diwali' && (
        <svg
          className={`absolute bottom-0 inset-x-0 w-full h-20 sm:h-28 ${
            isLight ? 'opacity-35' : 'opacity-60'
          }`}
          viewBox="0 0 1440 140"
          preserveAspectRatio="none"
          fill="none"
        >
          <path
            d="M0 112C340 88 740 124 1100 98C1260 88 1360 98 1440 108V140H0V112Z"
            fill={isLight ? '#EFE0D4' : '#12050E'}
          />
        </svg>
      )}

      {themeId === 'sakura' && (
        <svg
          className={`absolute bottom-0 inset-x-0 w-full h-20 sm:h-24 ${
            isLight ? 'opacity-55' : 'opacity-35'
          }`}
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          fill="none"
        >
          <path
            d="M0 96C340 68 700 112 1060 82C1240 68 1360 78 1440 90V120H0V96Z"
            fill={isLight ? '#F4D7E1' : '#2A1420'}
            fillOpacity="0.6"
          />
        </svg>
      )}

      {themeId === 'autumn' && (
        <svg
          className={`absolute bottom-0 inset-x-0 w-full h-20 sm:h-24 ${
            isLight ? 'opacity-60' : 'opacity-40'
          }`}
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          fill="none"
        >
          <path
            d="M0 96C340 68 700 112 1060 82C1240 68 1360 78 1440 90V120H0V96Z"
            fill={isLight ? '#EFE0C6' : '#2C1B10'}
          />
        </svg>
      )}

      {themeId === 'halloween' && (
        <svg
          className={`absolute bottom-0 inset-x-0 w-full h-20 sm:h-24 ${
            isLight ? 'opacity-25' : 'opacity-70'
          }`}
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          fill="none"
        >
          <path
            d="M0 98L240 82L520 102L880 84L1180 100L1440 88V120H0V98Z"
            fill={isLight ? '#D7C6DC' : '#0D0814'}
          />
        </svg>
      )}

      {themeId === 'christmas' && (
        <svg
          className={`absolute bottom-0 inset-x-0 w-full h-20 sm:h-24 ${
            isLight ? 'opacity-35' : 'opacity-70'
          }`}
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          fill="none"
        >
          <path
            d="M0 98C340 80 720 108 1100 88C1260 80 1360 88 1440 96V120H0V98Z"
            fill={isLight ? '#D4E2D0' : '#0A1B13'}
          />
        </svg>
      )}

      {themeId === 'new_year' && (
        <svg
          className={`absolute bottom-0 inset-x-0 w-full h-24 ${
            isLight ? 'opacity-28' : 'opacity-65'
          }`}
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          fill="none"
        >
          <path d="M0 102H1440V120H0V102Z" fill={isLight ? '#D4CCB8' : '#070910'} />
          <text
            x="1230"
            y="94"
            fill={isLight ? '#8F6A16' : '#E2C16B'}
            fillOpacity="0.18"
            fontFamily="Playfair Display, Georgia, serif"
            fontSize="30"
            fontWeight="700"
            letterSpacing="3"
          >
            {galaYear}
          </text>
        </svg>
      )}

      {themeId === 'summer' && (
        <svg
          className={`absolute bottom-0 inset-x-0 w-full h-20 ${
            isLight ? 'opacity-65' : 'opacity-35'
          }`}
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          fill="none"
        >
          <path
            d="M0 88C280 74 580 98 900 84C1160 74 1320 88 1440 82V120H0V88Z"
            fill={isLight ? '#B7D7E8' : '#1E4668'}
            fillOpacity="0.55"
          />
        </svg>
      )}

      {themeId === 'monsoon' && (
        <svg
          className={`absolute bottom-0 inset-x-0 w-full h-20 ${
            isLight ? 'opacity-35' : 'opacity-65'
          }`}
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          fill="none"
        >
          <path
            d="M0 96C340 82 720 106 1100 88C1260 80 1360 88 1440 94V120H0V96Z"
            fill={isLight ? '#CBDCD8' : '#0D171D'}
          />
        </svg>
      )}

      {themeId === 'dia_de_muertos' && (
        <svg
          className={`absolute bottom-0 inset-x-0 w-full h-20 ${
            isLight ? 'opacity-35' : 'opacity-65'
          }`}
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          fill="none"
        >
          <path
            d="M0 98C340 82 740 108 1100 88C1260 80 1360 88 1440 94V120H0V98Z"
            fill={isLight ? '#E8D5C8' : '#12071A'}
          />
        </svg>
      )}

      {themeId === 'holi' && (
        <svg
          className={`absolute bottom-0 inset-x-0 w-full h-24 ${
            isLight ? 'opacity-60' : 'opacity-35'
          }`}
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          fill="none"
        >
          <ellipse cx="1280" cy="108" rx="90" ry="34" fill="#F2BE68" fillOpacity="0.35" />
          <ellipse cx="1180" cy="112" rx="72" ry="26" fill="#70BDB6" fillOpacity="0.3" />
        </svg>
      )}
    </div>
  );
}
