import { useEffect, useState } from 'react';
import { Music, Plus, RotateCcw, Trash2, Upload, Volume2, X } from 'lucide-react';
import type { AccentThemeId, BirthdayConfig, CardSpread, MemoryPhoto } from '../types/birthday';
import { DEFAULT_BIRTHDAY_CONFIG, THEME_PALETTES, sanitizeBirthdayConfig } from '../utils/birthdayLogic';

interface CustomizeDrawerProps {
  open: boolean;
  config: BirthdayConfig;
  customSongName: string | null;
  soundOn: boolean;
  volume: number;
  onUploadSong: (file: File | undefined) => Promise<void>;
  onRemoveSong: () => Promise<void>;
  onToggleSound: () => void;
  onVolumeChange: (v: number) => void;
  onClose: () => void;
  onSave: (next: BirthdayConfig, shouldReplay: boolean) => void;
}

const THEME_LIST: AccentThemeId[] = ['rose', 'gold', 'lavender', 'coral'];

export function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const maxSide = 680;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function CustomizeDrawer({
  open,
  config,
  customSongName,
  soundOn,
  volume,
  onUploadSong,
  onRemoveSong,
  onToggleSound,
  onVolumeChange,
  onClose,
  onSave,
}: CustomizeDrawerProps) {
  const [draft, setDraft] = useState<BirthdayConfig>(config);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [uploadNotice, setUploadNotice] = useState<string>('');

  useEffect(() => {
    if (open) {
      setDraft(config);
      setErrorMsg('');
      setUploadNotice('');
    }
  }, [open, config]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const updateSpread = (id: string, patch: Partial<CardSpread>) => {
    setDraft((prev) => ({
      ...prev,
      spreads: prev.spreads.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));
  };

  const addSpread = () => {
    if (draft.spreads.length >= 6) return;
    const p1 = draft.photos[draft.spreads.length % draft.photos.length]?.id ?? draft.photos[0].id;
    const p2 = draft.photos[(draft.spreads.length + 1) % draft.photos.length]?.id ?? p1;
    setDraft((prev) => ({
      ...prev,
      spreads: [
        ...prev.spreads,
        {
          id: `spread-${Date.now()}`,
          message: 'Wishing you endless laughter and warmth today.',
          leftPhotoId: p1,
          rightPhotoId: p2,
        },
      ],
    }));
  };

  const removeSpread = (id: string) => {
    if (draft.spreads.length <= 1) return;
    setDraft((prev) => ({
      ...prev,
      spreads: prev.spreads.filter((s) => s.id !== id),
    }));
  };

  const handlePhotoUpload = async (photoId: string, file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrorMsg('Please select a valid image file (JPG, PNG, or WebP).');
      return;
    }
    setErrorMsg('');
    try {
      const dataUrl = await compressImageToDataUrl(file);
      setDraft((prev) => ({
        ...prev,
        photos: prev.photos.map((p) => (p.id === photoId ? { ...p, src: dataUrl } : p)),
      }));
      setUploadNotice('Photo updated. Remember to save your changes.');
    } catch {
      setErrorMsg('Could not process that image. Please try another photo.');
    }
  };

  const handleAddPhotos = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList).filter((f) => f.type.startsWith('image/'));
    if (files.length === 0) {
      setErrorMsg('Please select valid image files (JPG, PNG, or WebP).');
      return;
    }
    setErrorMsg('');
    try {
      const added: MemoryPhoto[] = [];
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const dataUrl = await compressImageToDataUrl(file);
        added.push({
          id: `photo-${Date.now()}-${i}`,
          caption: file.name.replace(/\.[^.]+$/, '').slice(0, 48) || `Memory ${draft.photos.length + i + 1}`,
          src: dataUrl,
        });
      }
      setDraft((prev) => {
        const merged = [...prev.photos, ...added].slice(0, 12);
        return { ...prev, photos: merged };
      });
      setUploadNotice(`${added.length} photo${added.length > 1 ? 's' : ''} added. Click Save to apply.`);
    } catch {
      setErrorMsg('Could not load one or more selected photos.');
    }
  };

  const removePhoto = (photoId: string) => {
    if (draft.photos.length <= 2) {
      setErrorMsg('Keep at least 2 photos for the card spread.');
      return;
    }
    setErrorMsg('');
    setDraft((prev) => {
      const nextPhotos = prev.photos.filter((p) => p.id !== photoId);
      const fallbackA = nextPhotos[0].id;
      const fallbackB = nextPhotos[1]?.id ?? fallbackA;
      return {
        ...prev,
        photos: nextPhotos,
        spreads: prev.spreads.map((s) => ({
          ...s,
          leftPhotoId: s.leftPhotoId === photoId ? fallbackA : s.leftPhotoId,
          rightPhotoId: s.rightPhotoId === photoId ? fallbackB : s.rightPhotoId,
        })),
      };
    });
  };

  const updateCaption = (photoId: string, caption: string) => {
    setDraft((prev) => ({
      ...prev,
      photos: prev.photos.map((p) => (p.id === photoId ? { ...p, caption } : p)),
    }));
  };

  const handleSubmit = (shouldReplay: boolean) => {
    if (!draft.recipientName.trim()) {
      setErrorMsg('Please enter a recipient name before saving.');
      return;
    }
    const clean = sanitizeBirthdayConfig(draft);
    onSave(clean, shouldReplay);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Customize birthday greeting"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-md flex-col border-l border-white/12 bg-[#0e0c15] text-white shadow-2xl animate-soft-pop"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
          <h2 className="text-base font-semibold tracking-tight text-white">
            Customize Greeting
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-white/70 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
            aria-label="Close customize panel"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="studio-scroll flex-1 space-y-7 overflow-y-auto px-6 py-5">
          {errorMsg && (
            <div className="rounded-xl border border-rose-400/35 bg-rose-500/15 px-3.5 py-2.5 text-xs text-rose-200" role="alert">
              {errorMsg}
            </div>
          )}
          {uploadNotice && (
            <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/12 px-3.5 py-2.5 text-xs text-emerald-200">
              {uploadNotice}
            </div>
          )}

          {/* Recipient & Intro */}
          <div className="space-y-4">
            <h3 className="text-xs font-semibold tracking-wide text-white/60">
              Names & Intro Text
            </h3>

            <div>
              <label htmlFor="recipient-name" className="mb-1.5 block text-xs font-medium text-white/85">
                Recipient Name
              </label>
              <input
                id="recipient-name"
                type="text"
                maxLength={24}
                value={draft.recipientName}
                onChange={(e) => setDraft((prev) => ({ ...prev, recipientName: e.target.value }))}
                placeholder="e.g. Sonu"
                className="w-full rounded-xl border border-white/14 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-white/40 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="sender-name" className="mb-1.5 block text-xs font-medium text-white/85">
                From / Signature Line
              </label>
              <input
                id="sender-name"
                type="text"
                maxLength={40}
                value={draft.senderName}
                onChange={(e) => setDraft((prev) => ({ ...prev, senderName: e.target.value }))}
                placeholder="e.g. Your best friend"
                className="w-full rounded-xl border border-white/14 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-white/40 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="intro-line-1" className="mb-1.5 block text-xs font-medium text-white/85">
                  Particle Word 1
                </label>
                <input
                  id="intro-line-1"
                  type="text"
                  maxLength={16}
                  value={draft.introLine1}
                  onChange={(e) => setDraft((prev) => ({ ...prev, introLine1: e.target.value }))}
                  className="w-full rounded-xl border border-white/14 bg-white/5 px-3.5 py-2.5 text-sm text-white focus:border-white/40 focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="intro-line-2" className="mb-1.5 block text-xs font-medium text-white/85">
                  Particle Word 2
                </label>
                <input
                  id="intro-line-2"
                  type="text"
                  maxLength={16}
                  value={draft.introLine2}
                  onChange={(e) => setDraft((prev) => ({ ...prev, introLine2: e.target.value }))}
                  className="w-full rounded-xl border border-white/14 bg-white/5 px-3.5 py-2.5 text-sm text-white focus:border-white/40 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Memory Photos Upload — elevated right below names so it's effortless to find */}
          <div className="space-y-3 border-t border-white/10 pt-5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold tracking-wide text-white/60">
                Memory Photos ({draft.photos.length}/12)
              </h3>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/18 bg-white/12 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-white/22 whitespace-nowrap">
                <Plus className="h-3.5 w-3.5" />
                Add photos
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="sr-only"
                  onChange={(e) => {
                    void handleAddPhotos(e.target.files);
                    e.target.value = '';
                  }}
                />
              </label>
            </div>

            <div className="space-y-2.5">
              {draft.photos.map((photo, idx) => (
                <div
                  key={photo.id}
                  className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.04] p-2.5"
                >
                  <img
                    src={photo.src}
                    alt={photo.caption}
                    className="h-12 w-12 shrink-0 rounded-lg object-cover bg-black/30"
                  />
                  <div className="min-w-0 flex-1">
                    <input
                      type="text"
                      maxLength={80}
                      value={photo.caption}
                      onChange={(e) => updateCaption(photo.id, e.target.value)}
                      aria-label={`Caption for photo ${idx + 1}`}
                      className="w-full rounded-md border border-transparent bg-transparent px-1 py-0.5 text-xs text-white/90 focus:border-white/25 focus:bg-black/25 focus:outline-none"
                    />
                  </div>
                  <label className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-white/14 bg-white/5 px-2 text-[11px] font-medium text-white/85 transition-colors hover:bg-white/15 whitespace-nowrap">
                    <Upload className="h-3 w-3" />
                    Replace
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(e) => {
                        void handlePhotoUpload(photo.id, e.target.files?.[0]);
                        e.target.value = '';
                      }}
                    />
                  </label>
                  {draft.photos.length > 2 && (
                    <button
                      type="button"
                      onClick={() => removePhoto(photo.id)}
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white/50 transition-colors hover:bg-white/10 hover:text-rose-300"
                      aria-label={`Delete photo ${idx + 1}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Birthday Song Upload & Volume */}
          <div className="space-y-3 border-t border-white/10 pt-5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold tracking-wide text-white/60">
                Birthday Song
              </h3>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/18 bg-white/12 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-white/22 whitespace-nowrap">
                <Music className="h-3.5 w-3.5" />
                {customSongName ? 'Change song' : 'Add song'}
                <input
                  type="file"
                  accept="audio/*,.mp3,.wav,.m4a,.ogg"
                  className="sr-only"
                  onChange={(e) => {
                    void onUploadSong(e.target.files?.[0]);
                    e.target.value = '';
                  }}
                />
              </label>
            </div>

            <div className="space-y-3 rounded-xl border border-white/10 bg-white/[0.04] p-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-xs font-medium text-white/90">
                    {customSongName ?? 'Built-in music box melody'}
                  </p>
                  <p className="text-[11px] text-white/50">
                    {customSongName ? 'Saved locally · Loops softly' : 'Upload MP3, WAV, M4A, or OGG'}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={onToggleSound}
                    className="rounded-lg border border-white/15 bg-white/10 px-2.5 py-1.5 text-[11px] font-medium text-white transition-colors hover:bg-white/20 whitespace-nowrap"
                  >
                    {soundOn ? 'Pause' : 'Play'}
                  </button>
                  {customSongName && (
                    <button
                      type="button"
                      onClick={() => void onRemoveSong()}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-white/55 hover:bg-white/10 hover:text-rose-300"
                      aria-label="Remove custom song"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <label className="flex items-center gap-2.5 text-[11px] text-white/65">
                <Volume2 className="h-3.5 w-3.5 shrink-0" />
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={volume}
                  onChange={(e) => onVolumeChange(Number(e.target.value))}
                  aria-label="Song volume"
                  className="h-1.5 flex-1 cursor-pointer accent-pink-400"
                />
                <span className="w-8 text-right tabular-nums">{Math.round(volume * 100)}%</span>
              </label>
            </div>
          </div>

          {/* Color Theme */}
          <div className="space-y-3 border-t border-white/10 pt-5">
            <h3 className="text-xs font-semibold tracking-wide text-white/60">
              Rain & Glow Palette
            </h3>
            <div className="grid grid-cols-2 gap-2.5">
              {THEME_LIST.map((id) => {
                const palette = THEME_PALETTES[id];
                const active = draft.themeId === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setDraft((prev) => ({ ...prev, themeId: id }))}
                    className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left text-xs font-medium transition-colors ${
                      active
                        ? 'border-white/55 bg-white/12 text-white'
                        : 'border-white/10 bg-white/5 text-white/75 hover:border-white/25 hover:text-white'
                    }`}
                  >
                    <span
                      className="h-3.5 w-3.5 shrink-0 rounded-full"
                      style={{ backgroundColor: palette.matrixPrimary, boxShadow: `0 0 6px ${palette.matrixPrimary}88` }}
                      aria-hidden="true"
                    />
                    <span className="whitespace-nowrap">{palette.label}</span>
                  </button>
                );
              })}
            </div>

            <label className="mt-3 flex cursor-pointer items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5">
              <span className="text-xs font-medium text-white/85">Auto-advance intro scenes</span>
              <input
                type="checkbox"
                checked={draft.autoPlay}
                onChange={(e) => setDraft((prev) => ({ ...prev, autoPlay: e.target.checked }))}
                className="h-4 w-4 accent-pink-400"
              />
            </label>
          </div>

          {/* Card Messages */}
          <div className="space-y-4 border-t border-white/10 pt-5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold tracking-wide text-white/60">
                Card Spreads ({draft.spreads.length})
              </h3>
              {draft.spreads.length < 6 && (
                <button
                  type="button"
                  onClick={addSpread}
                  className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-white/20 whitespace-nowrap"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add spread
                </button>
              )}
            </div>

            {draft.spreads.map((spread, idx) => (
              <div key={spread.id} className="space-y-2.5 rounded-xl border border-white/10 bg-white/[0.04] p-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-white/70">Spread {idx + 1}</span>
                  {draft.spreads.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeSpread(spread.id)}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-md text-white/55 hover:bg-white/10 hover:text-rose-300"
                      aria-label={`Remove spread ${idx + 1}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
                <textarea
                  rows={2}
                  maxLength={160}
                  value={spread.message}
                  onChange={(e) => updateSpread(spread.id, { message: e.target.value })}
                  aria-label={`Message for spread ${idx + 1}`}
                  className="w-full resize-none rounded-lg border border-white/12 bg-black/30 px-3 py-2 text-xs leading-relaxed text-white focus:border-white/35 focus:outline-none"
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={spread.leftPhotoId}
                    onChange={(e) => updateSpread(spread.id, { leftPhotoId: e.target.value })}
                    aria-label={`Left photo for spread ${idx + 1}`}
                    className="rounded-lg border border-white/12 bg-[#161320] px-2.5 py-1.5 text-xs text-white focus:outline-none"
                  >
                    {draft.photos.map((p, pIdx) => (
                      <option key={p.id} value={p.id}>
                        Left: Photo {pIdx + 1}
                      </option>
                    ))}
                  </select>
                  <select
                    value={spread.rightPhotoId}
                    onChange={(e) => updateSpread(spread.id, { rightPhotoId: e.target.value })}
                    aria-label={`Right photo for spread ${idx + 1}`}
                    className="rounded-lg border border-white/12 bg-[#161320] px-2.5 py-1.5 text-xs text-white focus:outline-none"
                  >
                    {draft.photos.map((p, pIdx) => (
                      <option key={p.id} value={p.id}>
                        Right: Photo {pIdx + 1}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer actions */}
        <div className="flex items-center justify-between gap-2 border-t border-white/10 bg-[#0b0a11] px-6 py-4">
          <button
            type="button"
            onClick={() => {
              setDraft(DEFAULT_BIRTHDAY_CONFIG);
              setUploadNotice('Reset to default template. Click Save to apply.');
            }}
            className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium text-white/65 transition-colors hover:bg-white/8 hover:text-white whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleSubmit(false)}
              className="rounded-xl border border-white/18 bg-white/8 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-white/15 whitespace-nowrap"
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => handleSubmit(true)}
              className="rounded-xl px-4 py-2 text-xs font-semibold text-[#0b0810] transition-opacity hover:opacity-90 whitespace-nowrap"
              style={{ backgroundColor: THEME_PALETTES[draft.themeId].matrixSecondary }}
            >
              Save & Replay
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
