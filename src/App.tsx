import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ImagePlus, Music, QrCode, RotateCcw, SlidersHorizontal, Volume2, VolumeX } from 'lucide-react';
import type { BirthdayConfig, MemoryPhoto, SequenceAct } from './types/birthday';
import {
  DEFAULT_BIRTHDAY_CONFIG,
  STORAGE_KEY,
  THEME_PALETTES,
  VALID_ACTS,
  buildSequenceTimeline,
  decodeConfigFromSearch,
  getActLabel,
  sanitizeBirthdayConfig,
} from './utils/birthdayLogic';
import { soundBox } from './utils/soundBox';
import { clearCustomSong, loadCustomSong, saveCustomSong } from './utils/songStore';
import { MatrixParticleCanvas } from './components/MatrixParticleCanvas';
import { StarfieldCanvas } from './components/StarfieldCanvas';
import { BirthdayCatScene } from './components/BirthdayCatScene';
import { FlipGreetingCard } from './components/FlipGreetingCard';
import { HeartPhotoCollage } from './components/HeartPhotoCollage';
import { CustomizeDrawer, compressImageToDataUrl } from './components/CustomizeDrawer';
import { HeartQrModal } from './components/HeartQrModal';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineIndicator } from './components/OfflineIndicator';

function loadInitialState(): { config: BirthdayConfig; initialAct: SequenceAct } {
  let stored: BirthdayConfig = DEFAULT_BIRTHDAY_CONFIG;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      stored = sanitizeBirthdayConfig(JSON.parse(raw));
    }
  } catch {
    stored = DEFAULT_BIRTHDAY_CONFIG;
  }

  const decoded = decodeConfigFromSearch(window.location.search, stored);
  return {
    config: decoded.config,
    initialAct: decoded.initialAct,
  };
}

