import { useEffect, useRef } from 'react';

/**
 * Desktop-only magnetic cursor with subtle trailing ring and magnetic pull
 * on elements annotated with `[data-magnetic]`.
 */
export default function MagneticCursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);

  useEffect(() => {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reducedMotion) return undefined;

    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return undefined;

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let ringScale = 1;
    let targetScale = 1;
    let visible = false;
    let activeMagnet = null;
    let rafId = 0;

    const render = () => {
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;
      ringScale += (targetScale - ringScale) * 0.18;

      if (visible) {
        dot.style.opacity = '1';
        ring.style.opacity = '1';
        dot.style.transform = `translate3d(${mouseX.toFixed(1)}px, ${mouseY.toFixed(1)}px, 0) translate(-50%, -50%)`;
        ring.style.transform = `translate3d(${ringX.toFixed(1)}px, ${ringY.toFixed(1)}px, 0) translate(-50%, -50%) scale(${ringScale.toFixed(3)})`;
      }

      const settled =
        Math.abs(mouseX - ringX) < 0.08 &&
        Math.abs(mouseY - ringY) < 0.08 &&
        Math.abs(targetScale - ringScale) < 0.005;

      if (!settled) {
        rafId = requestAnimationFrame(render);
      } else {
        rafId = 0;
      }
    };

    const wake = () => {
      if (!rafId) rafId = requestAnimationFrame(render);
    };

    const onPointerMove = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!visible) {
        ringX = mouseX;
        ringY = mouseY;
        visible = true;
      }

      // Check for `[data-magnetic]` target under cursor
      const magnetEl = e.target?.closest?.('[data-magnetic]');
      if (activeMagnet && activeMagnet !== magnetEl) {
        activeMagnet.style.transform = '';
      }
      activeMagnet = magnetEl || null;

      if (magnetEl) {
        const rect = magnetEl.getBoundingClientRect();
        const cx = rect.left + rect.width * 0.5;
        const cy = rect.top + rect.height * 0.5;
        const dx = (mouseX - cx) * 0.18;
        const dy = (mouseY - cy) * 0.18;
        const maxPull = 7;
        const clampedX = Math.max(-maxPull, Math.min(maxPull, dx));
        const clampedY = Math.max(-maxPull, Math.min(maxPull, dy));
        magnetEl.style.transform = `translate3d(${clampedX.toFixed(2)}px, ${clampedY.toFixed(2)}px, 0)`;
        targetScale = 1.65;
        ring.classList.add('is-magnetic');
      } else {
        const interactive = e.target?.closest?.('a, button, input, textarea, [role="button"]');
        targetScale = interactive ? 1.35 : 1;
        ring.classList.remove('is-magnetic');
      }

      wake();
    };

    const onPointerLeave = () => {
      visible = false;
      dot.style.opacity = '0';
      ring.style.opacity = '0';
      if (activeMagnet) {
        activeMagnet.style.transform = '';
        activeMagnet = null;
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave, { passive: true });

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('mouseleave', onPointerLeave);
      if (rafId) cancelAnimationFrame(rafId);
      if (activeMagnet) activeMagnet.style.transform = '';
    };
  }, []);

  return (
    <>
      <div ref={ringRef} className="magnetic-cursor-ring" aria-hidden="true" />
      <div ref={dotRef} className="magnetic-cursor-dot" aria-hidden="true" />
    </>
  );
}
