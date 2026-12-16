import React from 'react';
import {
  CloudRain,
  Flame,
  Flower2,
  Ghost,
  Leaf,
  Palette,
  Skull,
  Snowflake,
  Sparkles,
  Sun,
  Trees,
} from 'lucide-react';
import type { SeasonalThemeId, ThemeMode } from '../utils/themes';

export function SeasonalBrandIcon({ themeId }: { themeId: SeasonalThemeId }) {
  const cls = 'w-4 h-4';
  switch (themeId) {
    case 'winter':
      return <Snowflake className={cls} />;
    case 'diwali':
      return <Flame className={cls} />;
    case 'sakura':
      return <Flower2 className={cls} />;
    case 'autumn':
      return <Leaf className={cls} />;
    case 'halloween':
      return <Ghost className={cls} />;
    case 'christmas':
      return <Trees className={cls} />;
    case 'new_year':
      return <Sparkles className={cls} />;
    case 'summer':
      return <Sun className={cls} />;
    case 'monsoon':
      return <CloudRain className={cls} />;
    case 'dia_de_muertos':
      return <Skull className={cls} />;
    case 'holi':
      return <Palette className={cls} />;
  }
}

export function TopBarHangingMotifs({
  themeId,
  mode,
}: {
  themeId: SeasonalThemeId;
  mode: ThemeMode;
}) {
  const isLight = mode === 'light';

  if (themeId === 'christmas') {
    return (
      <svg
        aria-hidden="true"
        className={`pointer-events-none hidden md:block absolute top-0 left-[46%] w-40 h-14 overflow-visible ${
          isLight ? 'opacity-80' : 'opacity-95'
        }`}
        viewBox="0 0 160 56"
        fill="none"
      >
        <line x1="34" y1="0" x2="34" y2="30" stroke="#E3B64B" strokeWidth="1.2" strokeOpacity="0.7" />
        <circle cx="34" cy="40" r="10" fill="#B93632" />
        <path d="M29 40C31.5 43 36.5 43 39 40" stroke="#FAF6EA" strokeWidth="1.1" strokeOpacity="0.65" />
        <line x1="74" y1="0" x2="74" y2="18" stroke="#E3B64B" strokeWidth="1.2" strokeOpacity="0.7" />
        <circle cx="74" cy="25" r="7" fill="#E3B64B" />
      </svg>
    );
  }

  if (themeId === 'diwali') {
    return (
      <svg
        aria-hidden="true"
        className={`pointer-events-none hidden md:block absolute top-0 left-[45%] w-44 h-16 overflow-visible ${
          isLight ? 'opacity-80' : 'opacity-95'
        }`}
        viewBox="0 0 176 64"
        fill="none"
      >
        <line x1="40" y1="0" x2="40" y2="20" stroke="#EBB954" strokeWidth="1.2" strokeOpacity="0.7" />
        <polygon points="40,20 49,31 46,45 34,45 31,31" fill="#A82438" stroke="#EBB954" strokeWidth="1.1" />
        <circle cx="40" cy="34" r="3" fill="#EBB954" />
        <line x1="88" y1="0" x2="88" y2="12" stroke="#EBB954" strokeWidth="1.2" strokeOpacity="0.7" />
        <polygon points="88,12 95,21 93,32 83,32 81,21" fill="#D97706" stroke="#EBB954" strokeWidth="1" />
        <circle cx="88" cy="23" r="2.3" fill="#FFF7EB" />
      </svg>
    );
  }

  if (themeId === 'dia_de_muertos') {
    return (
      <svg
        aria-hidden="true"
        className={`pointer-events-none hidden md:block absolute top-0 left-[38%] w-64 h-8 overflow-visible ${
          isLight ? 'opacity-85' : 'opacity-95'
        }`}
        viewBox="0 0 256 32"
        fill="none"
      >
        <path d="M0 1Q128 8 256 1" stroke="#F5A623" strokeOpacity="0.55" strokeWidth="1.2" />
        <rect x="14" y="2" width="24" height="17" rx="1.5" fill="#D92B6B" />
        <rect x="46" y="3" width="24" height="17" rx="1.5" fill="#25A69A" />
        <rect x="78" y="4" width="24" height="17" rx="1.5" fill="#F5A623" />
        <rect x="110" y="4" width="24" height="17" rx="1.5" fill="#D92B6B" />
        <rect x="142" y="4" width="24" height="17" rx="1.5" fill="#25A69A" />
        <rect x="174" y="3" width="24" height="17" rx="1.5" fill="#F5A623" />
        <rect x="206" y="2" width="24" height="17" rx="1.5" fill="#D92B6B" />
      </svg>
    );
  }

  return null;
}