export default function App() {
  const initial = useMemo(() => loadInitialState(), []);
  const [config, setConfig] = useState<BirthdayConfig>(initial.config);
  const [activeAct, setActiveAct] = useState<SequenceAct>(initial.initialAct);
  const [matrixStartAct, setMatrixStartAct] = useState<'rain' | 'wish'>(
    initial.initialAct === 'wish' ? 'wish' : 'rain',
  );
  const [runSeed, setRunSeed] = useState(0);
  const [particleLabel, setParticleLabel] = useState('3');
  const [soundOn, setSoundOn] = useState(false);
  const [volume, setVolume] = useState(0.75);
  const [customSongName, setCustomSongName] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string>('');
  const quickUploadRef = useRef<HTMLInputElement | null>(null);
  const quickSongRef = useRef<HTMLInputElement | null>(null);

  const theme = THEME_PALETTES[config.themeId] ?? THEME_PALETTES.rose;
  const timeline = useMemo(() => buildSequenceTimeline(config), [config]);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg((prev) => (prev === msg ? '' : prev)), 3000);
  }, []);

  // Load saved custom song from IndexedDB on mount
  useEffect(() => {
    let active = true;
    void loadCustomSong().then((stored) => {
      if (active && stored?.blob) {
        soundBox.setCustomTrack(stored.blob, stored.name);
        setCustomSongName(stored.name);
      }
    });
    return () => {
      active = false;
      soundBox.stop();
    };
  }, []);

  // Keep body data-state handy for screen readers / automation
  useEffect(() => {
    document.body.dataset.act = activeAct;
  }, [activeAct]);

  const toggleSound = useCallback(() => {
    setSoundOn((prev) => {
      const next = !prev;
      if (next) {
        soundBox.start();
      } else {
        soundBox.stop();
      }
      return next;
    });
  }, []);

  const handleVolumeChange = useCallback((nextVol: number) => {
    setVolume(nextVol);
    soundBox.setVolume(nextVol);
  }, []);

  const handleUploadSong = useCallback(async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('audio/') && !/\.(mp3|wav|m4a|ogg|aac|flac)$/i.test(file.name)) {
      showToast('Please select a valid audio file (MP3, WAV, M4A, or OGG).');
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      showToast('Audio file is too large (max 15 MB).');
      return;
    }
    const saved = await saveCustomSong(file);
    soundBox.setCustomTrack(saved.blob, saved.name);
    setCustomSongName(saved.name);
    soundBox.start();
    setSoundOn(true);
    showToast(`Playing "${saved.name}"`);
  }, [showToast]);

  const handleRemoveSong = useCallback(async () => {
    await clearCustomSong();
    soundBox.clearCustomTrack();
    setCustomSongName(null);
    showToast('Switched back to birthday melody');
  }, [showToast]);

  const jumpToAct = useCallback((act: SequenceAct) => {
    if (act === 'rain' || act === 'wish') {
      setMatrixStartAct(act);
      setRunSeed((n) => n + 1);
    }
    setActiveAct(act);
  }, []);

  const handleReplay = useCallback(() => {
    setMatrixStartAct('rain');
    setRunSeed((n) => n + 1);
    setActiveAct('rain');
  }, []);

  const handleSaveConfig = useCallback((next: BirthdayConfig, shouldReplay: boolean) => {
    setConfig(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota errors gracefully; state stays active in session
    }
    if (shouldReplay) {
      setMatrixStartAct('rain');
      setRunSeed((n) => n + 1);
      setActiveAct('rain');
    }
  }, []);

  const handleQuickAddPhotos = useCallback(async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList).filter((f) => f.type.startsWith('image/'));
    if (files.length === 0) {
      showToast('Please select valid image files.');
      return;
    }

    try {
      const added: MemoryPhoto[] = [];
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const dataUrl = await compressImageToDataUrl(file);
        added.push({
          id: `photo-${Date.now()}-${i}`,
          caption: file.name.replace(/\.[^.]+$/, '').slice(0, 48) || `Memory ${i + 1}`,
          src: dataUrl,
        });
      }

      setConfig((prev) => {
        const nextPhotos = [...prev.photos, ...added].slice(0, 12);
        const firstNew = added[0];
        const secondNew = added[1] ?? added[0];
        const updatedSpreads = prev.spreads.length < 6
          ? [
              ...prev.spreads,
              {
                id: `spread-${Date.now()}`,
                message: `More fun memories with my best friend ${prev.recipientName}`,
                leftPhotoId: firstNew.id,
                rightPhotoId: secondNew.id,
              },
            ]
          : prev.spreads;

        const nextConfig = sanitizeBirthdayConfig({
          ...prev,
          photos: nextPhotos,
          spreads: updatedSpreads,
        });
        try {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextConfig));
        } catch {
          // Session state remains active even if storage quota is reached
        }
        return nextConfig;
      });

      showToast(`Added ${added.length} photo${added.length > 1 ? 's' : ''} to card & collage`);
    } catch {
      showToast('Could not load selected photo.');
    }
  }, [showToast]);

  const isMatrixStage = activeAct === 'rain' || activeAct === 'wish';

  return (
    <main className="relative h-full w-full overflow-hidden bg-[#060509] text-white select-none">
      {/* Hidden quick pickers for photos & custom song */}
      <input
        ref={quickUploadRef}
        type="file"
        accept="image/*"
        multiple
        className="sr-only"
        aria-hidden="true"
        onChange={(e) => {
          void handleQuickAddPhotos(e.target.files);
          e.target.value = '';
        }}
      />
      <input
        ref={quickSongRef}
        type="file"
        accept="audio/*,.mp3,.wav,.m4a,.ogg"
        className="sr-only"
        aria-hidden="true"
        onChange={(e) => {
          void handleUploadSong(e.target.files?.[0]);
          e.target.value = '';
        }}
      />

      {/* Background Stage Layers */}
      {isMatrixStage ? (
        <MatrixParticleCanvas
          key={`matrix-${runSeed}-${matrixStartAct}-${config.themeId}-${config.recipientName}`}
          timeline={timeline}
          startAct={matrixStartAct}
          theme={theme}
          autoPlay={config.autoPlay}
          onActChange={(nextAct) => setActiveAct(nextAct)}
          onStepLabelChange={setParticleLabel}
          onComplete={() => setActiveAct('cat')}
        />
      ) : (
        <StarfieldCanvas
          theme={theme}
          showFloatingHearts={activeAct === 'card' || activeAct === 'heart'}
        />
      )}

      {/* Subtle sr-only announcement for current particle frame */}
      {isMatrixStage && (
        <div className="sr-only" aria-live="polite">
          {particleLabel === '♥' ? 'Heart reveal' : particleLabel}
        </div>
      )}

      {/* Brief confirmation toast when photos or song are uploaded */}
      {toastMsg && (
        <div
          role="status"
          className="fixed left-1/2 top-16 sm:top-5 z-50 -translate-x-1/2 rounded-full border border-white/15 bg-[#0e0c16]/92 px-4 py-2 text-xs font-medium text-white backdrop-blur-md shadow-lg animate-soft-pop whitespace-nowrap"
        >
          {toastMsg}
        </div>
      )}

      {/* Minimal Floating Action Rail (top-right, unobtrusive like video tablet) */}
      <nav
        aria-label="Greeting controls"
        className="fixed right-3 top-3 sm:right-5 sm:top-5 z-40 flex items-center gap-1 rounded-full border border-white/12 bg-[#0b0912]/72 p-1.5 backdrop-blur-md shadow-[0_8px_24px_rgba(0,0,0,0.4)]"
      >
        <button
          type="button"
          onClick={() => quickUploadRef.current?.click()}
          aria-label="Add photos to card and heart collage"
          className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-medium text-white/90 transition-colors hover:bg-white/12 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 whitespace-nowrap shrink-0"
        >
          <ImagePlus className="h-4 w-4" style={{ color: theme.matrixSecondary }} />
          <span className="hidden md:inline">Add Photos</span>
        </button>

        <button
          type="button"
          onClick={() => quickSongRef.current?.click()}
          aria-label="Add custom birthday song"
          className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-medium text-white/90 transition-colors hover:bg-white/12 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 whitespace-nowrap shrink-0"
        >
          <Music className="h-4 w-4" style={{ color: customSongName ? theme.matrixSecondary : undefined }} />
          <span className="hidden md:inline">{customSongName ? 'Change Song' : 'Add Song'}</span>
        </button>

        <button
          type="button"
          onClick={toggleSound}
          aria-pressed={soundOn}
          aria-label={soundOn ? 'Mute birthday song' : 'Play birthday song'}
          className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-medium text-white/85 transition-colors hover:bg-white/12 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 whitespace-nowrap shrink-0"
        >
          {soundOn ? <Volume2 className="h-4 w-4" style={{ color: theme.matrixSecondary }} /> : <VolumeX className="h-4 w-4" />}
          <span className="hidden sm:inline">{soundOn ? 'Playing' : 'Sound'}</span>
        </button>

        <button
          type="button"
          onClick={() => setQrOpen(true)}
          aria-label="Open heart QR code"
          className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-medium text-white/85 transition-colors hover:bg-white/12 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 whitespace-nowrap shrink-0"
        >
          <QrCode className="h-4 w-4" />
          <span className="hidden sm:inline">QR Code</span>
        </button>

        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          aria-label="Customize greeting"
          className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-medium text-white/85 transition-colors hover:bg-white/12 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 whitespace-nowrap shrink-0"
        >
          <SlidersHorizontal className="h-4 w-4" />
          <span className="hidden sm:inline">Customize</span>
        </button>

        <PWAInstallButton accentColor={theme.matrixSecondary} />

        <button
          type="button"
          onClick={handleReplay}
          aria-label="Replay surprise from beginning"
          className="inline-flex h-9 w-9 items-center justify-center rounded-full text-white/80 transition-colors hover:bg-white/12 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 shrink-0"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
      </nav>

      {/* Active Center Scene */}
      <div className="relative z-10 h-full w-full">
        {isMatrixStage && !config.autoPlay && (
          <div className="fixed bottom-20 left-1/2 z-30 -translate-x-1/2">
            <button
              type="button"
              onClick={() => jumpToAct('cat')}
              className="rounded-full border border-white/20 bg-black/55 px-5 py-2 text-xs font-medium text-white backdrop-blur-md hover:bg-white/15 whitespace-nowrap"
            >
              Skip to Birthday Melody
            </button>
          </div>
        )}

        {activeAct === 'cat' && (
          <BirthdayCatScene
            recipientName={config.recipientName}
            theme={theme}
            autoPlay={config.autoPlay}
            onContinue={() => setActiveAct('card')}
          />
        )}

        {activeAct === 'card' && (
          <FlipGreetingCard
            config={config}
            theme={theme}
            onComplete={() => setActiveAct('heart')}
          />
        )}

        {activeAct === 'heart' && (
          <HeartPhotoCollage
            config={config}
            theme={theme}
            onReplay={handleReplay}
          />
        )}
      </div>

      {/* Subtle Bottom Act Switcher so users can jump between all 5 video scenes */}
      <div
        role="tablist"
        aria-label="Birthday story chapters"
        className="fixed bottom-4 left-1/2 z-40 flex -translate-x-1/2 items-center gap-1 rounded-full border border-white/10 bg-[#0b0912]/70 px-1.5 py-1.5 backdrop-blur-md"
      >
        {VALID_ACTS.map((act) => {
          const isCurrent = activeAct === act;
          return (
            <button
              key={act}
              role="tab"
              type="button"
              aria-selected={isCurrent}
              onClick={() => jumpToAct(act)}
              className={`rounded-full px-3 py-1.5 text-[11px] font-medium transition-all duration-200 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 ${
                isCurrent
                  ? 'bg-white/18 text-white shadow-sm'
                  : 'text-white/55 hover:text-white/90 hover:bg-white/8'
              }`}
              style={isCurrent ? { boxShadow: `inset 0 0 0 1px ${theme.matrixSecondary}66` } : undefined}
            >
              {getActLabel(act)}
            </button>
          );
        })}
      </div>

      {/* Slide-over Customize Studio */}
      <CustomizeDrawer
        open={drawerOpen}
        config={config}
        customSongName={customSongName}
        soundOn={soundOn}
        volume={volume}
        onUploadSong={handleUploadSong}
        onRemoveSong={handleRemoveSong}
        onToggleSound={toggleSound}
        onVolumeChange={handleVolumeChange}
        onClose={() => setDrawerOpen(false)}
        onSave={handleSaveConfig}
      />

      {/* Heart QR Share Modal (matching video 00:00–00:02) */}
      <HeartQrModal
        open={qrOpen}
        config={config}
        theme={theme}
        onClose={() => setQrOpen(false)}
      />

      <OfflineIndicator />
    </main>
  );
}
