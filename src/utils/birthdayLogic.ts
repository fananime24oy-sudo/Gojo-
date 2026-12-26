import type {
  AccentThemeId,
  BirthdayConfig,
  BookFlipState,
  CardSpread,
  HeartCollageSlot,
  MemoryPhoto,
  SequenceAct,
  ThemePalette,
  TimelineStep,
} from '../types/birthday';
import { DEFAULT_MEMORY_PHOTOS } from './defaultArtworks';

export const THEME_PALETTES: Record<AccentThemeId, ThemePalette> = {
  rose: {
    id: 'rose',
    label: 'Rose Pink',
    matrixPrimary: '#e24c8c',
    matrixSecondary: '#f29bc0',
    matrixTip: '#fceaf2',
    particleCore: '#f6cadc',
    particleGlow: 'rgba(232, 108, 162, 0.55)',
    heartGlow: 'rgba(238, 122, 172, 0.34)',
    cardAccent: '#e25372',
    uiAccent: '#eb6da3',
    uiAccentSoft: 'rgba(235, 109, 163, 0.14)',
  },
  gold: {
    id: 'gold',
    label: 'Champagne Gold',
    matrixPrimary: '#e0aa45',
    matrixSecondary: '#f2d389',
    matrixTip: '#fcf6e6',
    particleCore: '#f7e4b2',
    particleGlow: 'rgba(224, 170, 69, 0.5)',
    heartGlow: 'rgba(230, 184, 92, 0.32)',
    cardAccent: '#d18824',
    uiAccent: '#e6b24d',
    uiAccentSoft: 'rgba(230, 178, 77, 0.14)',
  },
  lavender: {
    id: 'lavender',
    label: 'Soft Lavender',
    matrixPrimary: '#a676e6',
    matrixSecondary: '#ceb2f7',
    matrixTip: '#f5effc',
    particleCore: '#e2d2f8',
    particleGlow: 'rgba(166, 118, 230, 0.5)',
    heartGlow: 'rgba(176, 134, 235, 0.32)',
    cardAccent: '#8c5ad9',
    uiAccent: '#ad80eb',
    uiAccentSoft: 'rgba(173, 128, 235, 0.14)',
  },
  coral: {
    id: 'coral',
    label: 'Warm Coral',
    matrixPrimary: '#e66c62',
    matrixSecondary: '#f5ada6',
    matrixTip: '#fcf0ef',
    particleCore: '#f8d2cd',
    particleGlow: 'rgba(230, 108, 98, 0.5)',
    heartGlow: 'rgba(235, 122, 112, 0.32)',
    cardAccent: '#d9534b',
    uiAccent: '#eb796f',
    uiAccentSoft: 'rgba(235, 121, 111, 0.14)',
  },
};

export const STORAGE_KEY = 'birthday_surprise_config_v3';

export const DEFAULT_BIRTHDAY_CONFIG: BirthdayConfig = {
  recipientName: 'Sonu',
  senderName: 'Your best friend',
  themeId: 'rose',
  introLine1: 'Happy',
  introLine2: 'Birthday',
  autoPlay: true,
  photos: DEFAULT_MEMORY_PHOTOS,
  spreads: [
    {
      id: 'spread-1',
      message: 'Happy birthday best friend ❤️',
      leftPhotoId: 'photo-1',
      rightPhotoId: 'photo-2',
    },
    {
      id: 'spread-2',
      message: "As long as you're smiling, I'm happy. Stay happy, best friend.",
      leftPhotoId: 'photo-3',
      rightPhotoId: 'photo-4',
    },
  ],
};

export const VALID_ACTS: SequenceAct[] = ['rain', 'wish', 'cat', 'card', 'heart'];

export function isValidThemeId(value: unknown): value is AccentThemeId {
  return value === 'rose' || value === 'gold' || value === 'lavender' || value === 'coral';
}

export function isValidAct(value: unknown): value is SequenceAct {
  return (
    value === 'rain' ||
    value === 'wish' ||
    value === 'cat' ||
    value === 'card' ||
    value === 'heart'
  );
}

/**
 * Generates the exact timeline matching the video's opening sequence:
 * Rain countdown (3 -> 2 -> 1) -> Wish morph (Happy -> Birthday -> Name -> Heart)
 */
