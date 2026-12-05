import { useEffect, useRef, useState } from 'react';

const PHRASES = [
  'predictive models.',
  'data-driven AI solutions.',
  'real-time ML systems.',
  'scalable full-stack apps.',
];

/**
 * Selectively morphs the hero focus phrase with subtle blur-crossfade
 * and lightweight particle dissipation bursts on phrase transitions.
 */
export default function MorphingText({ active }) {
  const [index, setIndex] = useState(0);
  const [morphing, setMorphing] = useState(false);
  const canvasRef = useRef(null);
  const wrapRef = useRef(null);

  useEffect(() => {
    if (!active) return undefined;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return undefined;

    let timeoutId = 0;
    const intervalId = window.setInterval(() => {
      setMorphing(true);
      emitTextParticles();
      timeoutId = window.setTimeout(() => {
        setIndex((prev) => (prev + 1) % PHRASES.length);
        setMorphing(false);
      }, 280);
    }, 3400);

    function emitTextParticles() {
      const canvas = canvasRef.current;
      const wrap = wrapRef.current;
      if (!canvas || !wrap) return;
      const rect = wrap.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const particles = [];
      for (let i = 0; i < 20; i += 1) {
        particles.push({
          x: Math.random() * rect.width,
          y: rect.height * (0.25 + Math.random() * 0.5),
          vx: (Math.random() - 0.5) * 1.4,
          vy: -0.4 - Math.random() * 1.1,
          r: 1 + Math.random() * 1.6,
          life: 1,
          rgb: i % 3 === 0 ? '113, 61, 69' : '48, 40, 32',
        });
      }

      const step = () => {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, rect.width, rect.height);
        let alive = false;
        for (let i = 0; i < particles.length; i += 1) {
          const p = particles[i];
          p.x += p.vx;
          p.y += p.vy;
          p.life -= 0.036;
          if (p.life > 0) {
            alive = true;
            ctx.fillStyle = `rgba(${p.rgb}, ${(p.life * 0.42).toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        if (alive) requestAnimationFrame(step);
        else ctx.clearRect(0, 0, rect.width, rect.height);
      };
      requestAnimationFrame(step);
    }

    return () => {
      window.clearInterval(intervalId);
      window.clearTimeout(timeoutId);
    };
  }, [active]);

  return (
    <span ref={wrapRef} className="morph-phrase-wrap">
      <em className={`morph-phrase ${morphing ? 'is-morphing' : ''}`}>
        {PHRASES[index]}
      </em>
      <canvas ref={canvasRef} className="morph-particle-canvas" aria-hidden="true" />
    </span>
  );
}
