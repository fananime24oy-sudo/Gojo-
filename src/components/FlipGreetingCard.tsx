import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { BirthdayConfig, BookFlipState, MemoryPhoto, ThemePalette } from '../types/birthday';
import { computeNextBookStep, computePrevBookStep } from '../utils/birthdayLogic';
import { soundBox } from '../utils/soundBox';

interface FlipGreetingCardProps {
  config: BirthdayConfig;
  theme: ThemePalette;
  onComplete: () => void;
}

function CoverHandsIllustration({ accentColor }: { accentColor: string }) {
  return (
    <svg
      viewBox="0 0 280 200"
      className="mx-auto block w-full max-w-[260px] select-none"
      aria-hidden="true"
    >
      {/* Floating heart centered */}
      <g className="animate-heart-pulse" style={{ transformOrigin: '140px 80px' }}>
        <path
          d="M140 108 C140 108 102 82 102 60 C102 47 112 38 124 38 C132 38 138 43 140 49 C142 43 148 38 156 38 C168 38 178 47 178 60 C178 82 140 108 140 108 Z"
          fill={accentColor}
          stroke="#4b352c"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        <path
          d="M118 54 Q122 48 129 49"
          fill="none"
          stroke="#ffd8e2"
          strokeWidth="3"
          strokeLinecap="round"
          opacity="0.82"
        />
      </g>

      {/* Left cute cradling hand (symmetrical around x=140) */}
      <g transform="translate(140, 200)">
        <g transform="translate(-112, -108) rotate(-18 52 72)">
          <path
            d="M14 108 L18 58 C18 47 28 45 30 56 L31 64 C33 34 45 34 45 58 L46 60 C48 29 60 29 60 58 L61 61 C64 38 75 40 73 66 L70 82 L82 69 C88 63 96 71 88 82 L68 112 L14 112 Z"
            fill="#f4d88c"
            stroke="#4b352c"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>

        {/* Right cute cradling hand (exact mirror of left) */}
        <g transform="scale(-1, 1) translate(-112, -108) rotate(-18 52 72)">
          <path
            d="M14 108 L18 58 C18 47 28 45 30 56 L31 64 C33 34 45 34 45 58 L46 60 C48 29 60 29 60 58 L61 61 C64 38 75 40 73 66 L70 82 L82 69 C88 63 96 71 88 82 L68 112 L14 112 Z"
            fill="#f4d88c"
            stroke="#4b352c"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </g>
    </svg>
  );
}

