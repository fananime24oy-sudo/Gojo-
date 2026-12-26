import { useEffect } from 'react';
import type { ThemePalette } from '../types/birthday';

interface BirthdayCatSceneProps {
  recipientName: string;
  theme: ThemePalette;
  autoPlay: boolean;
  onContinue: () => void;
}

const TOP_WORD = ['H', 'A', 'P', 'P', 'Y'];
const BOTTOM_WORD = ['B', 'I', 'R', 'T', 'H', 'D', 'A', 'Y'];

export function BirthdayCatScene({
  recipientName,
  theme,
  autoPlay,
  onContinue,
}: BirthdayCatSceneProps) {
  useEffect(() => {
    if (!autoPlay) return;
    const timer = window.setTimeout(() => {
      onContinue();
    }, 5400);
    return () => window.clearTimeout(timer);
  }, [autoPlay, onContinue]);

  const renderCandleLetter = (letter: string, idx: number, rowOffset: number) => {
    const colorClass = idx % 2 === 0 ? 'text-[#ffd84d]' : 'text-[#89d4ff]';
    const flameDelay = `${((idx + rowOffset) * 0.17) % 0.9}s`;
    return (
      <span
        key={`${rowOffset}-${idx}`}
        className="relative inline-flex flex-col items-center select-none"
      >
        <svg
          viewBox="0 0 12 18"
          className="w-2.5 h-3.5 -mb-0.5 animate-candle-flame"
          style={{
            animationDelay: flameDelay,
            filter: 'drop-shadow(0 0 3px rgba(255, 212, 71, 0.55))',
          }}
          aria-hidden="true"
        >
          <path d="M6 1 C9 6 10.5 10 10.5 12.8 A4.5 4.5 0 0 1 1.5 12.8 C1.5 10 3 6 6 1 Z" fill="#f4b942" />
          <path d="M6 6 C7.8 9 8.4 11.2 8.4 12.6 A2.4 2.4 0 0 1 3.6 12.6 C3.6 11.2 4.2 9 6 6 Z" fill="#fff5cc" />
        </svg>
        <span
          className={`text-2xl sm:text-4xl font-bold tracking-wider leading-none ${colorClass}`}
          style={{
            textShadow: '0 0 7px rgba(255, 216, 77, 0.28)',
          }}
        >
          {letter}
        </span>
      </span>
    );
  };

  return (
    <section
      className="relative z-10 flex min-h-full w-full flex-col items-center justify-center px-6 py-12 text-center animate-scene-enter"
      aria-label={`Birthday melody for ${recipientName}`}
    >
      {/* Candle-topped HAPPY BIRTHDAY typography matching video 00:16–00:18 */}
      <div className="mb-3 flex flex-col items-center gap-2.5">
        <div className="flex items-end justify-center gap-2 sm:gap-3" role="heading" aria-level={1}>
          {TOP_WORD.map((l, i) => renderCandleLetter(l, i, 0))}
          <span className="sr-only"> </span>
        </div>
        <div className="flex items-end justify-center gap-1.5 sm:gap-2.5" aria-hidden="true">
          {BOTTOM_WORD.map((l, i) => renderCandleLetter(l, i, 3))}
        </div>
      </div>

      {/* Cute white guitar-playing birthday cat */}
      <div className="relative mt-2 flex items-center justify-center">
        {/* Rising music notes */}
        <svg
          viewBox="0 0 24 24"
          className="pointer-events-none absolute left-4 top-10 h-6 w-6 animate-music-note"
          style={{ '--note-x': '-28px', animationDelay: '0.1s', color: theme.matrixSecondary } as React.CSSProperties}
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M12 3v10.55A4 4 0 1 0 14 17V7h4V3h-6z" />
        </svg>
        <svg
          viewBox="0 0 24 24"
          className="pointer-events-none absolute right-6 top-6 h-5 w-5 animate-music-note"
          style={{ '--note-x': '26px', animationDelay: '0.9s', color: '#ffd84d' } as React.CSSProperties}
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M12 3v10.55A4 4 0 1 0 14 17V7h4V3h-6z" />
        </svg>
        <svg
          viewBox="0 0 24 24"
          className="pointer-events-none absolute left-8 top-16 h-4 w-4 animate-music-note"
          style={{ '--note-x': '-18px', animationDelay: '1.6s', color: '#ffffff' } as React.CSSProperties}
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M12 3v10.55A4 4 0 1 0 14 17V7h4V3h-6z" />
        </svg>

        <svg
          viewBox="0 0 220 220"
          className="h-52 w-52 sm:h-64 sm:w-64 animate-cat-bob"
          style={{ filter: 'drop-shadow(0 16px 32px rgba(0,0,0,0.55))' }}
          role="img"
          aria-label="Cute white birthday cat in a party hat playing an acoustic guitar"
        >
          {/* Tail */}
          <path
            d="M150 176 Q186 164 182 132 Q180 116 168 122"
            fill="none"
            stroke="#f7f4f0"
            strokeWidth="12"
            strokeLinecap="round"
          />

          {/* Feet */}
          <ellipse cx="94" cy="192" rx="16" ry="9" fill="#f7f4f0" stroke="#302b33" strokeWidth="2.5" />
          <ellipse cx="132" cy="192" rx="16" ry="9" fill="#f7f4f0" stroke="#302b33" strokeWidth="2.5" />

          {/* Body */}
          <path
            d="M78 132 Q74 182 94 188 L134 188 Q154 182 150 132 Q146 112 114 112 Q82 112 78 132 Z"
            fill="#faf7f3"
            stroke="#302b33"
            strokeWidth="2.5"
          />

          {/* Party hat */}
          <path
            d="M95 66 L112 20 L132 64 Z"
            fill={theme.matrixPrimary}
            stroke="#302b33"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path d="M101 50 L126 48" stroke="#ffd84d" strokeWidth="4" strokeLinecap="round" />
          <circle cx="112" cy="19" r="6" fill="#ffd84d" stroke="#302b33" strokeWidth="2" />

          {/* Cat Ears */}
          <path d="M78 86 L74 52 L100 68 Z" fill="#faf7f3" stroke="#302b33" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M82 80 L80 61 L94 70 Z" fill="#ffb8cf" />
          <path d="M148 86 L152 52 L126 68 Z" fill="#faf7f3" stroke="#302b33" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M144 80 L146 61 L132 70 Z" fill="#ffb8cf" />

          {/* Head */}
          <ellipse cx="113" cy="96" rx="44" ry="36" fill="#faf7f3" stroke="#302b33" strokeWidth="2.5" />

          {/* Blush */}
          <ellipse cx="86" cy="105" rx="8" ry="4.5" fill="#ffb0ca" opacity="0.72" />
          <ellipse cx="140" cy="105" rx="8" ry="4.5" fill="#ffb0ca" opacity="0.72" />

          {/* Happy closed/twinkling eyes */}
          <path d="M90 94 Q96 88 102 94" fill="none" stroke="#302b33" strokeWidth="3" strokeLinecap="round" />
          <path d="M124 94 Q130 88 136 94" fill="none" stroke="#302b33" strokeWidth="3" strokeLinecap="round" />

          {/* Tiny nose & cat smile */}
          <path d="M110 99 L116 99 L113 103 Z" fill="#ff7aa2" />
          <path d="M106 107 Q110 112 113 105 Q116 112 120 107" fill="none" stroke="#302b33" strokeWidth="2.2" strokeLinecap="round" />

          {/* Whiskers */}
          <path d="M74 99 L60 96 M74 105 L59 107 M152 99 L166 96 M152 105 L167 107" stroke="#302b33" strokeWidth="1.8" strokeLinecap="round" opacity="0.65" />

          {/* Acoustic Guitar */}
          <g transform="rotate(-18 112 146)">
            {/* Neck */}
            <rect x="46" y="138" width="54" height="11" rx="4" fill="#6b4226" stroke="#302b33" strokeWidth="2" />
            <rect x="36" y="135" width="14" height="17" rx="3" fill="#4f2f19" stroke="#302b33" strokeWidth="2" />
            {/* Body */}
            <circle cx="110" cy="144" r="21" fill="#d98a4a" stroke="#302b33" strokeWidth="2.2" />
            <circle cx="132" cy="144" r="25" fill="#d98a4a" stroke="#302b33" strokeWidth="2.2" />
            <circle cx="119" cy="144" r="19" fill="#d98a4a" />
            {/* Sound hole & bridge */}
            <circle cx="116" cy="144" r="7.5" fill="#3a2114" stroke="#f7d7a6" strokeWidth="2" />
            <rect x="135" y="134" width="6" height="20" rx="2" fill="#4f2f19" />
            {/* Strings */}
            <line x1="48" y1="141" x2="136" y2="141" stroke="#fff3db" strokeWidth="0.9" opacity="0.8" />
            <line x1="48" y1="144" x2="136" y2="144" stroke="#fff3db" strokeWidth="0.9" opacity="0.8" />
            <line x1="48" y1="147" x2="136" y2="147" stroke="#fff3db" strokeWidth="0.9" opacity="0.8" />
          </g>

          {/* Left paw holding neck */}
          <ellipse cx="78" cy="150" rx="9" ry="7.5" fill="#faf7f3" stroke="#302b33" strokeWidth="2.2" />

          {/* Right strumming arm */}
          <g className="animate-strum-arm">
            <path
              d="M128 128 Q140 144 128 156"
              fill="none"
              stroke="#faf7f3"
              strokeWidth="13"
              strokeLinecap="round"
            />
            <path
              d="M128 128 Q140 144 128 156"
              fill="none"
              stroke="#302b33"
              strokeWidth="2.2"
              strokeLinecap="round"
              opacity="0.35"
            />
            <ellipse cx="127" cy="156" rx="8" ry="6.5" fill="#faf7f3" stroke="#302b33" strokeWidth="2.2" />
          </g>
        </svg>
      </div>

      <p className="mt-1 text-sm font-medium tracking-wide text-white/75">
        For {recipientName}
      </p>

      <button
        type="button"
        onClick={onContinue}
        className="mt-6 rounded-full border border-white/20 bg-white/10 px-6 py-2.5 text-sm font-medium text-white backdrop-blur-md transition-all duration-200 hover:bg-white/20 hover:border-white/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 whitespace-nowrap"
      >
        Open Birthday Card
      </button>
    </section>
  );
}
