import { useEffect, useRef } from 'react';
import type { SequenceAct, ThemePalette, TimelineStep } from '../types/birthday';

interface MatrixParticleCanvasProps {
  timeline: TimelineStep[];
  startAct: 'rain' | 'wish';
  theme: ThemePalette;
  autoPlay: boolean;
  onActChange: (act: SequenceAct) => void;
  onComplete: () => void;
  onStepLabelChange?: (label: string) => void;
}

interface Particle {
  x: number;
  y: number;
  tx: number;
  ty: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  active: boolean;
  hueShift: number;
}

const MATRIX_GLYPHS = 'HAPPYBIRTHDAY♥✦0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const PARTICLE_COUNT = 1150;

function sampleTextTargets(
  text: string,
  kind: TimelineStep['kind'],
  width: number,
  height: number,
): Array<{ x: number; y: number }> {
  const off = document.createElement('canvas');
  off.width = width;
  off.height = height;
  const ctx = off.getContext('2d');
  if (!ctx) return [];

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (kind === 'heart') {
    const scale = Math.min(width, height) * 0.0142;
    const cx = width / 2;
    const cy = height / 2 - height * 0.02;
    ctx.beginPath();
    for (let t = 0; t <= Math.PI * 2; t += 0.03) {
      const px = cx + 16 * Math.pow(Math.sin(t), 3) * scale;
      const py = cy - (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * scale;
      if (t === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  } else {
    const baseSize = kind === 'number'
      ? Math.min(width * 0.36, height * 0.48, 290)
      : Math.min(width * 0.19, height * 0.28, 172);
    const maxLen = Math.max(1, text.length);
    const adjustedSize = kind === 'text' && maxLen > 7
      ? Math.max(54, baseSize * (7 / maxLen) * 1.05)
      : baseSize;

    ctx.font = `700 ${Math.round(adjustedSize)}px "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.fillText(text, width / 2, height / 2);
  }

  const image = ctx.getImageData(0, 0, width, height).data;
  const gap = Math.max(4, Math.round(Math.min(width, height) / 118));
  const points: Array<{ x: number; y: number }> = [];

  for (let y = 0; y < height; y += gap) {
    for (let x = 0; x < width; x += gap) {
      const idx = (y * width + x) * 4 + 3;
      if (image[idx] > 140) {
        points.push({ x, y });
      }
    }
  }

  // Shuffle deterministically so transitions scatter organically
  for (let i = points.length - 1; i > 0; i--) {
    const j = Math.floor(((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1 * (i + 1));
    [points[i], points[j]] = [points[j], points[i]];
  }

  return points;
}

export function MatrixParticleCanvas({
  timeline,
  startAct,
  theme,
  autoPlay,
  onActChange,
  onComplete,
  onStepLabelChange,
}: MatrixParticleCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const onCompleteRef = useRef(onComplete);
  const onActChangeRef = useRef(onActChange);
  const onStepLabelRef = useRef(onStepLabelChange);

  useEffect(() => {
    onCompleteRef.current = onComplete;
    onActChangeRef.current = onActChange;
    onStepLabelRef.current = onStepLabelChange;
  }, [onComplete, onActChange, onStepLabelChange]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const fontSize = Math.max(12, Math.min(15, Math.round(width / 96)));
    const colSpacing = fontSize * 0.62;
    let colCount = Math.max(48, Math.floor(width / colSpacing));
    let dropsA: number[] = [];
    let dropsB: number[] = [];
    let speedsA: number[] = [];
    let speedsB: number[] = [];

    const initRain = () => {
      colCount = Math.max(48, Math.floor(width / colSpacing));
      const rows = Math.max(24, Math.ceil(height / fontSize));
      // Two staggered falling streams per column so the canvas stays lush and never feels empty
      dropsA = Array.from({ length: colCount }, (_, idx) => ((idx * 13) % (rows + 14)) - 4);
      dropsB = Array.from({ length: colCount }, (_, idx) => ((idx * 13 + Math.floor(rows * 0.52)) % (rows + 14)) - 4);
      speedsA = Array.from({ length: colCount }, (_, idx) => 0.28 + ((idx * 29) % 8) * 0.036);
      speedsB = Array.from({ length: colCount }, (_, idx) => 0.24 + ((idx * 41) % 7) * 0.034);
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = '#060509';
      ctx.fillRect(0, 0, width, height);
      initRain();
    };

    resize();

    // Initialize particles
    const particles: Particle[] = Array.from({ length: PARTICLE_COUNT }, () => ({
      x: width / 2 + (Math.random() - 0.5) * width * 0.65,
      y: height / 2 + (Math.random() - 0.5) * height * 0.65,
      tx: width / 2,
      ty: height / 2,
      vx: 0,
      vy: 0,
      size: 1.7 + Math.random() * 1.2,
      alpha: 0,
      active: false,
      hueShift: Math.random(),
    }));

    const startIndex = startAct === 'wish'
      ? Math.max(0, timeline.findIndex((s) => s.act === 'wish'))
      : 0;
    let currentStepIdx = startIndex;
    let stepStartedAt = performance.now();
    let fadeOutStart: number | null = null;
    let doneFired = false;

    const applyStepTargets = (step: TimelineStep, scatter = false) => {
      onActChangeRef.current(step.act);
      onStepLabelRef.current?.(step.label);
      const targets = sampleTextTargets(step.label, step.kind, width, height);
      const count = targets.length;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (scatter) {
          p.vx += (Math.random() - 0.5) * 6.5;
          p.vy += (Math.random() - 0.5) * 6.5;
        }
        if (count > 0 && i < count) {
          p.tx = targets[i].x;
          p.ty = targets[i].y;
          p.active = true;
        } else if (count > 0 && i < Math.min(PARTICLE_COUNT, count * 1.25)) {
          const reuse = targets[i % count];
          p.tx = reuse.x + (Math.random() - 0.5) * 3.0;
          p.ty = reuse.y + (Math.random() - 0.5) * 3.0;
          p.active = true;
        } else {
          // Subtle soft drifting sparks
          p.tx = width / 2 + (Math.random() - 0.5) * width * 0.72;
          p.ty = height / 2 + (Math.random() - 0.5) * height * 0.72;
          p.active = false;
        }
      }
    };

    const firstStep = timeline[currentStepIdx];
    if (firstStep) {
      applyStepTargets(firstStep, false);
    }

    const onResize = () => {
      resize();
      const step = timeline[currentStepIdx];
      if (step) applyStepTargets(step, false);
    };
    window.addEventListener('resize', onResize);

    // Pre-fill lush, velvety pink matrix code wall across 100% of screen on frame 1
    ctx.fillStyle = '#060509';
    ctx.fillRect(0, 0, width, height);
    ctx.font = `700 ${fontSize}px "JetBrains Mono", ui-monospace, monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    const prefillStream = (drops: number[], baseAlpha: number) => {
      for (let i = 0; i < colCount; i++) {
        const x = i * colSpacing + colSpacing * 0.5;
        const headRow = Math.floor(drops[i]);
        for (let t = 0; t < 20; t++) {
          const y = (headRow - t) * fontSize;
          if (y < -fontSize || y > height) continue;
          const g = MATRIX_GLYPHS[(Math.abs(headRow - t) * 5 + i * 11) % MATRIX_GLYPHS.length];
          ctx.globalAlpha = Math.max(0.06, (1 - t / 20) * baseAlpha);
          ctx.fillStyle = t === 0 ? theme.matrixTip : t < 4 ? theme.matrixSecondary : theme.matrixPrimary;
          ctx.fillText(g, x, y);
        }
      }
    };
    prefillStream(dropsA, 0.62);
    prefillStream(dropsB, 0.48);
    ctx.globalAlpha = 1;

    const drawStream = (
      drops: number[],
      speeds: number[],
      fadeFactor: number,
      intensity: number,
    ) => {
      const rows = Math.max(24, Math.ceil(height / fontSize));
      for (let i = 0; i < colCount; i++) {
        const x = i * colSpacing + colSpacing * 0.5;
        const y = drops[i] * fontSize;
        const headIdx = Math.floor(Math.abs(drops[i]) * 7 + i * 13);

        if (y > -fontSize && y < height + fontSize) {
          ctx.globalAlpha = fadeFactor * 0.72 * intensity;
          ctx.fillStyle = theme.matrixTip;
          ctx.fillText(MATRIX_GLYPHS[headIdx % MATRIX_GLYPHS.length], x, y);
        }

        // Rich multi-glyph soft pink ribbon tail
        for (let k = 1; k <= 6; k++) {
          const ty = y - fontSize * k;
          if (ty > -fontSize && ty < height + fontSize) {
            const tg = MATRIX_GLYPHS[(headIdx + k * 5) % MATRIX_GLYPHS.length];
            ctx.globalAlpha = fadeFactor * Math.max(0.14, 0.68 - k * 0.085) * intensity;
            ctx.fillStyle = k <= 2 ? theme.matrixSecondary : theme.matrixPrimary;
            ctx.fillText(tg, x, ty);
          }
        }

        if (!prefersReduced) {
          drops[i] += speeds[i];
        }
        if (drops[i] > rows + 8 && Math.random() > 0.92) {
          drops[i] = -Math.random() * 6;
        }
      }
    };

    let rafId = 0;
    let lastTime = performance.now();
    const pointer = { x: -9999, y: -9999, active: false };

    const handlePointerMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };
    const handlePointerLeave = () => {
      pointer.active = false;
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerleave', handlePointerLeave);

    const bokehOrbs = Array.from({ length: 6 }, (_, i) => ({
      x: ((i + 0.5) / 6) * width,
      y: height * (0.22 + (i % 3) * 0.27),
      radius: Math.min(width, height) * (0.16 + (i % 2) * 0.08),
      phase: i * 1.3,
      speed: 0.28 + (i % 3) * 0.08,
    }));

    const render = (now: number) => {
      const dt = Math.min(2.2, Math.max(0.4, (now - lastTime) / 16.667));
      lastTime = now;
      const sec = now / 1000;
      const elapsed = now - stepStartedAt;
      const step = timeline[currentStepIdx];

      if (autoPlay && step && fadeOutStart === null && elapsed >= step.durationMs) {
        if (currentStepIdx < timeline.length - 1) {
          currentStepIdx += 1;
          stepStartedAt = now;
          applyStepTargets(timeline[currentStepIdx], true);
        } else {
          fadeOutStart = now;
          for (const p of particles) {
            const dx = p.x - width / 2;
            const dy = p.y - height / 2;
            const dist = Math.hypot(dx, dy) || 1;
            p.vx += (dx / dist) * (2.6 + Math.random() * 4.2);
            p.vy += (dy / dist) * (2.6 + Math.random() * 4.2);
          }
        }
      }

      // Gentle dark veil preserves dense, smooth trails with zero harsh flicker
      ctx.fillStyle = fadeOutStart !== null ? 'rgba(6, 5, 9, 0.18)' : 'rgba(6, 5, 9, 0.072)';
      ctx.fillRect(0, 0, width, height);

      const fadeFactor = fadeOutStart !== null
        ? Math.max(0, 1 - (now - fadeOutStart) / 950)
        : 1;

      // 0. Subtle ambient depth bokeh orbs drifting smoothly behind rain
      if (fadeFactor > 0.05 && !prefersReduced) {
        ctx.save();
        for (const orb of bokehOrbs) {
          const ox = orb.x + Math.sin(sec * orb.speed + orb.phase) * 32;
          const oy = orb.y + Math.cos(sec * orb.speed * 0.8 + orb.phase) * 20;
          const og = ctx.createRadialGradient(ox, oy, 4, ox, oy, orb.radius);
          og.addColorStop(0, `${theme.matrixPrimary}10`);
          og.addColorStop(1, 'rgba(6, 5, 9, 0)');
          ctx.fillStyle = og;
          ctx.beginPath();
          ctx.arc(ox, oy, orb.radius, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // 1. Dense dual-layer Pink Matrix Rain
      if (fadeFactor > 0.02) {
        ctx.font = `700 ${fontSize}px "JetBrains Mono", ui-monospace, monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        drawStream(dropsA, speedsA, fadeFactor, 0.92);
        drawStream(dropsB, speedsB, fadeFactor, 0.72);
      }

      // 2. Soft dark velvet cushion behind center text so softened lighting stays readable
      const radial = ctx.createRadialGradient(
        width / 2,
        height / 2,
        Math.min(width, height) * 0.04,
        width / 2,
        height / 2,
        Math.min(width, height) * 0.34,
      );
      radial.addColorStop(0, `rgba(6, 5, 9, ${0.52 * fadeFactor})`);
      radial.addColorStop(1, 'rgba(6, 5, 9, 0)');
      ctx.globalAlpha = 1;
      ctx.fillStyle = radial;
      ctx.fillRect(0, 0, width, height);

      // 3. Morphing Dot Particles (delta-time smooth + subtle twinkle + pointer ripple)
      ctx.save();
      ctx.shadowColor = theme.particleGlow;
      const damp = Math.pow(0.79, dt);
      const rippleRadius = 110;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (fadeOutStart !== null) {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vx *= Math.pow(0.97, dt);
          p.vy *= Math.pow(0.97, dt);
          p.alpha = Math.max(0, p.alpha - 0.018 * dt);
        } else {
          // Gentle interactive ripple when cursor/finger glides near particles
          if (pointer.active && !prefersReduced) {
            const pdx = p.x - pointer.x;
            const pdy = p.y - pointer.y;
            const pdist = Math.hypot(pdx, pdy);
            if (pdist > 0.5 && pdist < rippleRadius) {
              const force = (1 - pdist / rippleRadius) * 0.95 * dt;
              p.vx += (pdx / pdist) * force;
              p.vy += (pdy / pdist) * force;
            }
          }

          const ease = (prefersReduced ? 0.3 : p.active ? 0.115 : 0.028) * dt;
          p.vx = p.vx * damp + (p.tx - p.x) * ease;
          p.vy = p.vy * damp + (p.ty - p.y) * ease;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          const twinkle = p.active ? 0.9 + 0.1 * Math.sin(sec * 3.1 + p.hueShift * 12.5) : 1;
          const targetAlpha = (p.active ? 0.88 : 0.14) * twinkle;
          p.alpha += (targetAlpha - p.alpha) * Math.min(1, 0.11 * dt);
        }

        if (p.alpha <= 0.02) continue;

        ctx.globalAlpha = p.alpha;
        ctx.shadowBlur = p.active ? 4 : 0;
        ctx.fillStyle = p.hueShift > 0.76 ? '#fdf2f6' : theme.particleCore;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.active ? p.size : p.size * 0.58, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      if (fadeOutStart !== null && now - fadeOutStart >= 960 && !doneFired) {
        doneFired = true;
        onCompleteRef.current();
        return;
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, [timeline, startAct, theme, autoPlay]);

  return (
    <canvas
      ref={canvasRef}
      data-testid="matrix-particle-canvas"
      className="fixed inset-0 h-full w-full block"
      aria-hidden="true"
    />
  );
}
