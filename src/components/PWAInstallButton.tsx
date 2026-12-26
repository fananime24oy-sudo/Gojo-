import { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  accentColor: string;
}

export function PWAInstallButton({ accentColor }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, promptInstall } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled || (!isInstallable && !isIOS)) {
    return null;
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          if (isInstallable) {
            void promptInstall();
          } else {
            setShowIOSGuide(true);
          }
        }}
        aria-label="Install Birthday Surprise app"
        className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-medium text-white/90 transition-colors hover:bg-white/12 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 whitespace-nowrap shrink-0"
      >
        <Download className="h-4 w-4" style={{ color: accentColor }} />
        <span className="hidden lg:inline">Install</span>
      </button>

      {showIOSGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Install on iPhone or iPad"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => setShowIOSGuide(false)}
        >
          <div
            className="w-full max-w-xs rounded-2xl border border-white/15 bg-[#120e1b] p-5 text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <h2 className="text-sm font-semibold">Install on iPhone / iPad</h2>
              <button
                type="button"
                aria-label="Close install instructions"
                onClick={() => setShowIOSGuide(false)}
                className="rounded-full p-1 text-white/70 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <ol className="mt-3 space-y-2.5 text-xs leading-relaxed text-white/80">
              <li className="flex items-center gap-2">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/10 font-semibold">1</span>
                <span>
                  Tap <Share className="inline h-3.5 w-3.5 align-text-bottom" /> Share in Safari.
                </span>
              </li>
              <li className="flex items-center gap-2">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/10 font-semibold">2</span>
                <span>Choose &ldquo;Add to Home Screen&rdquo;.</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/10 font-semibold">3</span>
                <span>Tap &ldquo;Add&rdquo; to launch offline anytime.</span>
              </li>
            </ol>
          </div>
        </div>
      )}
    </>
  );
}
