import { useCallback, useEffect, useRef, useState } from 'react';
import AmbientBackdropCanvas from './AmbientBackdropCanvas';

const LETTERS = ['P', 'O', 'R', 'T', 'F', 'O', 'L', 'I', 'O'];
const PORTAL_O_INDICES = new Set([1, 5, 8]);
const CENTER_O_INDEX = 5;
const AUTO_INTRO_MS = 10000;
const AUTO_FOCUS_START_MS = 6600;

/**
 * Evaluates a 1D cubic-bezier easing curve y(t) for x(t) = u via Newton-Raphson.
 */
function cubicBezier(x1, y1, x2, y2) {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;

  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;

  const sampleX = (t) => ((ax * t + bx) * t + cx) * t;
  const sampleY = (t) => ((ay * t + by) * t + cy) * t;
  const sampleDX = (t) => (3 * ax * t + 2 * bx) * t + cx;

  return (u) => {
    if (u <= 0) return 0;
    if (u >= 1) return 1;
    let t = u;
    for (let i = 0; i < 6; i += 1) {
      const err = sampleX(t) - u;
      const dx = sampleDX(t);
      if (Math.abs(err) < 1e-5 || Math.abs(dx) < 1e-6) break;
      t -= err / dx;
    }
    return Math.max(0, Math.min(1, sampleY(t)));
  };
}

const easeCameraDolly = cubicBezier(0.74, 0.0, 0.16, 1.0);
const easeIrisBloom = cubicBezier(0.55, 0.0, 0.14, 1.0);
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

