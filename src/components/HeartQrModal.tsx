import { useEffect, useMemo, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { Check, Copy, Download, X } from 'lucide-react';
import type { BirthdayConfig, ThemePalette } from '../types/birthday';
import { encodeConfigToShareUrl } from '../utils/birthdayLogic';

interface HeartQrModalProps {
  open: boolean;
  config: BirthdayConfig;
  theme: ThemePalette;
  onClose: () => void;
}

export function HeartQrModal({ open, config, theme, onClose }: HeartQrModalProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [downloadFailed, setDownloadFailed] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const shareUrl = useMemo(() => {
    const base = typeof window !== 'undefined' ? window.location.href : 'https://example.com/';
    return encodeConfigToShareUrl(base, config);
  }, [config]);

  useEffect(() => {
    if (!open) return;
    setCopied(false);
    setDownloadFailed(false);

    let active = true;
    QRCode.toDataURL(shareUrl, {
      errorCorrectionLevel: 'M',
      margin: 1,
      width: 220,
      color: {
        dark: '#fff4f7',
        light: '#00000000',
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl('');
      });

    return () => {
      active = false;
    };
  }, [open, shareUrl]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = async () => {
    try {
      const canvas = canvasRef.current ?? document.createElement('canvas');
      canvas.width = 720;
      canvas.height = 760;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Dark romantic card background matching video 00:01–00:02
      ctx.fillStyle = '#07060b';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Soft crimson glow behind heart
      const glow = ctx.createRadialGradient(360, 380, 40, 360, 380, 300);
      glow.addColorStop(0, `${theme.matrixPrimary}55`);
      glow.addColorStop(1, 'rgba(7, 6, 11, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Heart silhouette
      ctx.save();
      ctx.translate(360, 380);
      ctx.fillStyle = '#d62839';
      ctx.beginPath();
      for (let t = 0; t <= Math.PI * 2; t += 0.02) {
        const px = 16 * Math.pow(Math.sin(t), 3) * 16;
        const py = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 16;
        if (t === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Render scannable crisp dark-on-light QR centered inside heart
      const qrCanvas = document.createElement('canvas');
      await QRCode.toCanvas(qrCanvas, shareUrl, {
        errorCorrectionLevel: 'M',
        margin: 1,
        width: 224,
        color: {
          dark: '#2a0b12',
          light: '#fff7f8',
        },
      });
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(240, 274, 240, 240, 20);
      ctx.fillStyle = '#fff7f8';
      ctx.fill();
      ctx.drawImage(qrCanvas, 248, 282);
      ctx.restore();

      // Caption text
      ctx.fillStyle = '#fff2f5';
      ctx.textAlign = 'center';
      ctx.font = '600 28px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(`Scan for ${config.recipientName}'s Birthday`, 360, 682);
      ctx.fillStyle = 'rgba(255,242,245,0.6)';
      ctx.font = '500 18px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(config.senderName, 360, 718);

      const link = document.createElement('a');
      link.download = `birthday-qr-${config.recipientName.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'gift'}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch {
      setDownloadFailed(true);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/78 p-4 backdrop-blur-md animate-soft-pop"
      role="dialog"
      aria-modal="true"
      aria-label="Share heart QR code"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-sm rounded-3xl border border-white/14 bg-[#0b0910] p-6 text-center text-white shadow-[0_32px_90px_rgba(0,0,0,0.85)]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full text-white/65 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
          aria-label="Close QR share dialog"
        >
          <X className="h-4 w-4" />
        </button>

        <h2 className="text-base font-semibold tracking-tight text-white">
          Heart QR Code
        </h2>
        <p className="mt-1 text-xs text-white/65">
          Scan to open {config.recipientName}&apos;s birthday surprise
        </p>

        {/* Heart QR Artwork matching video 00:01–00:02 */}
        <div className="relative mx-auto my-5 flex h-64 w-64 items-center justify-center">
          <svg
            viewBox="0 0 260 240"
            className="absolute inset-0 h-full w-full"
            style={{ filter: `drop-shadow(0 0 10px ${theme.matrixPrimary}44)` }}
            aria-hidden="true"
          >
            {/* Ribbon bow at top-left edge like video */}
            <g transform="translate(52, 34) rotate(-28)">
              <path d="M0 0 C-18 -18 -26 6 -4 10 Z" fill="#e63946" />
              <path d="M0 0 C18 -18 26 6 4 10 Z" fill="#ff5a68" />
              <path d="M-2 8 L-10 26 M2 8 L10 26" stroke="#c92434" strokeWidth="4" strokeLinecap="round" />
              <circle cx="0" cy="4" r="5" fill="#ff8fa3" />
            </g>

            {/* Glowing red heart silhouette */}
            <path
              d="M130 222 C130 222 18 156 18 82 C18 42 50 18 84 18 C108 18 122 32 130 48 C138 32 152 18 176 18 C210 18 242 42 242 82 C242 156 130 222 130 222 Z"
              fill="#b81d38"
              stroke={theme.matrixSecondary}
              strokeWidth="2.5"
            />
          </svg>

          {/* Crisp scannable QR core */}
          <div className="relative z-10 mt-3 rounded-xl bg-black/35 p-2 backdrop-blur-[2px] border border-white/25">
            {qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt={`QR code for ${config.recipientName}'s birthday link`}
                className="h-28 w-28"
              />
            ) : (
              <div className="flex h-28 w-28 items-center justify-center text-xs text-white/60">
                Generating...
              </div>
            )}
          </div>
        </div>

        <canvas ref={canvasRef} className="hidden" aria-hidden="true" />

        {downloadFailed && (
          <p className="mb-3 text-xs text-rose-300">Could not generate the PNG file. Please try again.</p>
        )}

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => void handleCopy()}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-white/16 bg-white/8 px-3 py-2.5 text-xs font-medium text-white transition-colors hover:bg-white/16 whitespace-nowrap"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copied ? 'Link copied' : 'Copy link'}</span>
          </button>

          <button
            type="button"
            onClick={() => void handleDownload()}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-[#0b0810] transition-opacity hover:opacity-90 whitespace-nowrap"
            style={{ backgroundColor: theme.matrixSecondary }}
          >
            <Download className="h-3.5 w-3.5" />
            <span>Save QR card</span>
          </button>
        </div>
      </div>
    </div>
  );
}
