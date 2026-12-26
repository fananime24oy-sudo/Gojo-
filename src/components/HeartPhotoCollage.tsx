import { useEffect, useMemo, useState } from 'react';
import { X } from 'lucide-react';
import type { BirthdayConfig, MemoryPhoto, ThemePalette } from '../types/birthday';
import { generateHeartCollagePoints } from '../utils/birthdayLogic';

interface HeartPhotoCollageProps {
  config: BirthdayConfig;
  theme: ThemePalette;
  onReplay: () => void;
}

export function HeartPhotoCollage({ config, theme, onReplay }: HeartPhotoCollageProps) {
  const [phase, setPhase] = useState<'stack' | 'fan'>('stack');
  const [activePhoto, setActivePhoto] = useState<MemoryPhoto | null>(null);

  const slots = useMemo(() => generateHeartCollagePoints(16), []);

  useEffect(() => {
    // Matches video 00:33–00:35: brief center deck, then fans smoothly into glowing heart silhouette
    const timer = window.setTimeout(() => {
      setPhase('fan');
    }, 380);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!activePhoto) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActivePhoto(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activePhoto]);

  return (
    <section
      className="relative z-10 flex min-h-full w-full flex-col items-center justify-center px-4 py-12 animate-scene-enter"
      aria-label={`Heart photo collage for ${config.recipientName}`}
      data-testid="heart-photo-collage"
      data-collage-phase={phase}
    >
      {/* Responsive stage framing the giant glowing heart silhouette cleanly */}
      <div
        className={`relative h-[min(70vh,560px)] w-[min(94vw,680px)] [--hx:4.4px] [--hy:4.0px] sm:[--hx:7.3px] sm:[--hy:6.3px] ${
          phase === 'fan' ? 'animate-mosaic-pulse' : ''
        }`}
      >
        {/* Subtle breathing heart halo contour tracing softly behind the tiles */}
        <svg
          viewBox="0 0 600 540"
          className={`pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-1000 ${
            phase === 'fan' ? 'opacity-100 animate-halo-breathe' : 'opacity-0'
          }`}
          aria-hidden="true"
        >
          <path
            d="M300 470 C300 470 92 342 92 198 C92 122 150 76 212 76 C256 76 286 102 300 132 C314 102 344 76 388 76 C450 76 508 122 508 198 C508 342 300 470 300 470 Z"
            fill="none"
            stroke={theme.matrixSecondary}
            strokeWidth="1.5"
            strokeDasharray="6 8"
            opacity="0.42"
          />
        </svg>

        {slots.map((slot) => {
          const photo = config.photos[slot.index % config.photos.length];
          if (!photo) return null;

          const stackOffsetX = (slot.index % 5 - 2) * 3;
          const stackOffsetY = (slot.index % 4 - 1.5) * 3;
          const stackRot = (slot.index % 7 - 3) * 3.5;

          const dxPct = slot.xPercent - 50;
          const dyPct = slot.yPercent - 50;
          const rot = phase === 'fan' ? slot.rotateDeg : stackRot;
          const scale = phase === 'fan' ? slot.sizeScale : 0.92;
          const delay = Math.round(slot.delayMs * 0.48);

          return (
            <button
              key={slot.index}
              type="button"
              onClick={() => setActivePhoto(photo)}
              className="group absolute left-1/2 top-1/2 h-[56px] w-[56px] sm:h-[78px] sm:w-[78px] overflow-hidden rounded-[12px] bg-[#161221] p-[2px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 cursor-pointer will-change-transform"
              style={{
                zIndex: slot.zIndex,
                transform:
                  phase === 'fan'
                    ? `translate(-50%, -50%) translate3d(calc(${dxPct} * var(--hx)), calc(${dyPct} * var(--hy)), 0) rotate(${rot}deg) scale(${scale})`
                    : `translate(-50%, -50%) translate3d(${stackOffsetX}px, ${stackOffsetY}px, 0) rotate(${rot}deg) scale(${scale})`,
                transition: `transform 980ms cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms, box-shadow 300ms ease`,
                boxShadow: `0 0 10px ${theme.heartGlow}, 0 6px 18px rgba(0,0,0,0.48)`,
                border: `1px solid ${theme.matrixSecondary}99`,
              }}
              aria-label={`View memory: ${photo.caption}`}
            >
              <img
                src={photo.src}
                alt={photo.caption}
                referrerPolicy="no-referrer"
                className="h-full w-full rounded-[9px] object-cover transition-transform duration-300 group-hover:scale-110"
              />
            </button>
          );
        })}

        {/* Quiet central wish label revealed once heart fans open */}
        <div
          className={`pointer-events-none absolute left-1/2 top-[48%] z-30 -translate-x-1/2 -translate-y-1/2 text-center transition-all duration-700 delay-500 max-w-[200px] sm:max-w-[240px] ${
            phase === 'fan' ? 'opacity-100 scale-100' : 'opacity-0 scale-90'
          }`}
        >
          <p
            className="font-note italic text-lg sm:text-2xl leading-tight text-white/95 drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)]"
            style={{ textShadow: `0 0 10px ${theme.particleGlow}` }}
          >
            Happy Birthday, {config.recipientName}
          </p>
          <p className="mt-1 text-[11px] font-medium tracking-wide text-white/70">
            {config.senderName}
          </p>
        </div>
      </div>

      {/* Bottom gentle hint / replay action */}
      <div className="mt-3 flex items-center gap-4 text-xs sm:text-sm text-white/70">
        <span>Tap any photo to zoom</span>
        <span aria-hidden="true">·</span>
        <button
          type="button"
          onClick={onReplay}
          className="font-medium text-white underline underline-offset-4 decoration-white/35 hover:decoration-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 rounded-sm whitespace-nowrap"
        >
          Replay from start
        </button>
      </div>

      {/* Lightbox Modal */}
      {activePhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-4 backdrop-blur-md animate-soft-pop"
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.caption}
          onClick={() => setActivePhoto(null)}
        >
          <div
            className="relative w-full max-w-md overflow-hidden rounded-2xl bg-[#fbf6ea] p-3 shadow-[0_32px_90px_rgba(0,0,0,0.75)]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActivePhoto(null)}
              className="absolute right-5 top-5 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full bg-black/65 text-white transition-colors hover:bg-black/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              aria-label="Close photo preview"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="aspect-square w-full overflow-hidden rounded-xl bg-[#e8ddd0]">
              <img
                src={activePhoto.src}
                alt={activePhoto.caption}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="px-2 pb-2 pt-3 text-center">
              <p className="font-note italic text-xl text-[#3c2d26]">{activePhoto.caption}</p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