export function FlipGreetingCard({ config, theme, onComplete }: FlipGreetingCardProps) {
  const [flipState, setFlipState] = useState<BookFlipState>({
    status: 'closed-front',
    spreadIndex: 0,
  });
  const [isFlipping, setIsFlipping] = useState(false);

  const photoMap = useMemo(() => {
    const map = new Map<string, MemoryPhoto>();
    for (const p of config.photos) {
      map.set(p.id, p);
    }
    return map;
  }, [config.photos]);

  const totalSpreads = Math.max(1, config.spreads.length);
  const activeSpread = config.spreads[Math.min(flipState.spreadIndex, totalSpreads - 1)] ?? config.spreads[0];
  const leftPhoto = photoMap.get(activeSpread.leftPhotoId) ?? config.photos[0];
  const rightPhoto = photoMap.get(activeSpread.rightPhotoId) ?? config.photos[1] ?? config.photos[0];

  useEffect(() => {
    if (flipState.status !== 'closing') return;
    const timer = window.setTimeout(() => {
      onComplete();
    }, 900);
    return () => window.clearTimeout(timer);
  }, [flipState.status, onComplete]);

  const triggerAdvance = () => {
    if (isFlipping || flipState.status === 'closing') return;
    soundBox.playChime(flipState.status === 'closed-front' ? 523.25 : 659.25);
    setIsFlipping(true);
    const next = computeNextBookStep(flipState, totalSpreads);
    if (next === 'done') {
      onComplete();
      return;
    }
    setFlipState(next);
    window.setTimeout(() => setIsFlipping(false), 480);
  };

  const triggerPrev = () => {
    if (isFlipping || flipState.status === 'closed-front') return;
    soundBox.playChime(440);
    setIsFlipping(true);
    setFlipState((prev) => computePrevBookStep(prev));
    window.setTimeout(() => setIsFlipping(false), 480);
  };

  const isOpen = flipState.status === 'open-spread';

  const statusText = flipState.status === 'closed-front'
    ? 'Tap the card to open'
    : flipState.status === 'closing'
      ? 'Opening your memory heart...'
      : flipState.spreadIndex < totalSpreads - 1
        ? `Spread ${flipState.spreadIndex + 1} of ${totalSpreads} · Tap to flip`
        : `Spread ${flipState.spreadIndex + 1} of ${totalSpreads} · Tap to reveal collage`;

  return (
    <section
      className="relative z-10 flex min-h-full w-full flex-col items-center justify-center px-4 py-14 sm:px-8 animate-scene-enter"
      aria-label="Interactive birthday greeting card"
      data-testid="flip-greeting-card"
      data-card-status={flipState.status}
      data-spread-index={flipState.spreadIndex}
    >
      {/* Top cream message banner (visible when card opens, matching video 00:21–00:30) */}
      <div
        className={`relative mb-5 w-full max-w-[680px] transition-all duration-700 ease-out ${
          isOpen
            ? 'opacity-100 translate-y-0 scale-100'
            : 'opacity-0 -translate-y-4 scale-95 pointer-events-none h-0 mb-0 overflow-hidden'
        }`}
      >
        <div
          className="relative rounded-2xl bg-[#fbf6ea] px-6 py-5 sm:px-10 sm:py-6 text-center text-[#3c2d26] shadow-[0_18px_45px_rgba(0,0,0,0.46)]"
          style={{ border: '1px solid rgba(75,53,44,0.08)' }}
        >
          {/* Delicate heart pair accent in top-right corner like the video */}
          <svg
            viewBox="0 0 36 28"
            className="pointer-events-none absolute right-3.5 top-3 h-5 w-7 opacity-85"
            aria-hidden="true"
          >
            <path d="M12 20s-7-4.5-7-9.2A3.8 3.8 0 0 1 12 8.2a3.8 3.8 0 0 1 7 2.6C19 15.5 12 20 12 20z" fill={theme.matrixPrimary} />
            <path d="M26 15s-4.5-2.9-4.5-6A2.5 2.5 0 0 1 26 7.4a2.5 2.5 0 0 1 4.5 1.6C30.5 12.1 26 15 26 15z" fill={theme.matrixSecondary} />
          </svg>
          <p
            className="font-note italic text-xl sm:text-3xl leading-snug tracking-normal text-[#43332c] animate-soft-pop"
            key={activeSpread.id}
          >
            {activeSpread.message}
          </p>
        </div>
      </div>

      {/* Main 3D Card Container */}
      <div className="card-perspective flex w-full max-w-[680px] items-center justify-center">
        {!isOpen ? (
          <button
            type="button"
            onClick={triggerAdvance}
            className={`group relative flex h-[340px] w-[264px] sm:h-[390px] sm:w-[300px] flex-col items-center justify-end overflow-hidden rounded-[22px] bg-[#fbf6ea] pb-2 pt-8 shadow-[0_24px_60px_rgba(0,0,0,0.58)] transition-all duration-700 ease-out hover:-translate-y-1.5 hover:shadow-[0_28px_70px_rgba(0,0,0,0.65)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 ${
              flipState.status === 'closing' ? 'scale-90 opacity-0 rotate-y-12' : 'scale-100 opacity-100'
            }`}
            aria-label={flipState.status === 'closing' ? 'Closing card' : 'Open birthday card'}
          >
            <div className="mb-auto text-center px-5">
              <p className="font-note italic text-lg text-[#7c6154]">
                For {config.recipientName}
              </p>
            </div>
            <div className="w-full px-4 transition-transform duration-500 ease-out group-hover:scale-[1.035]">
              <CoverHandsIllustration accentColor={theme.cardAccent} />
            </div>
          </button>
        ) : (
          <div className="relative w-full" key={`spread-frame-${activeSpread.id}`}>
            <button
              type="button"
              onClick={triggerAdvance}
              className="group relative grid w-full grid-cols-2 overflow-hidden rounded-[18px] bg-[#fbf6ea] p-2.5 sm:p-3.5 shadow-[0_26px_70px_rgba(0,0,0,0.6)] transition-transform duration-500 ease-out hover:scale-[1.01] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 animate-page-glide"
              aria-label={
                flipState.spreadIndex < totalSpreads - 1
                  ? 'Flip to next spread'
                  : 'Finish card and reveal heart photo collage'
              }
            >
              {/* Left Page */}
              <div className="relative aspect-[4/4.3] w-full overflow-hidden rounded-l-[12px] bg-[#efe5d5]">
                {leftPhoto && (
                  <img
                    key={leftPhoto.id}
                    src={leftPhoto.src}
                    alt={leftPhoto.caption}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]"
                  />
                )}
                {/* Inner book spine shadow */}
                <div
                  className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-black/26 via-black/9 to-transparent"
                  aria-hidden="true"
                />
              </div>

              {/* Right Page */}
              <div className="relative aspect-[4/4.3] w-full overflow-hidden rounded-r-[12px] bg-[#efe5d5]">
                {rightPhoto && (
                  <img
                    key={rightPhoto.id}
                    src={rightPhoto.src}
                    alt={rightPhoto.caption}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]"
                  />
                )}
                {/* Inner book spine shadow */}
                <div
                  className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-black/24 via-black/8 to-transparent"
                  aria-hidden="true"
                />
              </div>

              {/* Center seam highlight */}
              <div
                className="pointer-events-none absolute inset-y-3 left-1/2 w-[1.5px] -translate-x-1/2 bg-black/18"
                aria-hidden="true"
              />
            </button>
          </div>
        )}
      </div>

      {/* Subtle Controls & Caption Row */}
      <div className="mt-6 flex items-center justify-center gap-3">
        {isOpen && (
          <button
            type="button"
            onClick={triggerPrev}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white/90 backdrop-blur-md transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
            aria-label="Previous spread"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        )}

        <p className="text-xs sm:text-sm font-medium text-white/75 tracking-wide whitespace-nowrap">
          {statusText}
        </p>

        {flipState.status !== 'closing' && (
          <button
            type="button"
            onClick={triggerAdvance}
            className="inline-flex h-10 items-center gap-1 rounded-full border border-white/15 bg-white/10 px-4 text-xs font-medium text-white/95 backdrop-blur-md transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 whitespace-nowrap"
            aria-label={isOpen ? 'Next page' : 'Open card'}
          >
            <span>{isOpen ? (flipState.spreadIndex < totalSpreads - 1 ? 'Next' : 'Collage') : 'Open'}</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </section>
  );
}
