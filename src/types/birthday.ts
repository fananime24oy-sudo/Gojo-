export type AccentThemeId = 'rose' | 'gold' | 'lavender' | 'coral';

export type SequenceAct = 'rain' | 'wish' | 'cat' | 'card' | 'heart';

export interface ThemePalette {
  id: AccentThemeId;
  label: string;
  matrixPrimary: string;
  matrixSecondary: string;
  matrixTip: string;
  particleCore: string;
  particleGlow: string;
  heartGlow: string;
  cardAccent: string;
  uiAccent: string;
  uiAccentSoft: string;
}

export interface MemoryPhoto {
  id: string;
  caption: string;
  src: string;
}

export interface CardSpread {
  id: string;
  message: string;
  leftPhotoId: string;
  rightPhotoId: string;
}

export interface BirthdayConfig {
  recipientName: string;
  senderName: string;
  themeId: AccentThemeId;
  introLine1: string;
  introLine2: string;
  autoPlay: boolean;
  spreads: CardSpread[];
  photos: MemoryPhoto[];
}

export interface TimelineStep {
  id: string;
  act: 'rain' | 'wish';
  kind: 'number' | 'text' | 'heart';
  label: string;
  durationMs: number;
}

export interface HeartCollageSlot {
  index: number;
  xPercent: number;
  yPercent: number;
  rotateDeg: number;
  sizeScale: number;
  delayMs: number;
  zIndex: number;
}

export interface BookFlipState {
  status: 'closed-front' | 'open-spread' | 'closing';
  spreadIndex: number;
}