export function buildSequenceTimeline(config: Pick<BirthdayConfig, 'recipientName' | 'introLine1' | 'introLine2'>): TimelineStep[] {
  const safeName = config.recipientName.trim() || 'You';
  const line1 = config.introLine1.trim() || 'Happy';
  const line2 = config.introLine2.trim() || 'Birthday';

  return [
    { id: 'count-3', act: 'rain', kind: 'number', label: '3', durationMs: 1150 },
    { id: 'count-2', act: 'rain', kind: 'number', label: '2', durationMs: 1150 },
    { id: 'count-1', act: 'rain', kind: 'number', label: '1', durationMs: 1200 },
    { id: 'wish-1', act: 'wish', kind: 'text', label: line1, durationMs: 1650 },
    { id: 'wish-2', act: 'wish', kind: 'text', label: line2, durationMs: 1750 },
    { id: 'wish-name', act: 'wish', kind: 'text', label: safeName, durationMs: 1950 },
    { id: 'wish-heart', act: 'wish', kind: 'heart', label: '♥', durationMs: 1900 },
  ];
}

/**
 * Computes evenly spaced photo tile coordinates forming the iconic
 * glowing heart silhouette shown at 00:35–00:40 in the reference video.
 */
export function generateHeartCollagePoints(count = 16): HeartCollageSlot[] {
  const safeCount = Math.max(8, Math.min(28, Math.round(count)));
  const denseSteps = 360;
  const polyline: Array<{ x: number; y: number; t: number; dist: number }> = [];
  let cumulative = 0;

  for (let i = 0; i <= denseSteps; i++) {
    const t = (Math.PI * 2 * i) / denseSteps;
    const rawX = 16 * Math.pow(Math.sin(t), 3);
    const rawY = -(
      13 * Math.cos(t) -
      5 * Math.cos(2 * t) -
      2 * Math.cos(3 * t) -
      Math.cos(4 * t)
    );
    const prev = polyline[i - 1];
    if (prev) {
      cumulative += Math.hypot(rawX - prev.x, rawY - prev.y);
    }
    polyline.push({ x: rawX, y: rawY, t, dist: cumulative });
  }

  const totalLength = cumulative || 1;
  const slots: HeartCollageSlot[] = [];

  for (let i = 0; i < safeCount; i++) {
    const targetDist = (totalLength * i) / safeCount;
    let p = polyline[0];
    for (let j = 1; j < polyline.length; j++) {
      if (polyline[j].dist >= targetDist) {
        p = polyline[j];
        break;
      }
    }

    // Normalize into comfortable percentage bounds (center = 50, 50)
    const xPercent = Number((50 + p.x * 2.15).toFixed(2));
    const yPercent = Number((47.5 + p.y * 2.18).toFixed(2));

    // Gentle outward-facing tilt matching collage charm
    const rotateDeg = Number((Math.sin(p.t * 2) * 6.0).toFixed(1));
    const isFocal = i % 4 === 0;
    const sizeScale = isFocal ? 1.06 : 0.94;

    slots.push({
      index: i,
      xPercent,
      yPercent,
      rotateDeg,
      sizeScale,
      delayMs: i * 50,
      zIndex: isFocal ? 20 + i : 5 + i,
    });
  }

  return slots;
}

/**
 * Clean state machine for the interactive 3D greeting card flip book.
 */
export function computeNextBookStep(current: BookFlipState, totalSpreads: number): BookFlipState | 'done' {
  const safeTotal = Math.max(1, totalSpreads);

  if (current.status === 'closed-front') {
    return { status: 'open-spread', spreadIndex: 0 };
  }

  if (current.status === 'open-spread') {
    if (current.spreadIndex < safeTotal - 1) {
      return { status: 'open-spread', spreadIndex: current.spreadIndex + 1 };
    }
    return { status: 'closing', spreadIndex: safeTotal - 1 };
  }

  return 'done';
}

export function computePrevBookStep(current: BookFlipState): BookFlipState {
  if (current.status === 'closing') {
    return { status: 'open-spread', spreadIndex: current.spreadIndex };
  }
  if (current.status === 'open-spread') {
    if (current.spreadIndex > 0) {
      return { status: 'open-spread', spreadIndex: current.spreadIndex - 1 };
    }
    return { status: 'closed-front', spreadIndex: 0 };
  }
  return { status: 'closed-front', spreadIndex: 0 };
}

function clampString(value: unknown, fallback: string, maxLen: number): string {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed.slice(0, maxLen) : fallback;
}