export default function TextMaskPortal({
  isEntered,
  onWhiteFillComplete,
  onReplayReady,
}) {
  const maskCanvasRef = useRef(null);
  const blurLayerRef = useRef(null);
  const progressBarRef = useRef(null);
  const wordmarkRef = useRef(null);
  const letterRefs = useRef([]);
  const pointerRef = useRef({ x: 0.5, y: 0.5 });

  // Animation & optical measurement state stored in refs for 60 FPS loop
  const phaseRef = useRef(isEntered ? 'completed' : 'idle'); // 'idle' | 'entering' | 'completed' | 'exiting'
  const progressRef = useRef(isEntered ? 1 : 0);
  const idleElapsedMsRef = useRef(0);
  const lastSecondShownRef = useRef(10);
  const targetIndexRef = useRef(CENTER_O_INDEX);
  const hoveredIndexRef = useRef(null);
  const hoverAmountsRef = useRef({ 1: 0, 5: 0, 8: 0 });
  const autoFocusAmountRef = useRef(0);
  const autoFocusTriggeredRef = useRef(false);
  const layoutMetricsRef = useRef({
    width: 0,
    height: 0,
    dpr: 1,
    font: '800 120px Syne, sans-serif',
    baselineY: 0,
    glyphs: [],
  });

  const [hoveredO, setHoveredO] = useState(null);
  const [isAutoFocusingO, setIsAutoFocusingO] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(10);
  const [phase, setPhase] = useState(isEntered ? 'completed' : 'idle');
  const [fontSizePx, setFontSizePx] = useState(140);

  const measureTypography = useCallback(() => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const wordEl = wordmarkRef.current;
    if (!wordEl) return;

    let candidateSize = Math.min(vw * 0.145, vh * 0.36);
    wordEl.style.fontSize = `${candidateSize}px`;

    const rect = wordEl.getBoundingClientRect();
    const targetWidth = vw * (vw < 640 ? 0.91 : 0.86);
    if (rect.width > 0) {
      candidateSize = candidateSize * (targetWidth / rect.width);
      candidateSize = Math.min(candidateSize, vh * 0.42);
    }
    setFontSizePx(candidateSize);
    wordEl.style.fontSize = `${candidateSize}px`;

    const canvas = maskCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const computed = window.getComputedStyle(wordEl);
    const fontStr = `${computed.fontWeight} ${candidateSize}px ${computed.fontFamily}`;
    ctx.font = fontStr;
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'center';

    const refMetrics = ctx.measureText('O');
    const capAscent = refMetrics.actualBoundingBoxAscent || candidateSize * 0.72;
    const capDescent = refMetrics.actualBoundingBoxDescent || candidateSize * 0.02;

    const wordRect = wordEl.getBoundingClientRect();
    const wordCenterY = wordRect.top + wordRect.height * 0.5;
    const baselineY = wordCenterY + (capAscent - capDescent) * 0.5;

    const glyphs = LETTERS.map((char, idx) => {
      const span = letterRefs.current[idx];
      const spanRect = span ? span.getBoundingClientRect() : wordRect;
      const m = ctx.measureText(char);
      const left = m.actualBoundingBoxLeft || spanRect.width * 0.48;
      const right = m.actualBoundingBoxRight || spanRect.width * 0.48;
      const ascent = m.actualBoundingBoxAscent || capAscent;
      const descent = m.actualBoundingBoxDescent || capDescent;
      const glyphW = left + right;
      const glyphH = ascent + descent;

      const cx = spanRect.left + spanRect.width * 0.5;
      const cy = baselineY - (ascent - descent) * 0.5;

      const innerRx = glyphW * 0.25;
      const innerRy = glyphH * 0.28;
      const outerRx = glyphW * 0.52;
      const outerRy = glyphH * 0.54;

      return {
        char,
        cx,
        cy,
        w: glyphW,
        h: glyphH,
        innerRx,
        innerRy,
        outerRx,
        outerRy,
      };
    });

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(vw * dpr));
    canvas.height = Math.max(1, Math.floor(vh * dpr));

    if (progressRef.current >= 0.95) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = '#F5F0E8';
      ctx.fillRect(0, 0, vw, vh);
    }

    layoutMetricsRef.current = {
      width: vw,
      height: vh,
      dpr,
      font: fontStr,
      baselineY,
      glyphs,
    };
  }, []);

  useEffect(() => {
    measureTypography();
    let mounted = true;
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (mounted) measureTypography();
      });
    }
    const onResize = () => measureTypography();
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      mounted = false;
      window.removeEventListener('resize', onResize);
    };
  }, [measureTypography]);

  useEffect(() => {
    if (!isEntered && phaseRef.current === 'completed') {
      phaseRef.current = 'exiting';
      progressRef.current = 1;
      idleElapsedMsRef.current = 0;
      autoFocusAmountRef.current = 0;
      autoFocusTriggeredRef.current = false;
      lastSecondShownRef.current = 10;
      setIsAutoFocusingO(false);
      setSecondsLeft(10);
      setPhase('exiting');
    }
  }, [isEntered]);

  useEffect(() => {
    if (phase === 'exiting') {
      measureTypography();
    }
  }, [phase, measureTypography]);

  const triggerPortal = useCallback((index = CENTER_O_INDEX) => {
    if (phaseRef.current !== 'idle') return;
    targetIndexRef.current = index;
    phaseRef.current = 'entering';
    setPhase('entering');
  }, []);

  // Main 60 FPS Compositor, 10-Second Auto-Focus Timer & Portal Physics Loop
  useEffect(() => {
    if (phase === 'completed') return undefined;

    const canvas = maskCanvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const introLimitMs = reducedMotion ? 2400 : AUTO_INTRO_MS;
    const autoFocusStartMs = reducedMotion ? 1200 : AUTO_FOCUS_START_MS;
    const transitionDurationMs = reducedMotion ? 550 : 1580;

    let rafId = 0;
    let lastTs = performance.now();
    let pulseClock = 0;

    const render = (now) => {
      const dtMs = Math.min(now - lastTs, 48);
      lastTs = now;
      pulseClock += dtMs * 0.001;

      const currentPhase = phaseRef.current;

      if (currentPhase === 'idle') {
        idleElapsedMsRef.current += dtMs;
        const elapsed = idleElapsedMsRef.current;

        // Update thin progress indicator directly on DOM
        if (progressBarRef.current) {
          const ratio = clamp(elapsed / introLimitMs, 0, 1);
          progressBarRef.current.style.transform = `scaleX(${ratio.toFixed(4)})`;
        }

        // Update visible countdown integer only when second changes
        const sec = Math.max(0, Math.ceil((introLimitMs - elapsed) / 1000));
        if (sec !== lastSecondShownRef.current) {
          lastSecondShownRef.current = sec;
          setSecondsLeft(sec);
        }

        // Smoothly highlight & zoom-focus the center 'O' in final ~3.4s
        if (elapsed >= autoFocusStartMs) {
          const focusP = clamp(
            (elapsed - autoFocusStartMs) / (introLimitMs - autoFocusStartMs),
            0,
            1
          );
          autoFocusAmountRef.current = easeOutCubic(focusP);
          if (!autoFocusTriggeredRef.current) {
            autoFocusTriggeredRef.current = true;
            setIsAutoFocusingO(true);
          }
        } else {
          autoFocusAmountRef.current = 0;
        }

        // Automatically trigger white portal emergence from inside 'O' at 10s
        if (elapsed >= introLimitMs) {
          targetIndexRef.current = CENTER_O_INDEX;
          phaseRef.current = 'entering';
          setPhase('entering');
        }
      } else if (currentPhase === 'entering') {
        progressRef.current = Math.min(1, progressRef.current + dtMs / transitionDurationMs);
        if (progressRef.current >= 1) {
          phaseRef.current = 'completed';
          setPhase('completed');
          if (blurLayerRef.current) blurLayerRef.current.style.opacity = '0';
          onWhiteFillComplete?.();
          return;
        }
      } else if (currentPhase === 'exiting') {
        progressRef.current = Math.max(0, progressRef.current - dtMs / (transitionDurationMs * 0.78));
        if (progressRef.current <= 0) {
          phaseRef.current = 'idle';
          idleElapsedMsRef.current = 0;
          autoFocusAmountRef.current = 0;
          autoFocusTriggeredRef.current = false;
          lastSecondShownRef.current = 10;
          setIsAutoFocusingO(false);
          setSecondsLeft(10);
          setPhase('idle');
          if (blurLayerRef.current) blurLayerRef.current.style.opacity = '0';
          onReplayReady?.();
        }
      }

      // Smoothly interpolate hover energy on each 'O'
      PORTAL_O_INDICES.forEach((idx) => {
        const isAutoTarget = idx === CENTER_O_INDEX ? autoFocusAmountRef.current : 0;
        const hoverTarget = hoveredIndexRef.current === idx && currentPhase === 'idle' ? 1 : 0;
        const target = Math.max(hoverTarget, isAutoTarget);
        hoverAmountsRef.current[idx] += (target - hoverAmountsRef.current[idx]) * 0.14;
      });

      const { width, height, dpr, font, baselineY, glyphs } = layoutMetricsRef.current;
      if (!width || !height || glyphs.length === 0) {
        rafId = requestAnimationFrame(render);
        return;
      }

      const t = progressRef.current;
      const camP = reducedMotion ? t : easeCameraDolly(t);
      const irisP = reducedMotion ? t : easeIrisBloom(clamp((t - 0.03) / 0.84, 0, 1));

      const targetIdx = targetIndexRef.current;
      const targetGlyph = glyphs[targetIdx] || glyphs[CENTER_O_INDEX];
      const ox = targetGlyph.cx;
      const oy = targetGlyph.cy;

      const distToCorner = Math.max(
        Math.hypot(ox, oy),
        Math.hypot(width - ox, oy),
        Math.hypot(ox, height - oy),
        Math.hypot(width - ox, height - oy)
      );
      const maxZoom = Math.max(42, (distToCorner * 1.45) / Math.max(12, targetGlyph.innerRx));

      // Exponential camera dolly scale (subtle zoom anticipation from auto-focus + full portal dive)
      const autoZoomBoost =
        t === 0 && targetIdx === CENTER_O_INDEX ? 1 + autoFocusAmountRef.current * 0.075 : 1;
      const zoom = t <= 0 ? 1 : Math.pow(maxZoom, camP);

      // Peripheral radial depth-of-field blur updated directly on compositor layer
      const blurEl = blurLayerRef.current;
      if (blurEl && !reducedMotion) {
        if (t > 0.02 && t < 0.9) {
          const blurCurve = Math.sin(clamp((t - 0.02) / 0.85, 0, 1) * Math.PI);
          const blurPx = (blurCurve * 8.5).toFixed(2);
          const maskStr = `radial-gradient(circle at ${ox.toFixed(1)}px ${oy.toFixed(1)}px, transparent 14%, rgba(0,0,0,0.65) 42%, black 76%)`;
          blurEl.style.opacity = '1';
          blurEl.style.backdropFilter = `blur(${blurPx}px)`;
          blurEl.style.webkitBackdropFilter = `blur(${blurPx}px)`;
          blurEl.style.maskImage = maskStr;
          blurEl.style.webkitMaskImage = maskStr;
        } else {
          blurEl.style.opacity = '0';
        }
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // 1. Warm Cream (#F5F0E8) editorial paper mask with Soft Beige (#EAE0D2) lighting
      const maskOpacity = t < 0.86 ? 1 : 1 - clamp((t - 0.86) / 0.14, 0, 1);
      if (maskOpacity > 0.005) {
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = `rgba(245, 240, 232, ${maskOpacity.toFixed(4)})`;
        ctx.fillRect(0, 0, width, height);

        if (t < 0.55) {
          const lightAlpha = (1 - t / 0.55) * 0.72 * maskOpacity;
          const paperLighting = ctx.createRadialGradient(
            width * 0.5,
            height * 0.45,
            Math.min(width, height) * 0.18,
            width * 0.5,
            height * 0.5,
            Math.max(width, height) * 0.8
          );
          paperLighting.addColorStop(0, 'rgba(250, 248, 243, 0)');
          paperLighting.addColorStop(1, `rgba(234, 224, 210, ${lightAlpha.toFixed(3)})`);
          ctx.fillStyle = paperLighting;
          ctx.fillRect(0, 0, width, height);
        }

        // 2. Cut out each letter portal ('destination-out') around (ox, oy)
        ctx.globalCompositeOperation = 'destination-out';
        ctx.font = font;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'alphabetic';

        for (let i = 0; i < glyphs.length; i += 1) {
          const g = glyphs[i];
          const isTarget = i === targetIdx;
          const hoverAmt = PORTAL_O_INDICES.has(i) ? hoverAmountsRef.current[i] : 0;

          const outerFade = isTarget ? 1 : 1 - clamp((t - 0.1) / 0.48, 0, 1);
          if (outerFade <= 0.01) continue;

          const radialParallax = isTarget ? 1 : 1 + camP * 0.16;
          const dx = (g.cx - ox) * zoom * radialParallax;
          const dy = (g.cy - oy) * zoom * radialParallax;
          const localScale =
            zoom * (1 + hoverAmt * 0.045) * (isTarget ? autoZoomBoost : 1);

          ctx.save();
          ctx.translate(ox + dx, oy + dy);
          ctx.scale(localScale, localScale);
          ctx.fillStyle = `rgba(0, 0, 0, ${outerFade.toFixed(4)})`;
          ctx.fillText(g.char, 0, baselineY - g.cy);
          ctx.restore();
        }

        // 3. Crisp carved inner edge highlight & 'O' auto-focus portal halo
        ctx.globalCompositeOperation = 'source-over';
        if (t < 0.35) {
          const rimGlobalFade = 1 - t / 0.35;
          for (let i = 0; i < glyphs.length; i += 1) {
            const g = glyphs[i];
            const isO = PORTAL_O_INDICES.has(i);
            const hoverAmt = isO ? hoverAmountsRef.current[i] : 0;
            const breathe = isO ? 0.5 + 0.5 * Math.sin(pulseClock * 2.2 + i) : 0;

            const dx = (g.cx - ox) * zoom;
            const dy = (g.cy - oy) * zoom;
            const localScale =
              zoom * (1 + hoverAmt * 0.045) * (i === targetIdx ? autoZoomBoost : 1);

            ctx.save();
            ctx.translate(ox + dx, oy + dy);
            ctx.scale(localScale, localScale);
            ctx.font = font;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'alphabetic';
            ctx.lineWidth = Math.max(0.6, (1.1 + hoverAmt * 1.4) / localScale);

            if (isO) {
              const strokeAlpha = (0.18 + breathe * 0.12 + hoverAmt * 0.62) * rimGlobalFade;
              // Shift subtly toward Deep Burgundy (#713D45) when auto-focused or hovered
              const r = Math.round(48 + hoverAmt * (113 - 48));
              const gr = Math.round(40 + hoverAmt * (61 - 40));
              const b = Math.round(32 + hoverAmt * (69 - 32));
              ctx.strokeStyle = `rgba(${r}, ${gr}, ${b}, ${strokeAlpha.toFixed(3)})`;
            } else {
              const dimOthers = 1 - autoFocusAmountRef.current * 0.45;
              ctx.strokeStyle = `rgba(48, 40, 32, ${(0.22 * dimOthers * rimGlobalFade).toFixed(3)})`;
            }
            ctx.strokeText(g.char, 0, baselineY - g.cy);
            ctx.restore();
          }
        }
      }

      // 4. Anticipatory warm ivory luminescence inside hovered or auto-focused 'O'
      if (t === 0) {
        PORTAL_O_INDICES.forEach((idx) => {
          const hoverAmt = hoverAmountsRef.current[idx];
          if (hoverAmt > 0.01) {
            const g = glyphs[idx];
            if (!g) return;
            const scaleBoost = idx === CENTER_O_INDEX ? autoZoomBoost : 1;
            const coreR = Math.max(g.innerRx, g.innerRy) * (0.45 + hoverAmt * 0.6) * scaleBoost;
            const glow = ctx.createRadialGradient(g.cx, g.cy, 0, g.cx, g.cy, coreR);
            glow.addColorStop(0, `rgba(250, 248, 243, ${(hoverAmt * 0.68).toFixed(3)})`);
            glow.addColorStop(0.55, `rgba(184, 155, 122, ${(hoverAmt * 0.25).toFixed(3)})`);
            glow.addColorStop(1, 'rgba(245, 240, 232, 0)');
            ctx.fillStyle = glow;
            ctx.beginPath();
            ctx.ellipse(
              g.cx,
              g.cy,
              g.innerRx * 0.98 * scaleBoost,
              g.innerRy * 0.98 * scaleBoost,
              0,
              0,
              Math.PI * 2
            );
            ctx.fill();
          }
        });
      }

      // 5. IVORY-WHITE -> WARM CREAM (#F5F0E8) PORTAL EMERGENCE FROM INSIDE "O"
      if (t > 0.002) {
        const localGrowth =
          irisP < 0.34
            ? 0.06 + (irisP / 0.34) * 0.92
            : 0.98 + Math.pow((irisP - 0.34) / 0.66, 1.55) * 3.4;

        const rxScreen = targetGlyph.innerRx * zoom * localGrowth;
        const ryScreen = targetGlyph.innerRy * zoom * localGrowth;

        // Gradually warm portal color from bright Ivory-White (#FAF8F3) to Warm Cream (#F5F0E8)
        const creamMix = clamp((irisP - 0.32) / 0.56, 0, 1);
        const pr = Math.round(252 + (245 - 252) * creamMix);
        const pg = Math.round(250 + (240 - 250) * creamMix);
        const pb = Math.round(246 + (232 - 246) * creamMix);

        const featherRadius = Math.max(rxScreen, ryScreen) * (1.28 - irisP * 0.14);
        if (featherRadius > 1 && t < 0.96) {
          const corona = ctx.createRadialGradient(
            ox,
            oy,
            Math.max(0.5, Math.min(rxScreen, ryScreen) * 0.82),
            ox,
            oy,
            featherRadius
          );
          corona.addColorStop(0, `rgba(${pr}, ${pg}, ${pb}, 0.96)`);
          corona.addColorStop(0.45, `rgba(234, 224, 210, 0.52)`);
          corona.addColorStop(1, `rgba(245, 240, 232, 0)`);
          ctx.fillStyle = corona;
          ctx.beginPath();
          ctx.arc(ox, oy, featherRadius, 0, Math.PI * 2);
          ctx.fill();
        }

        const morphToCircle = clamp((irisP - 0.36) / 0.45, 0, 1);
        const avgR = Math.max(rxScreen, ryScreen);
        const drawRx = rxScreen + (avgR - rxScreen) * morphToCircle;
        const drawRy = ryScreen + (avgR - ryScreen) * morphToCircle;

        ctx.fillStyle = `rgb(${pr}, ${pg}, ${pb})`;
        ctx.beginPath();
        ctx.ellipse(ox, oy, drawRx, drawRy, 0, 0, Math.PI * 2);
        ctx.fill();

        if (t > 0.88) {
          const lockAlpha = clamp((t - 0.88) / 0.1, 0, 1);
          ctx.fillStyle = `rgba(245, 240, 232, ${lockAlpha.toFixed(4)})`;
          ctx.fillRect(0, 0, width, height);
        }
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [phase, onWhiteFillComplete, onReplayReady]);

  const handlePointerMove = useCallback((e) => {
    pointerRef.current = {
      x: e.clientX / Math.max(1, window.innerWidth),
      y: e.clientY / Math.max(1, window.innerHeight),
    };
  }, []);

  if (phase === 'completed') {
    return null;
  }

  return (
    <div
      className={`portal-stage ${phase !== 'idle' ? 'portal-stage--active' : ''}`}
      onPointerMove={handlePointerMove}
      aria-label="Portfolio interactive entrance"
    >
      {/* Layer 0: Living animated universe seen exclusively through the letter cutouts */}
      <div
        className="portal-backdrop-wrapper"
        style={{
          transform:
            phase === 'entering'
              ? 'scale(1.12)'
              : phase === 'exiting'
                ? 'scale(1.04)'
                : 'scale(1)',
        }}
      >
        <AmbientBackdropCanvas active={phase !== 'completed'} pointerRef={pointerRef} />
      </div>

      {/* Layer 1: Precision Canvas text-mask & emerging white portal plane */}
      <canvas
        ref={maskCanvasRef}
        aria-hidden="true"
        className="portal-mask-canvas"
      />

      {/* Layer 2: GPU radial depth-of-field blur around the target 'O' during zoom */}
      <div
        ref={blurLayerRef}
        aria-hidden="true"
        className="portal-depth-blur"
        style={{ opacity: 0 }}
      />

      {/* Subtle Italian fine-paper grain overlay */}
      <div className="editorial-grain-overlay" aria-hidden="true" />

      {/* Layer 3: Accessible, aligned DOM typography layer & automatic countdown cue */}
      <div className="portal-ui-layer">
        <header className={`portal-top-meta ${phase !== 'idle' ? 'is-fading' : ''}`}>
          <span className="portal-meta-tag">BALAJI A — MACHINE LEARNING &amp; AI</span>
          <span className="portal-meta-tag">PORTFOLIO 2026</span>
        </header>

        <div
          ref={wordmarkRef}
          className="portal-wordmark"
          style={{ fontSize: `${fontSizePx}px` }}
          role="heading"
          aria-level={1}
          aria-label="PORTFOLIO"
        >
          {LETTERS.map((char, idx) => {
            const isPortalO = PORTAL_O_INDICES.has(idx);
            if (!isPortalO) {
              return (
                <span
                  key={`${char}-${idx}`}
                  ref={(el) => {
                    letterRefs.current[idx] = el;
                  }}
                  aria-hidden="true"
                  className="portal-letter portal-letter--static"
                >
                  {char}
                </span>
              );
            }

            const isHovered = hoveredO === idx;
            const isFocusedAuto = isAutoFocusingO && idx === CENTER_O_INDEX;
            return (
              <button
                key={`${char}-${idx}`}
                ref={(el) => {
                  letterRefs.current[idx] = el;
                }}
                type="button"
                className={`portal-letter portal-letter--o ${isHovered ? 'is-hovered' : ''} ${isFocusedAuto ? 'is-autofocused' : ''}`}
                aria-label={`Enter Balaji A portfolio through letter O (${idx === 1 ? 'first' : idx === 5 ? 'center' : 'final'})`}
                disabled={phase !== 'idle'}
                onMouseEnter={() => {
                  hoveredIndexRef.current = idx;
                  setHoveredO(idx);
                }}
                onMouseLeave={() => {
                  if (hoveredIndexRef.current === idx) {
                    hoveredIndexRef.current = null;
                  }
                  setHoveredO((prev) => (prev === idx ? null : prev));
                }}
                onFocus={() => {
                  hoveredIndexRef.current = idx;
                  triggerPortal(idx);
                }}
                onClick={() => triggerPortal(idx)}
              >
                {char}
              </button>
            );
          })}
        </div>

        <footer className={`portal-bottom-cue ${phase !== 'idle' ? 'is-fading' : ''}`}>
          <div className="portal-cue-wrap">
            <div className="portal-cue-pill">
              <span className="portal-cue-dot" aria-hidden="true" />
              <span>
                {isAutoFocusingO
                  ? 'Focusing portal “O” — entering automatically...'
                  : `Auto-entering through “O” in ${secondsLeft}s · or click any “O”`}
              </span>
            </div>
            <div className="portal-progress-track" aria-hidden="true">
              <div ref={progressBarRef} className="portal-progress-fill" />
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
