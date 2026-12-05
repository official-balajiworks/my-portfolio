import { useEffect } from 'react';

/**
 * Apple UIKit UIScrollView rubber-band resistance curve:
 *   f(x) = (x * d * c) / (d + c * x)
 */
function rubberBand(distance, dimension, coefficient = 0.55) {
  const abs = Math.abs(distance);
  if (abs <= 0) return 0;
  const result = (abs * dimension * coefficient) / (dimension + coefficient * abs);
  return distance < 0 ? -result : result;
}

function inverseRubberBand(offset, dimension, coefficient = 0.55) {
  const abs = Math.min(Math.abs(offset), dimension * 0.92);
  if (abs <= 0) return 0;
  const raw = (abs * dimension) / Math.max(1, coefficient * (dimension - abs));
  return offset < 0 ? -raw : raw;
}

/**
 * Unified 60 FPS scroll physics engine:
 *  1) Apple-style iOS Elastic Overscroll (Rubber-Band) at top & bottom boundaries.
 *  2) Subtle GPU-composited spring-physics ("jelly") micro-distortion on `[data-jelly]`.
 *  3) Subtle scroll velocity-based motion blur on `[data-velocity-blur]`.
 *  4) Layered depth parallax on `[data-parallax]`.
 */
export default function useJellyScroll(containerRef, elasticStageRef, enabled) {
  useEffect(() => {
    const container = containerRef.current;
    const stage = elasticStageRef.current;
    if (!enabled || !container || !stage) return undefined;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionQuery.matches) return undefined;

    const jellyItems = Array.from(container.querySelectorAll('[data-jelly]'));
    const parallaxItems = Array.from(container.querySelectorAll('[data-parallax]'));
    const blurItems = Array.from(container.querySelectorAll('[data-velocity-blur]'));

    // --- State: Mid-page Jelly & Velocity Blur ---
    let jellyPos = 0;
    let jellyVel = 0;
    let motionBlurPx = 0;
    let lastScrollY = window.scrollY;
    let lastScrollTs = performance.now();
    let lastScrollVelocity = 0;

    // --- State: Boundary Elastic Overscroll (Rubber-Band) ---
    let overscrollPx = 0;
    let overscrollVel = 0;
    let rawPullPx = 0;
    let isTouching = false;
    let touchLastY = 0;
    let wheelReleaseTimer = 0;
    let isWheelPulling = false;

    let rafId = 0;
    let lastFrameTs = performance.now();
    let settledFrames = 0;

    const JELLY_STIFFNESS = 0.145;
    const JELLY_DAMPING = 0.77;
    const MAX_JELLY_SHIFT_PX = 8.5;
    const MAX_JELLY_SKEW_DEG = 1.05;
    const MAX_JELLY_SCALE_DELTA = 0.011;

    const RUBBER_STIFFNESS = 0.165;
    const RUBBER_DAMPING = 0.74;
    const MAX_OVERSCROLL_PX = 140;

    const getMaxScrollY = () =>
      Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

    const applyVisualTransforms = () => {
      const vh = window.innerHeight || 900;

      // 1. Elastic rubber-band stretch/compression at boundaries
      if (Math.abs(overscrollPx) > 0.05) {
        const isTop = overscrollPx > 0;
        const absPull = Math.abs(overscrollPx);
        const norm = Math.min(1, absPull / MAX_OVERSCROLL_PX);
        const stretchY = 1 + norm * 0.042;
        const compressX = 1 - norm * 0.008;
        const translatePx = overscrollPx * 0.72;

        stage.style.transformOrigin = isTop ? '50% 0%' : '50% 100%';
        stage.style.transform = `translate3d(0, ${translatePx.toFixed(2)}px, 0) scale3d(${compressX.toFixed(5)}, ${stretchY.toFixed(5)}, 1)`;
      } else if (stage.style.transform) {
        stage.style.transform = '';
        stage.style.transformOrigin = '';
      }

      // 2. Jelly inertia on visible `[data-jelly]` elements
      const combinedEnergy = jellyPos + (overscrollPx / MAX_OVERSCROLL_PX) * 0.45;
      if (Math.abs(combinedEnergy) > 0.001) {
        for (let i = 0; i < jellyItems.length; i += 1) {
          const el = jellyItems[i];
          const rect = el.getBoundingClientRect();
          if (rect.bottom < -140 || rect.top > vh + 140) {
            if (el.style.transform) el.style.transform = '';
            continue;
          }

          const weight = Number(el.dataset.jellyWeight || 1);
          const shiftY = -combinedEnergy * MAX_JELLY_SHIFT_PX * weight;
          const skewY = combinedEnergy * MAX_JELLY_SKEW_DEG * weight;
          const scaleY = 1 + Math.abs(combinedEnergy) * MAX_JELLY_SCALE_DELTA * weight;

          el.style.transform = `translate3d(0, ${shiftY.toFixed(2)}px, 0) skewY(${skewY.toFixed(3)}deg) scaleY(${scaleY.toFixed(4)})`;
        }
      } else {
        for (let i = 0; i < jellyItems.length; i += 1) {
          if (jellyItems[i].style.transform) jellyItems[i].style.transform = '';
        }
      }

      // 3. Layered depth parallax on `[data-parallax]`
      for (let i = 0; i < parallaxItems.length; i += 1) {
        const el = parallaxItems[i];
        const rect = el.getBoundingClientRect();
        if (rect.bottom < -160 || rect.top > vh + 160) continue;
        const speed = Number(el.dataset.parallaxSpeed || 0.06);
        const centerOffset = rect.top + rect.height * 0.5 - vh * 0.5;
        const py = Math.max(-28, Math.min(28, centerOffset * speed));
        el.style.transform = `translate3d(0, ${py.toFixed(2)}px, 0)`;
      }

      // 4. Selective scroll velocity-based motion blur (only during brisk flicks, instant clear at rest)
      const blurStr = motionBlurPx > 0.08 ? `blur(${motionBlurPx.toFixed(2)}px)` : '';
      for (let i = 0; i < blurItems.length; i += 1) {
        if (blurItems[i].style.filter !== blurStr) {
          blurItems[i].style.filter = blurStr;
        }
      }
    };

    const clearTransientTransforms = () => {
      if (stage.style.transform) {
        stage.style.transform = '';
        stage.style.transformOrigin = '';
      }
      for (let i = 0; i < jellyItems.length; i += 1) {
        if (jellyItems[i].style.transform) jellyItems[i].style.transform = '';
      }
      for (let i = 0; i < blurItems.length; i += 1) {
        if (blurItems[i].style.filter) blurItems[i].style.filter = '';
      }
    };

    const ensureLoop = () => {
      if (!rafId) {
        lastFrameTs = performance.now();
        settledFrames = 0;
        rafId = requestAnimationFrame(tick);
      }
    };

    function tick(now) {
      const dtRatio = Math.min((now - lastFrameTs) / 16.6667, 2.5);
      lastFrameTs = now;

      // Update jelly spring
      const jellyAccel = -jellyPos * JELLY_STIFFNESS;
      jellyVel = (jellyVel + jellyAccel * dtRatio) * Math.pow(JELLY_DAMPING, dtRatio);
      jellyPos += jellyVel * dtRatio;
      jellyPos = Math.max(-1.15, Math.min(1.15, jellyPos));

      // Decay velocity-based motion blur smoothly back to 0
      motionBlurPx *= Math.pow(0.72, dtRatio);
      if (motionBlurPx < 0.06) motionBlurPx = 0;

      // Update rubber-band overscroll spring when released
      if (!isTouching && !isWheelPulling) {
        const rubberAccel = -overscrollPx * RUBBER_STIFFNESS;
        overscrollVel =
          (overscrollVel + rubberAccel * dtRatio) * Math.pow(RUBBER_DAMPING, dtRatio);
        overscrollPx += overscrollVel * dtRatio;
        rawPullPx = inverseRubberBand(overscrollPx, window.innerHeight || 900, 0.55);
      }

      const jellyAtRest = Math.abs(jellyPos) < 0.0012 && Math.abs(jellyVel) < 0.0012;
      const blurAtRest = motionBlurPx === 0;
      const rubberAtRest =
        !isTouching &&
        !isWheelPulling &&
        Math.abs(overscrollPx) < 0.12 &&
        Math.abs(overscrollVel) < 0.12;

      if (jellyAtRest && rubberAtRest && blurAtRest) {
        settledFrames += 1;
        if (settledFrames > 4) {
          jellyPos = 0;
          jellyVel = 0;
          overscrollPx = 0;
          overscrollVel = 0;
          rawPullPx = 0;
          rafId = 0;
          clearTransientTransforms();
          return;
        }
      } else {
        settledFrames = 0;
      }

      applyVisualTransforms();
      rafId = requestAnimationFrame(tick);
    }

    const onScroll = () => {
      const now = performance.now();
      const currentY = window.scrollY;
      const dy = currentY - lastScrollY;
      const dt = Math.max(8, now - lastScrollTs);
      lastScrollY = currentY;
      lastScrollTs = now;

      const velocityPxPerFrame = (dy / dt) * 16.6667;
      lastScrollVelocity = velocityPxPerFrame;

      const impulse = Math.max(-0.4, Math.min(0.4, velocityPxPerFrame * 0.013));
      jellyVel = Math.max(-0.62, Math.min(0.62, jellyVel + impulse));

      // Map brisk scroll speed (>18 px/frame) into subtle 0..1.35px velocity blur
      const excessSpeed = Math.max(0, Math.abs(velocityPxPerFrame) - 16);
      const targetBlur = Math.min(1.35, excessSpeed * 0.028);
      motionBlurPx = Math.max(motionBlurPx, targetBlur);

      // Momentum boundary cushion
      const maxScroll = getMaxScrollY();
      if (!isTouching && !isWheelPulling) {
        if (currentY <= 0 && velocityPxPerFrame < -14) {
          overscrollVel += Math.min(18, Math.abs(velocityPxPerFrame) * 0.36);
        } else if (maxScroll > 0 && currentY >= maxScroll - 1 && velocityPxPerFrame > 14) {
          overscrollVel -= Math.min(18, Math.abs(velocityPxPerFrame) * 0.36);
        }
      }

      ensureLoop();
    };

    const onWheel = (e) => {
      if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.35) return;

      const vh = window.innerHeight || 900;
      const currentY = window.scrollY;
      const maxScroll = getMaxScrollY();
      const atTop = currentY <= 1;
      const atBottom = maxScroll <= 1 ? true : currentY >= maxScroll - 1;

      let deltaPx = e.deltaY;
      if (e.deltaMode === 1) deltaPx *= 28;
      else if (e.deltaMode === 2) deltaPx *= vh * 0.85;

      const pullingTop = atTop && deltaPx < 0;
      const pullingBottom = atBottom && deltaPx > 0;
      const releasingExistingPull =
        (overscrollPx > 0.5 && deltaPx > 0) || (overscrollPx < -0.5 && deltaPx < 0);

      if (pullingTop || pullingBottom || releasingExistingPull) {
        rawPullPx += -deltaPx * 0.78;
        if (releasingExistingPull) {
          if (overscrollPx > 0 && rawPullPx < 0) rawPullPx = 0;
          if (overscrollPx < 0 && rawPullPx > 0) rawPullPx = 0;
        }

        const clampedMaxRaw = vh * 1.4;
        rawPullPx = Math.max(-clampedMaxRaw, Math.min(clampedMaxRaw, rawPullPx));
        overscrollPx = Math.max(
          -MAX_OVERSCROLL_PX,
          Math.min(MAX_OVERSCROLL_PX, rubberBand(rawPullPx, vh, 0.55))
        );
        overscrollVel = 0;
        isWheelPulling = true;

        clearTimeout(wheelReleaseTimer);
        wheelReleaseTimer = window.setTimeout(() => {
          isWheelPulling = false;
          ensureLoop();
        }, 105);

        ensureLoop();
      }
    };

    const onTouchStart = (e) => {
      if (e.touches.length !== 1) return;
      isTouching = true;
      isWheelPulling = false;
      clearTimeout(wheelReleaseTimer);
      touchLastY = e.touches[0].clientY;
      rawPullPx = inverseRubberBand(overscrollPx, window.innerHeight || 900, 0.55);
      overscrollVel = 0;
    };

    const onTouchMove = (e) => {
      if (!isTouching || e.touches.length !== 1) return;
      const currentTouchY = e.touches[0].clientY;
      const touchDeltaY = currentTouchY - touchLastY;
      touchLastY = currentTouchY;

      const vh = window.innerHeight || 900;
      const currentY = window.scrollY;
      const maxScroll = getMaxScrollY();
      const atTop = currentY <= 1;
      const atBottom = maxScroll <= 1 ? true : currentY >= maxScroll - 1;

      const pullingTop = atTop && touchDeltaY > 0;
      const pullingBottom = atBottom && touchDeltaY < 0;
      const unwindingTouchPull =
        (overscrollPx > 0.5 && touchDeltaY < 0) || (overscrollPx < -0.5 && touchDeltaY > 0);

      if (pullingTop || pullingBottom || unwindingTouchPull) {
        rawPullPx += touchDeltaY;
        if (unwindingTouchPull) {
          if (overscrollPx > 0 && rawPullPx < 0) rawPullPx = 0;
          if (overscrollPx < 0 && rawPullPx > 0) rawPullPx = 0;
        }
        const clampedMaxRaw = vh * 1.8;
        rawPullPx = Math.max(-clampedMaxRaw, Math.min(clampedMaxRaw, rawPullPx));
        overscrollPx = Math.max(
          -MAX_OVERSCROLL_PX,
          Math.min(MAX_OVERSCROLL_PX, rubberBand(rawPullPx, vh, 0.55))
        );
        overscrollVel = 0;
        ensureLoop();
      }
    };

    const onTouchEnd = () => {
      if (!isTouching) return;
      isTouching = false;
      if (Math.abs(overscrollPx) > 1 && Math.abs(lastScrollVelocity) > 2) {
        overscrollVel += Math.max(-6, Math.min(6, -lastScrollVelocity * 0.1));
      }
      ensureLoop();
    };

    // Apply initial parallax alignment once
    applyVisualTransforms();

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('touchcancel', onTouchEnd, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('touchcancel', onTouchEnd);
      clearTimeout(wheelReleaseTimer);
      if (rafId) cancelAnimationFrame(rafId);
      clearTransientTransforms();
      for (let i = 0; i < parallaxItems.length; i += 1) {
        parallaxItems[i].style.transform = '';
      }
    };
  }, [containerRef, elasticStageRef, enabled]);
}