export function sanitizeBirthdayConfig(raw: unknown): BirthdayConfig {
  if (!raw || typeof raw !== 'object') {
    return DEFAULT_BIRTHDAY_CONFIG;
  }

  const input = raw as Partial<BirthdayConfig>;
  const photos: MemoryPhoto[] = Array.isArray(input.photos) && input.photos.length >= 2
    ? input.photos
        .filter((p): p is MemoryPhoto => Boolean(p && typeof p.id === 'string' && typeof p.src === 'string' && p.src.length > 0))
        .map((p, idx) => ({
          id: p.id || `photo-${idx + 1}`,
          caption: clampString(p.caption, `Memory ${idx + 1}`, 80),
          src: p.src,
        }))
    : DEFAULT_MEMORY_PHOTOS;

  const photoIds = new Set(photos.map((p) => p.id));
  const fallbackPhotoId = photos[0]?.id ?? DEFAULT_MEMORY_PHOTOS[0].id;
  const secondFallbackId = photos[1]?.id ?? fallbackPhotoId;

  const spreads: CardSpread[] = Array.isArray(input.spreads) && input.spreads.length > 0
    ? input.spreads
        .filter((s): s is CardSpread => Boolean(s && typeof s.id === 'string'))
        .slice(0, 6)
        .map((s, idx) => ({
          id: s.id || `spread-${idx + 1}`,
          message: clampString(s.message, DEFAULT_BIRTHDAY_CONFIG.spreads[0].message, 160),
          leftPhotoId: photoIds.has(s.leftPhotoId) ? s.leftPhotoId : fallbackPhotoId,
          rightPhotoId: photoIds.has(s.rightPhotoId) ? s.rightPhotoId : secondFallbackId,
        }))
    : DEFAULT_BIRTHDAY_CONFIG.spreads;

  return {
    recipientName: clampString(input.recipientName, DEFAULT_BIRTHDAY_CONFIG.recipientName, 24),
    senderName: clampString(input.senderName, DEFAULT_BIRTHDAY_CONFIG.senderName, 40),
    themeId: isValidThemeId(input.themeId) ? input.themeId : DEFAULT_BIRTHDAY_CONFIG.themeId,
    introLine1: clampString(input.introLine1, DEFAULT_BIRTHDAY_CONFIG.introLine1, 16),
    introLine2: clampString(input.introLine2, DEFAULT_BIRTHDAY_CONFIG.introLine2, 16),
    autoPlay: typeof input.autoPlay === 'boolean' ? input.autoPlay : true,
    photos,
    spreads,
  };
}

/**
 * Encodes personalized text/theme parameters into a clean, compact share URL
 * (used by the Heart QR code modal so scanning the QR opens with the person's name & messages!).
 */
export function encodeConfigToShareUrl(baseUrl: string, config: BirthdayConfig): string {
  const url = new URL(baseUrl);
  url.searchParams.set('to', config.recipientName);
  url.searchParams.set('theme', config.themeId);
  if (config.spreads[0]?.message) {
    url.searchParams.set('m1', config.spreads[0].message.slice(0, 90));
  }
  if (config.spreads[1]?.message) {
    url.searchParams.set('m2', config.spreads[1].message.slice(0, 90));
  }
  if (config.senderName) {
    url.searchParams.set('from', config.senderName.slice(0, 32));
  }
  url.searchParams.delete('stage');
  url.searchParams.delete('autostart');
  return url.toString();
}

export function decodeConfigFromSearch(search: string, baseConfig: BirthdayConfig): {
  config: BirthdayConfig;
  initialAct: SequenceAct;
  autoStartRequested: boolean;
} {
  const params = new URLSearchParams(search);
  const next = sanitizeBirthdayConfig(baseConfig);

  const to = params.get('to');
  if (to && to.trim()) {
    next.recipientName = to.trim().slice(0, 24);
  }

  const from = params.get('from');
  if (from && from.trim()) {
    next.senderName = from.trim().slice(0, 40);
  }

  const theme = params.get('theme');
  if (isValidThemeId(theme)) {
    next.themeId = theme;
  }

  const m1 = params.get('m1');
  const m2 = params.get('m2');
  if ((m1 && m1.trim()) || (m2 && m2.trim())) {
    next.spreads = next.spreads.map((spread, idx) => {
      if (idx === 0 && m1 && m1.trim()) return { ...spread, message: m1.trim().slice(0, 160) };
      if (idx === 1 && m2 && m2.trim()) return { ...spread, message: m2.trim().slice(0, 160) };
      return spread;
    });
  }

  const stageParam = params.get('stage');
  const autoStartRequested = params.get('autostart') === '1';
  let initialAct: SequenceAct = 'rain';
  if (isValidAct(stageParam)) {
    initialAct = stageParam;
  } else if (autoStartRequested) {
    initialAct = 'card';
  }

  return { config: next, initialAct, autoStartRequested };
}

export function getActLabel(act: SequenceAct): string {
  switch (act) {
    case 'rain':
      return 'Countdown';
    case 'wish':
      return 'Wish';
    case 'cat':
      return 'Melody';
    case 'card':
      return 'Card';
    case 'heart':
      return 'Collage';
  }
}
