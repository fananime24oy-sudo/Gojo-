import { useEffect, useMemo, useRef } from 'react';
import type { ThemePalette } from '../types/birthday';

interface StarfieldCanvasProps {
  showFloatingHearts?: boolean;
  theme: ThemePalette;
}

interface Star {
  x: number;
  y: number;
  radius: number;
  phase: number;
  speed: number;
  driftX: number;
}

export function StarfieldCanvas({ showFloatingHearts = false, theme }: StarfieldCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const hearts = useMemo(() => {
    const colors = [theme.matrixPrimary, '#ff6f91', '#ffc75f', theme.matrixSecondary, '#ff9f80'];
    return Array.from({ length: 14 }, (_, idx) => ({
      id: idx,
      left: `${6 + ((idx * 29) % 88)}%`,
      size: 12 + (idx % 4) * 5,
      duration: `${6.2 + (idx % 5) * 1.4}s`,
      delay: `${(idx * 0.65) % 6.5}s`,
      drift: `${(idx % 2 === 0 ? 1 : -1) * (12 + (idx % 3) * 14)}px`,
      color: colors[idx % colors.length],
    }));
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let stars: Star[] = [];

    const buildStars = () => {
      const count = Math.min(180, Math.max(90, Math.floor((width * height) / 7600)));
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: 0.7 + Math.random() * 1.75,
        phase: Math.random() * Math.PI * 2,
        speed: 0.6 + Math.random() * 1.8,
        driftX: (Math.random() - 0.5) * 0.08,
      }));
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildStars();
    };

    resize();
    window.addEventListener('resize', resize);

    let rafId = 0;
    const targetParallax = { x: 0, y: 0 };
    const currentParallax = { x: 0, y: 0 };

    const onPointerMove = (e: PointerEvent) => {
      targetParallax.x = ((e.clientX / Math.max(1, width)) - 0.5) * 18;
      targetParallax.y = ((e.clientY / Math.max(1, height)) - 0.5) * 14;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const draw = (time: number) => {
      const sec = time / 1000;
      currentParallax.x += (targetParallax.x - currentParallax.x) * 0.04;
      currentParallax.y += (targetParallax.y - currentParallax.y) * 0.04;

      const bg = ctx.createRadialGradient(width / 2, height * 0.48, 40, width / 2, height / 2, Math.max(width, height) * 0.72);
      bg.addColorStop(0, '#120f1c');
      bg.addColorStop(0.55, '#07070c');
      bg.addColorStop(1, '#040407');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      for (const s of stars) {
        if (!prefersReduced) {
          s.x += s.driftX;
          if (s.x < 0) s.x = width;
          if (s.x > width) s.x = 0;
        }
        const depth = s.radius / 2.2;
        const px = s.x + currentParallax.x * depth;
        const py = s.y + currentParallax.y * depth;
        const twinkle = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(sec * s.speed + s.phase));
        ctx.globalAlpha = twinkle;
        ctx.fillStyle = s.radius > 1.8 ? '#fff4f9' : '#f2f0ff';
        ctx.beginPath();
        ctx.arc(px, py, s.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    rafId = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
      <canvas ref={canvasRef} className="block h-full w-full" />
      {/* Subtle shooting stars gliding smoothly across the night sky */}
      <div
        className="absolute right-[14%] top-[16%] h-[1.5px] w-24 rounded-full bg-gradient-to-l from-white/85 via-white/30 to-transparent animate-shooting-star"
        style={{ '--star-dur': '11s', animationDelay: '1.2s' } as React.CSSProperties}
      />
      <div
        className="absolute right-[42%] top-[10%] h-[1.5px] w-20 rounded-full bg-gradient-to-l from-white/75 via-white/25 to-transparent animate-shooting-star"
        style={{ '--star-dur': '14s', animationDelay: '6.5s' } as React.CSSProperties}
      />
      {showFloatingHearts && (
        <div className="absolute inset-0 overflow-hidden">
          {hearts.map((h) => (
            <svg
              key={h.id}
              viewBox="0 0 24 24"
              fill={h.color}
              className="absolute -bottom-8 animate-float-heart opacity-0"
              style={
                {
                  left: h.left,
                  width: `${h.size}px`,
                  height: `${h.size}px`,
                  '--heart-dur': h.duration,
                  '--drift-x': h.drift,
                  animationDelay: h.delay,
                  filter: `drop-shadow(0 0 3px ${h.color}99)`,
                } as React.CSSProperties
              }
            >
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
          ))}
        </div>
      )}
    </div>
  );
}
