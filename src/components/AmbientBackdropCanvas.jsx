import { useEffect, useRef } from 'react';

// Warm Italian editorial silk ribbons inside the Espresso Brown letter portals
const RIBBONS = [
  {
    colorStops: ['rgba(184, 155, 122, 0.0)', 'rgba(184, 155, 122, 0.52)', 'rgba(216, 204, 187, 0.0)'],
    ampY: 0.2,
    freq: 1.2,
    speed: 0.42,
    phase: 0.3,
    yBase: 0.48,
    thickness: 0.26,
  },
  {
    colorStops: ['rgba(113, 61, 69, 0.0)', 'rgba(113, 61, 69, 0.58)', 'rgba(184, 155, 122, 0.0)'],
    ampY: 0.22,
    freq: 0.95,
    speed: -0.34,
    phase: 2.0,
    yBase: 0.53,
    thickness: 0.3,
  },
  {
    colorStops: ['rgba(234, 224, 210, 0.0)', 'rgba(216, 204, 187, 0.38)', 'rgba(184, 155, 122, 0.0)'],
    ampY: 0.16,
    freq: 1.45,
    speed: 0.3,
    phase: 3.9,
    yBase: 0.5,
    thickness: 0.2,
  },
];

function createMotes(count) {
  const items = [];
  for (let i = 0; i < count; i += 1) {
    items.push({
      x: Math.random(),
      y: Math.random(),
      r: 0.7 + Math.random() * 1.9,
      depth: 0.35 + Math.random() * 0.9,
      vx: (Math.random() - 0.5) * 0.012,
      vy: -0.006 - Math.random() * 0.016,
      twinkleOffset: Math.random() * Math.PI * 2,
      tone: i % 3 === 0 ? '245, 240, 232' : i % 3 === 1 ? '216, 204, 187' : '184, 155, 122',
    });
  }
  return items;
}

export default function AmbientBackdropCanvas({ active = true, pointerRef }) {
  const canvasRef = useRef(null);
  const motesRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !active) return undefined;

    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return undefined;

    if (!motesRef.current) {
      motesRef.current = createMotes(56);
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    const smoothPointer = { x: 0.5, y: 0.5 };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    const drawFrame = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      if (!reducedMotion) {
        elapsed += dt;
      }

      const targetPointer = pointerRef?.current || { x: 0.5, y: 0.5 };
      smoothPointer.x += (targetPointer.x - smoothPointer.x) * 0.06;
      smoothPointer.y += (targetPointer.y - smoothPointer.y) * 0.06;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Rich Espresso Brown (#302820) base behind the letter portals
      ctx.globalCompositeOperation = 'source-over';
      const baseGrad = ctx.createLinearGradient(0, 0, width, height);
      baseGrad.addColorStop(0, '#272019');
      baseGrad.addColorStop(0.5, '#302820');
      baseGrad.addColorStop(1, '#392c27');
      ctx.fillStyle = baseGrad;
      ctx.fillRect(0, 0, width, height);

      // Soft warm sunlit cursor bloom
      ctx.globalCompositeOperation = 'screen';
      const px = smoothPointer.x * width;
      const py = smoothPointer.y * height;
      const haloRadius = Math.max(width, height) * 0.42;
      const pointerGlow = ctx.createRadialGradient(px, py, 0, px, py, haloRadius);
      pointerGlow.addColorStop(0, 'rgba(216, 204, 187, 0.22)');
      pointerGlow.addColorStop(0.45, 'rgba(184, 155, 122, 0.11)');
      pointerGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = pointerGlow;
      ctx.fillRect(0, 0, width, height);

      // Subtle warm silk waves drifting across the espresso letterforms
      const parallaxX = (smoothPointer.x - 0.5) * 48;
      const parallaxY = (smoothPointer.y - 0.5) * 32;

      for (let r = 0; r < RIBBONS.length; r += 1) {
        const rib = RIBBONS[r];
        const t = elapsed * rib.speed + rib.phase;
        const bandH = height * rib.thickness;
        const steps = 12;

        ctx.beginPath();
        for (let i = 0; i <= steps; i += 1) {
          const u = i / steps;
          const x = u * width;
          const wave =
            Math.sin(u * Math.PI * rib.freq + t) * height * rib.ampY +
            Math.cos(u * Math.PI * (rib.freq * 1.8) - t * 0.6) * (height * 0.05);
          const y = height * rib.yBase + wave + parallaxY * (0.35 + r * 0.12);
          if (i === 0) ctx.moveTo(x, y - bandH * 0.5);
          else ctx.lineTo(x, y - bandH * 0.5);
        }
        for (let i = steps; i >= 0; i -= 1) {
          const u = i / steps;
          const x = u * width;
          const wave =
            Math.sin(u * Math.PI * rib.freq + t) * height * rib.ampY +
            Math.cos(u * Math.PI * (rib.freq * 1.8) - t * 0.6) * (height * 0.05);
          const pulse = 0.78 + 0.3 * Math.sin(u * 3.8 + t * 1.1);
          const y = height * rib.yBase + wave + bandH * 0.5 * pulse + parallaxY * (0.35 + r * 0.12);
          ctx.lineTo(x, y);
        }
        ctx.closePath();

        const grad = ctx.createLinearGradient(
          0,
          height * (rib.yBase - 0.3),
          width + parallaxX,
          height * (rib.yBase + 0.3)
        );
        grad.addColorStop(0, rib.colorStops[0]);
        grad.addColorStop(0.5, rib.colorStops[1]);
        grad.addColorStop(1, rib.colorStops[2]);
        ctx.fillStyle = grad;
        ctx.fill();
      }

      // Warm sunlit dust motes
      const motes = motesRef.current;
      for (let i = 0; i < motes.length; i += 1) {
        const p = motes[i];
        if (!reducedMotion) {
          p.x += p.vx * dt * p.depth;
          p.y += p.vy * dt * p.depth;
          if (p.y < -0.05) p.y = 1.05;
          if (p.x < -0.05) p.x = 1.05;
          if (p.x > 1.05) p.x = -0.05;
        }
        const sx = p.x * width + parallaxX * p.depth * 0.4;
        const sy = p.y * height + parallaxY * p.depth * 0.4;
        const twinkle = 0.35 + 0.55 * Math.sin(elapsed * 1.8 + p.twinkleOffset);
        ctx.fillStyle = `rgba(${p.tone}, ${(0.22 + twinkle * 0.45).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, p.r * p.depth, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    rafId = requestAnimationFrame(drawFrame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [active, pointerRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="ambient-backdrop-canvas"
    />
  );
}