interface CardSeasonalArtProps {
  themeId: SeasonalThemeId;
  mode: ThemeMode;
  variant: 'ledger' | 'transfers';
  now?: Date;
}

/**
 * Subtle, non-interactive seasonal artwork embedded inside cards (matching the Stitch concepts).
 */
export function CardSeasonalArt({
  themeId,
  mode,
  variant,
  now,
}: CardSeasonalArtProps) {
  const current = now ?? new Date();
  const galaYear =
    current.getMonth() === 11 && current.getDate() >= 28
      ? current.getFullYear() + 1
      : current.getFullYear();
  const isLight = mode === 'light';

  if (variant === 'transfers') {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden z-0 select-none"
      >
        {themeId === 'winter' && (
          <svg
            className={`absolute bottom-0 right-0 w-36 h-20 ${isLight ? 'opacity-70' : 'opacity-40'}`}
            viewBox="0 0 160 90"
            fill="none"
          >
            <polygon points="30,90 88,18 148,90" fill={isLight ? '#DCE6F2' : '#1E3756'} />
            <polygon points="88,18 112,48 96,44 82,52 68,42" fill={isLight ? '#FFFFFF' : '#4C76A8'} fillOpacity="0.7" />
            <polygon points="95,90 132,38 165,90" fill={isLight ? '#CBD9EA' : '#162A42'} />
          </svg>
        )}

        {themeId === 'diwali' && (
          <svg
            className={`absolute bottom-1 right-2 w-24 h-20 ${isLight ? 'opacity-45' : 'opacity-65'}`}
            viewBox="0 0 100 84"
            fill="none"
          >
            <circle cx="54" cy="48" r="28" stroke="#EBB954" strokeOpacity="0.22" strokeWidth="1" />
            <circle cx="54" cy="48" r="20" stroke="#EBB954" strokeOpacity="0.25" strokeWidth="1" strokeDasharray="3 3" />
            <path d="M36 58C36 68 72 68 72 58Z" fill="#A82438" />
            <path d="M54 36C58 43 58 50 54 54C50 50 50 43 54 36Z" fill="#EBB954" />
          </svg>
        )}

        {themeId === 'sakura' && (
          <svg
            className={`absolute bottom-0 right-0 w-44 h-24 ${isLight ? 'opacity-60' : 'opacity-40'}`}
            viewBox="0 0 180 96"
            fill="none"
          >
            <path d="M12 88C68 72 118 46 176 8" stroke={isLight ? '#B66B82' : '#E087A5'} strokeWidth="2" strokeLinecap="round" />
            <circle cx="66" cy="68" r="5" fill="#F2B0C6" />
            <circle cx="114" cy="46" r="6" fill="#F2B0C6" />
            <circle cx="148" cy="24" r="5" fill="#F7C7D7" />
          </svg>
        )}

        {themeId === 'autumn' && (
          <svg
            className={`absolute bottom-0 inset-x-0 w-full h-14 ${isLight ? 'opacity-80' : 'opacity-45'}`}
            viewBox="0 0 360 64"
            preserveAspectRatio="none"
            fill="none"
          >
            <path d="M0 44C120 26 230 50 360 32V64H0V44Z" fill={isLight ? '#EFE0C6' : '#312014'} />
            <ellipse cx="308" cy="44" rx="11" ry="8" fill="#D48B4B" fillOpacity="0.7" />
            <ellipse cx="330" cy="48" rx="8" ry="6" fill="#B57234" fillOpacity="0.7" />
          </svg>
        )}

        {themeId === 'halloween' && (
          <svg
            className={`absolute bottom-1 right-3 w-20 h-16 ${isLight ? 'opacity-35' : 'opacity-55'}`}
            viewBox="0 0 80 64"
            fill="none"
          >
            <circle cx="44" cy="40" r="20" fill="#2B1B40" />
            <ellipse cx="44" cy="42" rx="11" ry="9" fill="#F28C28" fillOpacity="0.45" />
          </svg>
        )}

        {themeId === 'christmas' && (
          <svg
            className={`absolute bottom-0 right-2 w-24 h-20 ${isLight ? 'opacity-50' : 'opacity-75'}`}
            viewBox="0 0 100 84"
            fill="none"
          >
            <polygon points="58,12 34,78 82,78" fill={isLight ? '#23573D' : '#0B1E14'} />
            <circle cx="58" cy="12" r="2.5" fill="#E3B64B" />
            <circle cx="52" cy="42" r="2" fill="#B93632" />
            <circle cx="64" cy="56" r="2" fill="#E3B64B" />
          </svg>
        )}

        {themeId === 'new_year' && (
          <svg
            className={`absolute bottom-1 right-2 w-28 h-24 ${isLight ? 'opacity-35' : 'opacity-55'}`}
            viewBox="0 0 120 100"
            fill="none"
          >
            <circle cx="66" cy="56" r="26" stroke="#E2C16B" strokeOpacity="0.28" strokeWidth="1" />
            <g stroke="#E2C16B" strokeOpacity="0.4" strokeWidth="1">
              <line x1="66" y1="34" x2="66" y2="78" />
              <line x1="44" y1="56" x2="88" y2="56" />
              <line x1="50" y1="40" x2="82" y2="72" />
              <line x1="82" y1="40" x2="50" y2="72" />
            </g>
          </svg>
        )}

        {themeId === 'summer' && (
          <svg
            className={`absolute bottom-0 inset-x-0 w-full h-10 ${isLight ? 'opacity-75' : 'opacity-40'}`}
            viewBox="0 0 360 44"
            preserveAspectRatio="none"
            fill="none"
          >
            <path d="M0 24C110 12 240 34 360 18V44H0V24Z" fill={isLight ? '#C8E1EE' : '#1E4668'} />
          </svg>
        )}

        {themeId === 'monsoon' && (
          <svg
            className={`absolute bottom-1 right-3 w-24 h-14 ${isLight ? 'opacity-50' : 'opacity-75'}`}
            viewBox="0 0 100 56"
            fill="none"
          >
            <ellipse cx="52" cy="40" rx="34" ry="7" stroke="#6FC39B" strokeOpacity="0.35" strokeWidth="1" />
            <polygon points="36,36 52,18 68,36" fill={isLight ? '#5C8F84' : '#8DBFB4'} fillOpacity="0.55" />
          </svg>
        )}

        {themeId === 'dia_de_muertos' && (
          <svg
            className={`absolute bottom-1 right-3 w-20 h-20 ${isLight ? 'opacity-40' : 'opacity-55'}`}
            viewBox="0 0 80 80"
            fill="none"
          >
            <circle cx="42" cy="40" r="18" stroke="#F5A623" strokeOpacity="0.45" strokeWidth="1.4" />
            <circle cx="36" cy="38" r="3" fill="#D92B6B" fillOpacity="0.55" />
            <circle cx="48" cy="38" r="3" fill="#D92B6B" fillOpacity="0.55" />
            <rect x="36" y="52" width="12" height="7" rx="1.5" stroke="#F5A623" strokeOpacity="0.45" strokeWidth="1.2" />
          </svg>
        )}

        {themeId === 'holi' && (
          <svg
            className={`absolute bottom-0 right-0 w-32 h-20 ${isLight ? 'opacity-70' : 'opacity-40'}`}
            viewBox="0 0 140 84"
            fill="none"
          >
            <ellipse cx="96" cy="70" rx="36" ry="22" fill="#F2BE68" fillOpacity="0.5" />
            <ellipse cx="116" cy="44" rx="20" ry="16" fill="#E68FB2" fillOpacity="0.45" />
            <circle cx="52" cy="72" r="5" fill="#70BDB6" fillOpacity="0.5" />
          </svg>
        )}
      </div>
    );
  }

  // variant === 'ledger' (Shared Receipts / Welcome Setup card)
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden z-0 select-none"
    >
      {themeId === 'winter' && (
        <svg
          className={`absolute bottom-0 inset-x-0 w-full h-36 ${isLight ? 'opacity-65' : 'opacity-38'}`}
          viewBox="0 0 720 150"
          preserveAspectRatio="none"
          fill="none"
        >
          <polygon points="-20,150 95,48 215,150" fill={isLight ? '#DCE6F2' : '#1B324E'} />
          <polygon points="95,48 128,78 106,72 90,82 72,70" fill={isLight ? '#FFFFFF' : '#4C76A8'} fillOpacity="0.7" />
          <polygon points="340,150 470,58 595,150" fill={isLight ? '#E3ECF6' : '#182C46'} />
          <polygon points="510,150 635,34 745,150" fill={isLight ? '#CFDCEB' : '#1E3756'} />
          <polygon points="635,34 672,70 648,64 630,76 610,62" fill={isLight ? '#FFFFFF' : '#5C8BC4'} fillOpacity="0.7" />
          <circle cx="240" cy="40" r="2.2" fill={isLight ? '#CBD9EA' : '#9BC7F7'} />
          <circle cx="580" cy="24" r="2" fill={isLight ? '#CBD9EA' : '#9BC7F7'} />
          <circle cx="140" cy="20" r="1.8" fill={isLight ? '#CBD9EA' : '#9BC7F7'} />
        </svg>
      )}

      {themeId === 'diwali' && (
        <>
          <svg
            className={`hidden sm:block absolute top-14 right-6 w-48 h-48 ${isLight ? 'opacity-25' : 'opacity-40'}`}
            viewBox="0 0 200 200"
            fill="none"
          >
            <circle cx="100" cy="100" r="82" stroke="#EBB954" strokeOpacity="0.28" strokeWidth="1" />
            <circle cx="100" cy="100" r="62" stroke="#EBB954" strokeOpacity="0.25" strokeWidth="1" strokeDasharray="4 4" />
            <circle cx="100" cy="100" r="40" stroke="#A82438" strokeOpacity="0.45" strokeWidth="1.2" />
            <polygon points="100,20 156,100 100,180 44,100" stroke="#EBB954" strokeOpacity="0.2" strokeWidth="1" />
            <polygon points="20,100 100,44 180,100 100,156" stroke="#EBB954" strokeOpacity="0.2" strokeWidth="1" />
          </svg>
          <svg
            className={`absolute bottom-0 inset-x-0 w-full h-24 ${isLight ? 'opacity-40' : 'opacity-75'}`}
            viewBox="0 0 720 100"
            preserveAspectRatio="none"
            fill="none"
          >
            <path d="M0 78C180 54 380 86 580 62C650 54 690 62 720 70V100H0V78Z" fill={isLight ? '#F0DFD3' : '#180914'} fillOpacity="0.85" />
            <g transform="translate(88, 50)">
              <path d="M0 16C0 24 26 24 26 16Z" fill="#A82438" />
              <path d="M13 4C16 9 16 14 13 16C10 14 10 9 13 4Z" fill="#EBB954" />
            </g>
            <g transform="translate(612, 46)">
              <path d="M0 16C0 24 26 24 26 16Z" fill="#A82438" />
              <path d="M13 4C16 9 16 14 13 16C10 14 10 9 13 4Z" fill="#EBB954" />
            </g>
          </svg>
        </>
      )}

      {themeId === 'sakura' && (
        <>
          <svg
            className={`hidden sm:block absolute top-16 right-0 w-72 h-40 ${isLight ? 'opacity-55' : 'opacity-35'}`}
            viewBox="0 0 280 160"
            fill="none"
          >
            <path d="M285 18C228 42 162 72 98 112" stroke="#B66B82" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="232" cy="40" r="7" fill="#F2B0C6" />
            <circle cx="182" cy="64" r="5.5" fill="#F8CCD9" />
            <circle cx="132" cy="92" r="6" fill="#F2B0C6" />
            <circle cx="98" cy="112" r="4" fill="#F8CCD9" />
          </svg>
          <svg
            className={`absolute bottom-0 inset-x-0 w-full h-24 ${isLight ? 'opacity-65' : 'opacity-40'}`}
            viewBox="0 0 720 100"
            preserveAspectRatio="none"
            fill="none"
          >
            <path d="M0 72C210 48 450 88 720 56V100H0V72Z" fill={isLight ? '#F4D7E1' : '#321826'} fillOpacity="0.6" />
            <g transform="translate(620, 22)" opacity="0.7">
              <rect x="0" y="6" width="56" height="4" rx="1.5" fill="#C47890" />
              <rect x="6" y="15" width="44" height="3" rx="1" fill="#C47890" />
              <rect x="12" y="8" width="5" height="36" fill="#C47890" />
              <rect x="39" y="8" width="5" height="36" fill="#C47890" />
            </g>
          </svg>
        </>
      )}

      {themeId === 'autumn' && (
        <svg
          className={`absolute bottom-0 inset-x-0 w-full h-24 ${isLight ? 'opacity-80' : 'opacity-45'}`}
          viewBox="0 0 720 100"
          preserveAspectRatio="none"
          fill="none"
        >
          <path d="M0 74C200 44 470 86 720 58V100H0V74Z" fill={isLight ? '#EFE0C6' : '#312014'} />
          <ellipse cx="634" cy="66" rx="16" ry="12" fill="#D48B4B" fillOpacity="0.72" />
          <ellipse cx="668" cy="72" rx="11" ry="8" fill="#B57234" fillOpacity="0.72" />
        </svg>
      )}

      {themeId === 'halloween' && (
        <svg
          className={`absolute bottom-0 inset-x-0 w-full h-28 ${isLight ? 'opacity-28' : 'opacity-70'}`}
          viewBox="0 0 720 120"
          preserveAspectRatio="none"
          fill="none"
        >
          <path d="M0 96L120 80L260 98L480 82L640 96L720 88V120H0V96Z" fill={isLight ? '#D7C6DC' : '#110A1C'} />
          <g transform="translate(490, 44)">
            <path d="M18 54V22L34 10L50 22V54H18Z" fill={isLight ? '#4A315E' : '#110A1C'} />
            <rect x="28" y="26" width="5" height="7" rx="1" fill="#F28C28" fillOpacity="0.65" />
            <rect x="37" y="26" width="5" height="7" rx="1" fill="#F28C28" fillOpacity="0.65" />
          </g>
          <ellipse cx="78" cy="90" rx="14" ry="10" fill="#F28C28" fillOpacity="0.45" />
          <ellipse cx="106" cy="94" rx="10" ry="7" fill="#F28C28" fillOpacity="0.4" />
        </svg>
      )}

      {themeId === 'christmas' && (
        <svg
          className={`absolute bottom-0 inset-x-0 w-full h-28 ${isLight ? 'opacity-40' : 'opacity-75'}`}
          viewBox="0 0 720 120"
          preserveAspectRatio="none"
          fill="none"
        >
          <path d="M0 96C200 74 480 104 720 82V120H0V96Z" fill={isLight ? '#D4E2D0' : '#0B1D14'} />
          <g transform="translate(360, 26)" opacity="0.65">
            <path d="M12 22C20 18 28 20 38 22L52 16L62 20L56 26H12Z" fill="#E3B64B" />
            <circle cx="110" cy="10" r="2" fill="#E3B64B" />
            <circle cx="240" cy="4" r="2.2" fill="#E3B64B" />
          </g>
          <g transform="translate(46, 54)" fill={isLight ? '#23573D' : '#091910'}>
            <polygon points="18,6 2,52 34,52" />
            <polygon points="48,0 28,52 68,52" />
          </g>
          <g transform="translate(612, 46)" fill={isLight ? '#23573D' : '#091910'}>
            <polygon points="24,4 6,58 42,58" />
            <polygon points="56,12 40,58 72,58" />
            <circle cx="24" cy="4" r="2.5" fill="#E3B64B" />
          </g>
        </svg>
      )}

      {themeId === 'new_year' && (
        <svg
          className={`absolute bottom-0 inset-x-0 w-full h-28 ${isLight ? 'opacity-35' : 'opacity-70'}`}
          viewBox="0 0 720 120"
          preserveAspectRatio="none"
          fill="none"
        >
          <g stroke="#E2C16B" strokeOpacity="0.32" strokeWidth="1.1">
            <line x1="92" y1="68" x2="92" y2="42" />
            <line x1="92" y1="68" x2="92" y2="94" />
            <line x1="92" y1="68" x2="66" y2="68" />
            <line x1="92" y1="68" x2="118" y2="68" />
            <line x1="92" y1="68" x2="74" y2="50" />
            <line x1="92" y1="68" x2="110" y2="86" />
          </g>
          <g fill={isLight ? '#E0D9C8' : '#0A0E18'} stroke="#E2C16B" strokeOpacity="0.22">
            <rect x="608" y="64" width="26" height="56" />
            <rect x="640" y="48" width="32" height="72" />
            <rect x="678" y="72" width="24" height="48" />
          </g>
          <text
            x="490"
            y="108"
            fill={isLight ? '#8F6A16' : '#E2C16B'}
            fillOpacity="0.32"
            fontFamily="Playfair Display, Georgia, serif"
            fontSize="36"
            fontWeight="700"
            letterSpacing="3"
          >
            {galaYear}
          </text>
        </svg>
      )}

      {themeId === 'summer' && (
        <svg
          className={`absolute bottom-0 inset-x-0 w-full h-28 ${isLight ? 'opacity-80' : 'opacity-42'}`}
          viewBox="0 0 720 120"
          preserveAspectRatio="none"
          fill="none"
        >
          <path d="M0 78C180 62 390 88 720 68V120H0V78Z" fill={isLight ? '#B7D7E8' : '#1E4668'} fillOpacity="0.6" />
          <path d="M360 92C510 74 630 68 720 82V120H360V92Z" fill={isLight ? '#EBD4AD' : '#4A3D29'} fillOpacity="0.85" />
          <g transform="translate(80, 52)">
            <polygon points="16,0 16,22 32,22" fill="#FFFFFF" />
            <path d="M4 24H38L32 30H10L4 24Z" fill="#D19447" />
          </g>
          <g transform="translate(560, 26)">
            <path d="M16 64C20 42 22 24 16 10" stroke="#7A5A3A" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M16 10C6 4 -2 8 -10 14" stroke="#3C7D5B" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M16 10C26 2 36 6 44 12" stroke="#3C7D5B" strokeWidth="3.5" strokeLinecap="round" />
          </g>
        </svg>
      )}

      {themeId === 'monsoon' && (
        <svg
          className={`absolute bottom-0 inset-x-0 w-full h-24 ${isLight ? 'opacity-45' : 'opacity-75'}`}
          viewBox="0 0 720 100"
          preserveAspectRatio="none"
          fill="none"
        >
          <path d="M0 72C210 58 460 84 720 66V100H0V72Z" fill={isLight ? '#CBDCD8' : '#101C22'} />
          <ellipse cx="140" cy="80" rx="34" ry="4" stroke="#6FC39B" strokeOpacity="0.32" strokeWidth="1" />
          <g transform="translate(520, 52)">
            <polygon points="0,18 16,2 32,18" fill={isLight ? '#5C8F84' : '#B8D4CE'} fillOpacity="0.65" />
            <polygon points="4,18 28,18 22,23 10,23" fill="#6FC39B" fillOpacity="0.55" />
          </g>
        </svg>
      )}

      {themeId === 'dia_de_muertos' && (
        <svg
          className={`absolute bottom-0 inset-x-0 w-full h-28 ${isLight ? 'opacity-38' : 'opacity-68'}`}
          viewBox="0 0 720 120"
          preserveAspectRatio="none"
          fill="none"
        >
          <g transform="translate(36, 46)" opacity="0.75">
            <circle cx="28" cy="24" r="18" stroke="#F5A623" strokeWidth="1.6" fill={isLight ? '#FFF7F2' : '#1E0E2B'} />
            <circle cx="21" cy="22" r="3.5" fill="#D92B6B" />
            <circle cx="35" cy="22" r="3.5" fill="#D92B6B" />
            <rect x="21" y="36" width="14" height="8" rx="1.5" stroke="#F5A623" strokeWidth="1.3" />
          </g>
          <g transform="translate(616, 44)" opacity="0.75">
            <circle cx="28" cy="24" r="18" stroke="#25A69A" strokeWidth="1.6" fill={isLight ? '#FFF7F2' : '#1E0E2B'} />
            <circle cx="21" cy="22" r="3.5" fill="#F5A623" />
            <circle cx="35" cy="22" r="3.5" fill="#F5A623" />
            <rect x="21" y="36" width="14" height="8" rx="1.5" stroke="#25A69A" strokeWidth="1.3" />
          </g>
        </svg>
      )}

      {themeId === 'holi' && (
        <svg
          className={`absolute bottom-0 inset-x-0 w-full h-28 ${isLight ? 'opacity-70' : 'opacity-40'}`}
          viewBox="0 0 720 120"
          preserveAspectRatio="none"
          fill="none"
        >
          <ellipse cx="92" cy="102" rx="54" ry="30" fill="#70BDB6" fillOpacity="0.48" />
          <ellipse cx="614" cy="96" rx="64" ry="34" fill="#F2BE68" fillOpacity="0.52" />
          <ellipse cx="672" cy="106" rx="42" ry="24" fill="#E68FB2" fillOpacity="0.45" />
          <circle cx="176" cy="88" r="5" fill="#9C1450" fillOpacity="0.22" />
        </svg>
      )}
    </div>
  );
}
