import { useEffect, useRef } from 'react';

/**
 * Displays the user's portrait cleanly while adding:
 *  - Subtle spotlight cursor sheen
 *  - SVG liquid displacement ripple on hover
 *  - Color-sampled particle dissipation along pointer motion
 */
export default function ParticlePortrait({ src, alt, name, subtitle, badge }) {
  const frameRef = useRef(null);
  const imgRef = useRef(null);
  const canvasRef = useRef(null);
  const sampledDataRef = useRef(null);

  useEffect(() => {
    const frame = frameRef.current;
    const img = imgRef.current;
    const canvas = canvasRef.current;
    if (!frame || !img || !canvas) return undefined;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const particles = [];
    let rafId = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;

    const sampleImageColors = () => {
      try {
        const off = document.createElement('canvas');
        const sw = 96;
        const sh = 110;
        off.width = sw;
        off.height = sh;
        const octx = off.getContext('2d');
        if (!octx || !img.complete || img.naturalWidth === 0) return;
        octx.drawImage(img, 0, 0, sw, sh);
        sampledDataRef.current = {
          data: octx.getImageData(0, 0, sw, sh).data,
          w: sw,
          h: sh,
        };
      } catch {
        sampledDataRef.current = null;
      }
    };

    const resize = () => {
      const rect = img.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
    };

    if (img.complete) sampleImageColors();
    else img.addEventListener('load', sampleImageColors, { once: true });

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(img);

    const getColorAt = (nx, ny) => {
      const sample = sampledDataRef.current;
      if (!sample) return '184, 155, 122';
      const sx = Math.max(0, Math.min(sample.w - 1, Math.floor(nx * sample.w)));
      const sy = Math.max(0, Math.min(sample.h - 1, Math.floor(ny * sample.h)));
      const idx = (sy * sample.w + sx) * 4;
      const r = sample.data[idx];
      const g = sample.data[idx + 1];
      const b = sample.data[idx + 2];
      return `${r}, ${g}, ${b}`;
    };

    const renderParticles = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.97;
        p.vy -= 0.035;
        p.life -= p.decay;

        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }

        ctx.fillStyle = `rgba(${p.rgb}, ${(p.life * 0.85).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (0.4 + p.life * 0.6), 0, Math.PI * 2);
        ctx.fill();
      }

      if (particles.length > 0) {
        rafId = requestAnimationFrame(renderParticles);
      } else {
        rafId = 0;
        ctx.clearRect(0, 0, width, height);
      }
    };

    const spawnBurst = (clientX, clientY, count = 4) => {
      const rect = img.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const localX = clientX - rect.left;
      const localY = clientY - rect.top;
      const nx = localX / rect.width;
      const ny = localY / rect.height;

      for (let i = 0; i < count; i += 1) {
        if (particles.length > 90) particles.shift();
        const angle = Math.random() * Math.PI * 2;
        const speed = 0.4 + Math.random() * 1.4;
        particles.push({
          x: localX + (Math.random() - 0.5) * 14,
          y: localY + (Math.random() - 0.5) * 14,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.6,
          size: 1.4 + Math.random() * 2.4,
          life: 1,
          decay: 0.022 + Math.random() * 0.02,
          rgb: getColorAt(nx, ny),
        });
      }

      if (!rafId) rafId = requestAnimationFrame(renderParticles);
    };

    const onPointerMove = (e) => {
      const rect = frame.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      frame.style.setProperty('--spot-x', `${x.toFixed(1)}px`);
      frame.style.setProperty('--spot-y', `${y.toFixed(1)}px`);

      const imgRect = img.getBoundingClientRect();
      if (
        e.clientX >= imgRect.left &&
        e.clientX <= imgRect.right &&
        e.clientY >= imgRect.top &&
        e.clientY <= imgRect.bottom
      ) {
        spawnBurst(e.clientX, e.clientY, 3);
      }
    };

    const onPointerEnter = (e) => {
      frame.classList.add('is-liquid-hover');
      spawnBurst(e.clientX, e.clientY, 14);
    };

    const onPointerLeave = () => {
      frame.classList.remove('is-liquid-hover');
    };

    frame.addEventListener('pointermove', onPointerMove, { passive: true });
    frame.addEventListener('pointerenter', onPointerEnter, { passive: true });
    frame.addEventListener('pointerleave', onPointerLeave, { passive: true });

    return () => {
      ro.disconnect();
      frame.removeEventListener('pointermove', onPointerMove);
      frame.removeEventListener('pointerenter', onPointerEnter);
      frame.removeEventListener('pointerleave', onPointerLeave);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <figure ref={frameRef} className="portrait-frame spotlight-surface">
      <div className="portrait-media-wrap">
        <img ref={imgRef} src={src} alt={alt} className="portrait-img" />
        <canvas ref={canvasRef} className="portrait-particle-canvas" aria-hidden="true" />
      </div>
      <figcaption className="portrait-caption">
        <div>
          <strong>{name}</strong>
          <span>{subtitle}</span>
        </div>
        <span className="portrait-badge">{badge}</span>
      </figcaption>
    </figure>
  );
}
