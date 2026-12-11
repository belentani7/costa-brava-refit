import React, { useEffect, useRef } from 'react';
import type { BrandMode, GpuQualityMode } from '../lib/types';
import type { AtmosphereMode } from '../lib/voyageTimeline';

interface OceanShaderCanvasProps {
  brand: BrandMode;
  quality: GpuQualityMode;
  atmosphere?: AtmosphereMode;
  onDetectedTier?: (tier: 'high' | 'eco') => void;
}

interface SeaMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  phase: number;
}

export const OceanShaderCanvas: React.FC<OceanShaderCanvasProps> = ({
  brand,
  quality,
  atmosphere = 'afternoon',
  onDetectedTier,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef({ x: 0.5, y: 0.5, active: false });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isSoftwareLike =
      navigator.webdriver === true ||
      navigator.hardwareConcurrency <= 4 ||
      /SwiftShader|llvmpipe|Intel.*UHD/i.test(navigator.userAgent || '');

    const resolvedTier: 'high' | 'eco' =
      quality === 'eco' ? 'eco' : quality === 'high' ? 'high' : isSoftwareLike ? 'eco' : 'high';
    onDetectedTier?.(resolvedTier);

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    let lastDraw = 0;
    let isVisible = true;
    const minFrameGap = resolvedTier === 'eco' ? 75 : 32;

    const moteCount = resolvedTier === 'eco' ? 14 : 32;
    const motes: SeaMote[] = Array.from({ length: moteCount }, (_, idx) => ({
      x: ((idx * 73) % 100) / 100,
      y: 0.25 + (((idx * 37) % 70) / 100),
      vx: 0.008 + (idx % 5) * 0.003,
      vy: ((idx % 3) - 1) * 0.002,
      radius: 1.2 + (idx % 3) * 0.9,
      phase: idx * 0.7,
    }));

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = resolvedTier === 'eco' ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
      width = Math.max(320, Math.floor(rect.width * dpr));
      height = Math.max(200, Math.floor(rect.height * dpr));
      canvas.width = width;
      canvas.height = height;
    };

    resize();
    window.addEventListener('resize', resize);

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 }
    );
    observer.observe(canvas);

    const handleMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointerRef.current = {
        x: Math.min(1, Math.max(0, (e.clientX - rect.left) / Math.max(1, rect.width))),
        y: Math.min(1, Math.max(0, (e.clientY - rect.top) / Math.max(1, rect.height))),
        active: true,
      };
    };
    window.addEventListener('pointermove', handleMove, { passive: true });

    const palette =
      atmosphere === 'sunset' || brand === 'despedidas'
        ? {
            primary: [255, 180, 79],
            secondary: [255, 103, 77],
            caustic: [100, 231, 215],
          }
        : atmosphere === 'morning'
        ? {
            primary: [73, 201, 196],
            secondary: [216, 200, 171],
            caustic: [165, 243, 252],
          }
        : {
            primary: [73, 201, 196],
            secondary: [216, 200, 171],
            caustic: [8, 125, 145],
          };

    // Pre-render offscreen radial glow sprites once per palette instead of allocating per frame
    const makeGlowSprite = (rgb: number[]) => {
      const sprite = document.createElement('canvas');
      sprite.width = 128;
      sprite.height = 128;
      const sctx = sprite.getContext('2d');
      if (sctx) {
        const g = sctx.createRadialGradient(64, 64, 4, 64, 64, 64);
        g.addColorStop(0, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0.16)`);
        g.addColorStop(1, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0)`);
        sctx.fillStyle = g;
        sctx.fillRect(0, 0, 128, 128);
      }
      return sprite;
    };

    const beamSprites = [makeGlowSprite(palette.primary), makeGlowSprite(palette.caustic)];

    const drawFrame = (now: number) => {
      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
      if (!isVisible) return;
      if (now - lastDraw < minFrameGap && lastDraw !== 0) return;
      const dt = lastDraw === 0 ? 0.032 : Math.min(0.1, (now - lastDraw) / 1000);
      lastDraw = now;

      const t = now * 0.001;
      ctx.clearRect(0, 0, width, height);

      const px = pointerRef.current.x;
      const py = pointerRef.current.y;

      // 1. Diagonal solar / horizon caustic light beams using cached offscreen sprites
      const beamCount = resolvedTier === 'eco' ? 2 : 3;
      const beamSize = Math.max(width * 0.56, 280);
      for (let b = 0; b < beamCount; b++) {
        const bx = width * (0.28 + b * 0.25 + Math.sin(t * 0.35 + b) * 0.05 + (px - 0.5) * 0.06);
        const by = height * 0.34;
        const sprite = beamSprites[b % beamSprites.length];
        ctx.drawImage(sprite, bx - beamSize * 0.5, by - beamSize * 0.5, beamSize, beamSize);
      }

      // 2. Layered optical wave ribbons with luminous crest & translucent wake
      const layers = resolvedTier === 'eco' ? 4 : 6;
      const stepX = resolvedTier === 'eco' ? 26 : 14;

      for (let i = 0; i < layers; i++) {
        ctx.beginPath();
        const baseY = height * (0.44 + i * 0.095);
        const amp = (12 + i * 4.5) * (resolvedTier === 'eco' ? 0.78 : 1);
        const freq = 0.0042 + i * 0.0014;
        const speed = t * (0.85 + i * 0.24);

        for (let x = 0; x <= width; x += stepX) {
          const normX = x / width;
          const rippleDist = Math.abs(normX - px);
          const pointerLift =
            pointerRef.current.active && rippleDist < 0.32
              ? Math.cos((rippleDist / 0.32) * Math.PI * 0.5) * (py - 0.5) * 28
              : 0;
          const y =
            baseY +
            Math.sin(x * freq + speed) * amp +
            Math.cos(x * freq * 1.65 - speed * 0.7) * (amp * 0.42) +
            pointerLift;

          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }

        const crestAlpha = 0.16 - i * 0.018;
        const rgb =
          i % 3 === 0 ? palette.primary : i % 3 === 1 ? palette.secondary : palette.caustic;
        ctx.strokeStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${crestAlpha})`;
        ctx.lineWidth = i === 0 ? 2 : 1.35;
        ctx.stroke();

        // Soft fill ribbon below the crest for deeper ocean movement
        if (i < 3) {
          ctx.lineTo(width, height);
          ctx.lineTo(0, height);
          ctx.closePath();
          ctx.fillStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0.025)`;
          ctx.fill();
        }
      }

      // 3. Drifting marine sunlight / bioluminescent motes
      for (let m = 0; m < motes.length; m++) {
        const mote = motes[m];
        if (!prefersReduced) {
          mote.x = (mote.x + mote.vx * dt) % 1.04;
          mote.y += Math.sin(t * 1.2 + mote.phase) * 0.0007 + mote.vy * dt;
          if (mote.y < 0.18) mote.y = 0.92;
          if (mote.y > 0.95) mote.y = 0.2;
        }
        const mx = mote.x * width + (px - 0.5) * 18;
        const my = mote.y * height + (py - 0.5) * 12;
        const pulse = 0.25 + 0.2 * Math.sin(t * 2 + mote.phase);
        const [r, g, b] = m % 2 === 0 ? palette.primary : palette.secondary;
        ctx.beginPath();
        ctx.arc(mx, my, mote.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${pulse.toFixed(3)})`;
        ctx.fill();
      }
    };

    drawFrame(performance.now());

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handleMove);
    };
  }, [brand, quality, atmosphere, onDetectedTier]);

  return (
    <canvas
      ref={canvasRef}
      data-testid="hypergl-ocean-canvas"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-95"
    />
  );
};
