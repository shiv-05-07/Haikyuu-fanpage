'use client';

import { useState, useEffect, useRef, useSyncExternalStore } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'motion/react';

/**
 * Unified Editorial Motion Tokens
 * Every curve and duration is tuned for snappy, effortless settling
 * using GPU-composited properties (transform & opacity) only.
 */
export const MOTION_TOKENS = {
  ease: {
    editorial: [0.22, 1, 0.36, 1],
    cinematic: [0.16, 1, 0.3, 1],
    snappy: [0.2, 0, 0, 1],
  },
  duration: {
    fast: 0.2,
    base: 0.5,
    slow: 0.68,
    heading: 0.62,
  },
  stagger: {
    tight: 0.04,
    card: 0.06,
    block: 0.09,
  },
  observer: {
    entryThreshold: 0.08,
  },
};

function subscribeReducedMotion(callback) {
  if (typeof window === 'undefined' || !window.matchMedia) return () => {};
  const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
  mql.addEventListener('change', callback);
  return () => mql.removeEventListener('change', callback);
}

function getReducedMotionSnapshot() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function getReducedMotionServerSnapshot() {
  return false;
}

export function usePrefersReducedMotion() {
  return useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );
}

function subscribeFinePointer(callback) {
  if (typeof window === 'undefined' || !window.matchMedia) return () => {};
  const mql = window.matchMedia('(hover: hover) and (pointer: fine)');
  mql.addEventListener('change', callback);
  return () => mql.removeEventListener('change', callback);
}

function getFinePointerSnapshot() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
}

function getFinePointerServerSnapshot() {
  return false;
}

export function useHasFinePointer() {
  return useSyncExternalStore(
    subscribeFinePointer,
    getFinePointerSnapshot,
    getFinePointerServerSnapshot
  );
}

function subscribeCompactViewport(callback) {
  if (typeof window === 'undefined' || !window.matchMedia) return () => {};
  const mql = window.matchMedia('(max-width: 767px)');
  mql.addEventListener('change', callback);
  return () => mql.removeEventListener('change', callback);
}

function getCompactViewportSnapshot() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(max-width: 767px)').matches;
}

function getCompactViewportServerSnapshot() {
  return false;
}

export function useIsCompactViewport() {
  return useSyncExternalStore(
    subscribeCompactViewport,
    getCompactViewportSnapshot,
    getCompactViewportServerSnapshot
  );
}

/**
 * Repeatable intersection observer tuned for smooth 60fps mobile & laptop scrolling.
 * - Defaults to visible so SSR & first paint never leave blank holes.
 * - Resets only once completely off-screen (no flickering near viewport edges).
 * - Optional `once: true` keeps elements visible permanently after first entry.
 */
export function useRepeatableInView({
  entryThreshold = MOTION_TOKENS.observer.entryThreshold,
  disabled = false,
  once = false,
} = {}) {
  const elementRef = useRef(null);
  const [isVisible, setIsVisible] = useState(true);
  const isVisibleRef = useRef(true);
  const hasEnteredRef = useRef(false);

  useEffect(() => {
    const node = elementRef.current;
    if (disabled || !node) {
      isVisibleRef.current = true;
      return;
    }

    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) {
      isVisibleRef.current = true;
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;

        const vh = window.innerHeight || document.documentElement.clientHeight;
        const h = entry.boundingClientRect.height || 1;
        const effectiveEntry =
          h > vh * 0.75
            ? Math.min(entryThreshold, (vh * 0.1) / h)
            : entryThreshold;

        if (!entry.isIntersecting || entry.intersectionRatio <= 0) {
          if (once && hasEnteredRef.current) return;
          if (isVisibleRef.current) {
            isVisibleRef.current = false;
            setIsVisible(false);
          }
        } else if (entry.intersectionRatio >= effectiveEntry) {
          hasEnteredRef.current = true;
          if (!isVisibleRef.current) {
            isVisibleRef.current = true;
            setIsVisible(true);
          }
          if (once) observer.disconnect();
        }
      },
      {
        threshold: [0, 0.02, 0.04, 0.08, 0.15, 0.3],
        rootMargin: '80px 0px 80px 0px',
      }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [entryThreshold, disabled, once]);

  return { ref: elementRef, isVisible: disabled ? true : isVisible };
}

/**
 * ScrollProgressBar — Ultra-thin GPU-composited reading rail fixed beneath the navbar.
 */
export function ScrollProgressBar() {
  const prefersReducedMotion = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  });

  if (prefersReducedMotion) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: '0% 50%' }}
      className="pointer-events-none absolute bottom-[-1px] left-0 right-0 h-[2px] bg-[var(--accent-primary)] z-50"
    />
  );
}

/**
 * ScrollReveal — Fast, GPU-only scroll entrance wrapper.
 * Only animates transform and opacity for locked 60fps mobile scrolling.
 */
export function ScrollReveal({
  children,
  as = 'div',
  variant = 'fade-up',
  delay = 0,
  duration = MOTION_TOKENS.duration.base,
  entryThreshold = MOTION_TOKENS.observer.entryThreshold,
  className = '',
  style,
  ...rest
}) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const { ref, isVisible } = useRepeatableInView({
    entryThreshold,
    disabled: prefersReducedMotion,
  });

  const MotionTag = motion[as] || motion.div;

  if (prefersReducedMotion) {
    const StaticTag = as;
    return (
      <StaticTag ref={ref} className={className} style={style} {...rest}>
        {children}
      </StaticTag>
    );
  }

  const variantsMap = {
    'fade-up': {
      hidden: { opacity: 0, y: 18 },
      visible: { opacity: 1, y: 0 },
    },
    'fade-left': {
      hidden: { opacity: 0, x: -20 },
      visible: { opacity: 1, x: 0 },
    },
    'fade-right': {
      hidden: { opacity: 0, x: 20 },
      visible: { opacity: 1, x: 0 },
    },
    'scale-up': {
      hidden: { opacity: 0, scale: 0.965, y: 12 },
      visible: { opacity: 1, scale: 1, y: 0 },
    },
    'clip-reveal': {
      hidden: { opacity: 0, scale: 0.975, y: 16 },
      visible: { opacity: 1, scale: 1, y: 0 },
    },
    eyebrow: {
      hidden: { opacity: 0, y: 8 },
      visible: { opacity: 1, y: 0 },
    },
  };

  const activeVariant = variantsMap[variant] || variantsMap['fade-up'];

  return (
    <MotionTag
      ref={ref}
      initial={false}
      animate={isVisible ? activeVariant.visible : activeVariant.hidden}
      transition={{
        duration,
        delay: isVisible ? Math.min(delay, 0.24) : 0,
        ease: MOTION_TOKENS.ease.editorial,
      }}
      className={className}
      style={style}
      {...rest}
    >
      {children}
    </MotionTag>
  );
}

/**
 * HeadingReveal — Editorial display headline pairing bold geometric sans
 * with an italic Fraunces serif accent word. Smooth GPU baseline rise
 * (no fragile clipping of descenders or wrapped lines).
 */
export function HeadingReveal({
  as = 'h2',
  primaryText,
  accentText,
  trailingText = '',
  className = '',
  accentClassName = 'font-serif-accent font-normal text-[var(--accent-primary)] pr-[0.04em]',
  delay = 0,
  alwaysVisible = false,
}) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const { ref, isVisible: inViewVisible } = useRepeatableInView({
    entryThreshold: 0.08,
    disabled: prefersReducedMotion || alwaysVisible,
  });

  const isVisible = alwaysVisible || inViewVisible;
  const MotionHeading = motion[as] || motion.h2;

  if (prefersReducedMotion) {
    const StaticHeading = as;
    return (
      <StaticHeading ref={ref} className={className}>
        {primaryText}{' '}
        {accentText && <span className={accentClassName}>{accentText}</span>}
        {trailingText ? ` ${trailingText}` : ''}
      </StaticHeading>
    );
  }

  return (
    <MotionHeading
      ref={ref}
      initial={alwaysVisible ? { opacity: 0, y: 20 } : false}
      animate={
        isVisible ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }
      }
      transition={{
        duration: MOTION_TOKENS.duration.heading,
        delay: isVisible ? Math.min(delay, 0.18) : 0,
        ease: MOTION_TOKENS.ease.editorial,
      }}
      className={className}
    >
      <span>{primaryText}</span>
      {accentText && (
        <>
          {' '}
          <motion.span
            initial={alwaysVisible ? { opacity: 0, y: 14 } : false}
            animate={
              isVisible ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }
            }
            transition={{
              duration: 0.56,
              delay: isVisible ? Math.min(delay, 0.18) + 0.08 : 0,
              ease: MOTION_TOKENS.ease.editorial,
            }}
            className={`inline-block ${accentClassName}`}
          >
            {accentText}
          </motion.span>
        </>
      )}
      {trailingText ? <span> {trailingText}</span> : null}
    </MotionHeading>
  );
}

/**
 * LeadTextReveal — Smooth cohesive prose entrance (single GPU layer, zero jank on mobile).
 */
export function LeadTextReveal({
  text,
  className = '',
  delay = 0.06,
}) {
  return (
    <ScrollReveal
      as="p"
      variant="fade-up"
      delay={delay}
      duration={0.54}
      className={className}
    >
      {text}
    </ScrollReveal>
  );
}

/**
 * ParallaxElement — Subtle compositor-only scroll parallax for editorial imagery.
 */
export function ParallaxElement({
  children,
  offset = 14,
  className = '',
}) {
  const ref = useRef(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const y = useTransform(scrollYProgress, [0, 1], [offset, -offset]);

  if (prefersReducedMotion) {
    return (
      <div ref={ref} className={className}>
        {children}
      </div>
    );
  }

  return (
    <motion.div ref={ref} style={{ y }} className={className}>
      {children}
    </motion.div>
  );
}

/**
 * EditorialMarquee — Restrained continuous typographic divider ribbon (pauses on hover).
 */
export function EditorialMarquee({
  items = [
    'Karasuno High',
    'Fly High',
    'The Freak Quick',
    'Battle of the Garbage Dump',
    'Spring High Nationals',
    'Six Printed Memories',
  ],
}) {
  const content = items.map((label, i) => (
    <span key={`${label}-${i}`} className="inline-flex items-center gap-6 pr-6">
      <span className="text-xs sm:text-[13px] font-medium tracking-[0.14em] uppercase text-[var(--text-secondary)]">
        {label}
      </span>
      <span
        aria-hidden="true"
        className="font-serif-accent text-base text-[var(--accent-primary)]"
      >
        /
      </span>
    </span>
  ));

  return (
    <div
      aria-hidden="true"
      className="editorial-marquee w-full overflow-hidden py-3.5 bg-[var(--bg-canvas-alt)] theme-border-b select-none"
    >
      <div className="editorial-marquee-track">
        <div className="flex items-center whitespace-nowrap">{content}</div>
        <div className="flex items-center whitespace-nowrap">{content}</div>
      </div>
    </div>
  );
}

/**
 * DepthLayer — Stage 1/2 scroll-linked GPU parallax primitive (`translate3d` + optional `scale`).
 * Safe under `prefers-reduced-motion` (renders a plain static wrapper with zero scroll binding).
 */
export function DepthLayer({
  children,
  offset = 24,
  speed = 1,
  axis = 'y',
  range,
  scaleRange,
  scrollOffset = ['start end', 'end start'],
  className = '',
  style,
  as = 'div',
}) {
  const ref = useRef(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const distance = offset * speed;
  const outputRange = Array.isArray(range) && range.length === 2
    ? range
    : [distance, -distance];
  const isStatic = outputRange[0] === 0 && outputRange[1] === 0 && !scaleRange;

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: scrollOffset,
  });

  const delta = useTransform(scrollYProgress, [0, 1], outputRange);
  const scaleValue = useTransform(
    scrollYProgress,
    [0, 1],
    scaleRange || [1, 1]
  );

  const transformStyle = {
    ...(axis === 'x' ? { x: delta } : { y: delta }),
    ...(scaleRange ? { scale: scaleValue } : null),
  };

  if (prefersReducedMotion || isStatic) {
    const StaticTag = as;
    return (
      <StaticTag ref={ref} className={className} style={style}>
        {children}
      </StaticTag>
    );
  }

  const MotionTag = motion[as] || motion.div;
  return (
    <MotionTag
      ref={ref}
      className={`depth-layer ${className}`}
      style={{ ...style, ...transformStyle }}
    >
      {children}
    </MotionTag>
  );
}

/**
 * ScrollProgressSpine — Reusable scroll-scrubbed vertical progress line (`scaleY` from top).
 * Renders statically filled at `scaleY: 1` under `prefers-reduced-motion: reduce`.
 */
export function ScrollProgressSpine({
  targetRef,
  offset = ['start 72%', 'end 30%'],
  showCaps = false,
  className = '',
  trackClassName = 'bg-[var(--spine-track,var(--border-subtle))]',
  fillClassName = 'bg-[var(--accent-primary)]',
}) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll({
    target: targetRef,
    offset,
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });
  const scaleY = useTransform(smoothProgress, [0, 1], [0.02, 1]);

  return (
    <div aria-hidden="true" className={`pointer-events-none ${className}`}>
      {showCaps && (
        <span className="absolute top-0 -left-[4px] w-[9px] h-px bg-[var(--border-strong)]" />
      )}
      <div className={`absolute inset-0 ${trackClassName}`} />
      <motion.div
        style={{
          scaleY: prefersReducedMotion ? 1 : scaleY,
          transformOrigin: 'top',
          willChange: prefersReducedMotion ? 'auto' : 'transform',
        }}
        className={`absolute inset-y-0 left-[-0.5px] w-[2px] rounded-full ${fillClassName}`}
      />
      {showCaps && (
        <span className="absolute bottom-0 -left-[4px] w-[9px] h-px bg-[var(--border-strong)]" />
      )}
    </div>
  );
}

const MASK_CLIP_HIDDEN = {
  up: 'inset(100% 0% 0% 0%)',
  down: 'inset(0% 0% 100% 0%)',
  left: 'inset(0% 100% 0% 0%)',
  right: 'inset(0% 0% 0% 100%)',
};

const MASK_OFFSET_HIDDEN = {
  up: { y: 18, x: 0 },
  down: { y: -18, x: 0 },
  left: { x: -18, y: 0 },
  right: { x: 18, y: 0 },
};

/**
 * MaskReveal — Editorial `clip-path` + `transform` reveal primitive for headlines and artwork frames.
 * Attaches the IntersectionObserver ref to an unclipped, untransformed outer wrapper so
 * `clip-path: inset(...)` never collapses the observed intersection rectangle to 0x0.
 * Supports optional `once` and `settleScale` (e.g. `[1.04, 1]`) for crisp inner-image settling.
 * Renders immediately visible under `prefers-reduced-motion`.
 */
export function MaskReveal({
  children,
  as = 'div',
  direction = 'up',
  delay = 0,
  duration = 0.62,
  revealKey,
  immediate = false,
  once = false,
  settleScale,
  className = '',
  style,
}) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const { ref, isVisible: inViewVisible } = useRepeatableInView({
    entryThreshold: 0.02,
    disabled: prefersReducedMotion || immediate,
    once,
  });

  const isVisible = immediate || inViewVisible;
  const hiddenClip = MASK_CLIP_HIDDEN[direction] || MASK_CLIP_HIDDEN.up;
  const hiddenOffset = MASK_OFFSET_HIDDEN[direction] || MASK_OFFSET_HIDDEN.up;

  if (prefersReducedMotion) {
    const StaticTag = as;
    return (
      <StaticTag ref={ref} className={className} style={style}>
        {children}
      </StaticTag>
    );
  }

  const MotionTag = motion[as] || motion.div;
  const hasSettleScale = Array.isArray(settleScale) && settleScale.length === 2;
  const transition = {
    duration,
    delay: isVisible ? Math.min(delay, 0.25) : 0,
    ease: MOTION_TOKENS.ease.cinematic,
  };

  return (
    <div ref={ref} className={className} style={style}>
      <MotionTag
        key={revealKey}
        initial={immediate ? { clipPath: hiddenClip, opacity: 0.4, ...hiddenOffset } : false}
        animate={
          isVisible
            ? { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1, x: 0, y: 0 }
            : { clipPath: hiddenClip, opacity: 0.35, ...hiddenOffset }
        }
        transition={transition}
        style={{ willChange: 'clip-path, transform, opacity' }}
        className="w-full h-full flex items-center justify-center"
      >
        {hasSettleScale ? (
          <motion.div
            initial={false}
            animate={{ scale: isVisible ? settleScale[1] : settleScale[0] }}
            transition={{ ...transition, duration: duration + 0.14 }}
            style={{ willChange: 'transform' }}
            className="w-full h-full flex items-center justify-center"
          >
            {children}
          </motion.div>
        ) : (
          children
        )}
      </MotionTag>
    </div>
  );
}

/**
 * Build an organic undulating liquid wave SVG path spanning viewBox (0 0 1000 1000).
 * edgeY: vertical baseline of the wave crest (0 = top edge, 1000 = bottom edge).
 * amp: vertical crest amplitude (0 = flat).
 * phase: horizontal phase shift in radians.
 * fillFrom: 'bottom' fills from crest downward to y=1160; 'top' fills from crest upward to y=-160.
 */
function buildWavePath(edgeY, amp, phase, fillFrom = 'bottom') {
  const segments = 24;
  const sampleY = (t) =>
    edgeY +
    Math.sin(t * Math.PI * 2 + phase) * amp +
    Math.sin(t * Math.PI * 3.5 - phase * 0.72) * (amp * 0.34) +
    Math.cos(t * Math.PI * 5 + phase * 1.15) * (amp * 0.12);

  let curve = `M 0 ${sampleY(0).toFixed(1)}`;
  for (let i = 1; i <= segments; i += 1) {
    const t = i / segments;
    const x = (t * 1000).toFixed(1);
    const y = sampleY(t).toFixed(1);
    curve += ` L ${x} ${y}`;
  }

  if (fillFrom === 'top') {
    return `${curve} L 1000 -160 L 0 -160 Z`;
  }
  return `${curve} L 1000 1160 L 0 1160 Z`;
}

/**
 * Evaluate cubic-bezier(p1x, p1y, p2x, p2y) cleanly using Newton-Raphson refinement
 * so the curtain matches `cubic-bezier(0.22, 1, 0.36, 1)` smoothly frame by frame.
 */
function createCubicBezier(p1x, p1y, p2x, p2y) {
  const cx = 3 * p1x;
  const bx = 3 * (p2x - p1x) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * p1y;
  const by = 3 * (p2y - p1y) - cy;
  const ay = 1 - cy - by;

  const sampleX = (t) => ((ax * t + bx) * t + cx) * t;
  const sampleY = (t) => ((ay * t + by) * t + cy) * t;
  const sampleDerivX = (t) => (3 * ax * t + 2 * bx) * t + cx;

  return (x) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 6; i += 1) {
      const err = sampleX(t) - x;
      if (Math.abs(err) < 1e-4) break;
      const d = sampleDerivX(t);
      if (Math.abs(d) < 1e-5) break;
      t -= err / d;
    }
    return sampleY(Math.max(0, Math.min(1, t)));
  };
}

// Flood-in: weighty, decisive sweep gliding cleanly into full coverage.
const easeFloodIn = createCubicBezier(0.22, 1, 0.36, 1);
// Recede-out: silky decelerating exit revealing the newly focused stage.
const easeRecedeOut = createCubicBezier(0.32, 0.04, 0.2, 1);

const CURTAIN_SOLID_RECT = 'M 0 -160 L 1000 -160 L 1000 1160 L 0 1160 Z';
const CURTAIN_FLOOD_END = 0.46;
const CURTAIN_SWAP_POINT = 0.49;
const CURTAIN_PLATEAU_END = 0.56;

/**
 * StageCurtain — Reusable bounded-stage animated SVG wave/curtain overlay (zero WebGL).
 * Sequence (default ~1180ms):
 *   1. Flood in (0% -> 46%, ~543ms): Weighty upward wave sweeps to cover 100% of the stage.
 *   2. Peak hold & atomic swap (46% -> 56%, ~118ms): Brief pause at full coverage while
 *      `onMidpoint()` swaps artwork, ambient orbs, watermark, and copy underneath.
 *   3. Recede out (56% -> 100%, ~519ms): Silky decelerating exit revealing the new stage.
 * Rapid-click resilient: seamlessly retargets color/callback & accelerates when interrupted
 * instead of freezing, queuing a sluggish backlog, or leaving the wave stuck over the stage.
 */
export function StageCurtain({
  triggerId = 0,
  color = 'var(--accent-primary)',
  secondaryColor = 'var(--bg-media)',
  durationMs = 1180,
  onMidpoint,
  onComplete,
  className = '',
}) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const overlayRef = useRef(null);
  const mainPathRef = useRef(null);
  const leadPathRef = useRef(null);

  const rafRef = useRef(null);
  const midpointFiredRef = useRef(false);
  const activeColorRef = useRef(color);
  const activeSecondaryRef = useRef(secondaryColor);
  const onMidpointRef = useRef(onMidpoint);
  const onCompleteRef = useRef(onComplete);
  const lastTriggerRef = useRef(triggerId);
  const progressRef = useRef(0);
  const runningRef = useRef(false);
  const speedRef = useRef(1);
  const lastFrameRef = useRef(0);

  useEffect(() => {
    onMidpointRef.current = onMidpoint;
    onCompleteRef.current = onComplete;
  });

  useEffect(() => {
    activeColorRef.current = color;
    activeSecondaryRef.current = secondaryColor;
    if (mainPathRef.current) mainPathRef.current.setAttribute('fill', color);
    if (leadPathRef.current) leadPathRef.current.setAttribute('fill', secondaryColor);
  }, [color, secondaryColor]);

  useEffect(() => {
    // Ignore initial mount (triggerId === 0) or unchanged trigger
    if (!triggerId || triggerId === lastTriggerRef.current) return undefined;
    lastTriggerRef.current = triggerId;

    // Under reduced motion, swap cleanly without running the wave sweep.
    if (prefersReducedMotion) {
      onMidpointRef.current?.();
      onCompleteRef.current?.();
      return undefined;
    }

    const overlay = overlayRef.current;
    const mainPath = mainPathRef.current;
    const leadPath = leadPathRef.current;
    if (!overlay || !mainPath || !leadPath) {
      onMidpointRef.current?.();
      onCompleteRef.current?.();
      return undefined;
    }

    const applyFrame = (p) => {
      // Phase 1 (0 -> 0.46): weighty upward flood from bottom edge with prominent organic crest
      if (p < CURTAIN_FLOOD_END) {
        const localT = p / CURTAIN_FLOOD_END;
        const eased = easeFloodIn(localT);
        const edgeY = 1140 - eased * 1290;
        const waveEnv = Math.sin(localT * Math.PI);
        const amp = waveEnv * 92;
        const phase = localT * 3.4;
        const leadY = edgeY - waveEnv * 68;
        mainPath.setAttribute('d', buildWavePath(edgeY, amp, phase, 'bottom'));
        leadPath.setAttribute('d', buildWavePath(leadY, amp * 1.16, phase + 1.05, 'bottom'));
        return;
      }

      // Phase 2 (0.46 -> 0.56): intentional solid peak hold for atomic zero-flicker swap
      if (p <= CURTAIN_PLATEAU_END) {
        mainPath.setAttribute('d', CURTAIN_SOLID_RECT);
        leadPath.setAttribute('d', CURTAIN_SOLID_RECT);
        return;
      }

      // Phase 3 (0.56 -> 1.0): silky decelerating recede upward off the top edge
      const localT = (p - CURTAIN_PLATEAU_END) / (1 - CURTAIN_PLATEAU_END);
      const eased = easeRecedeOut(localT);
      const edgeY = 1140 - eased * 1290;
      const waveEnv = Math.sin(localT * Math.PI);
      const amp = waveEnv * 84;
      const phase = 3.4 + localT * 3.2;
      const leadY = edgeY + waveEnv * 58;
      mainPath.setAttribute('d', buildWavePath(edgeY, amp, phase, 'top'));
      leadPath.setAttribute('d', buildWavePath(leadY, amp * 1.14, phase - 0.85, 'top'));
    };

    // Rapid-click resilience:
    // Case A: Already mid-flood before atomic swap — recolor immediately & gently accelerate to peak.
    if (runningRef.current && progressRef.current < CURTAIN_SWAP_POINT) {
      mainPath.setAttribute('fill', activeColorRef.current);
      leadPath.setAttribute('fill', activeSecondaryRef.current);
      speedRef.current = Math.max(speedRef.current, 1.38);
      return undefined;
    }

    // Case B: Still inside the solid peak hold (zero-flicker window) — swap immediately & hold briefly!
    if (runningRef.current && progressRef.current <= CURTAIN_PLATEAU_END) {
      mainPath.setAttribute('fill', activeColorRef.current);
      leadPath.setAttribute('fill', activeSecondaryRef.current);
      progressRef.current = CURTAIN_SWAP_POINT;
      midpointFiredRef.current = true;
      speedRef.current = Math.max(speedRef.current, 1.28);
      onMidpointRef.current?.();
      return undefined;
    }

    // Case C: Idle or already receding out — start a fresh, responsive sweep cleanly.
    const wasReceding = runningRef.current && progressRef.current > CURTAIN_PLATEAU_END;
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    midpointFiredRef.current = false;
    runningRef.current = true;
    progressRef.current = 0;
    speedRef.current = wasReceding ? 1.48 : 1;
    lastFrameRef.current = performance.now();

    mainPath.setAttribute('fill', activeColorRef.current);
    leadPath.setAttribute('fill', activeSecondaryRef.current);
    overlay.style.visibility = 'visible';
    overlay.style.opacity = '1';
    applyFrame(0);

    const tick = (now) => {
      const dt = Math.min(64, Math.max(0, now - lastFrameRef.current));
      lastFrameRef.current = now;
      const p = Math.min(1, progressRef.current + (dt * speedRef.current) / durationMs);
      progressRef.current = p;

      applyFrame(p);

      if (p >= CURTAIN_SWAP_POINT && !midpointFiredRef.current) {
        midpointFiredRef.current = true;
        onMidpointRef.current?.();
      }

      if (p < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
        runningRef.current = false;
        progressRef.current = 0;
        speedRef.current = 1;
        overlay.style.visibility = 'hidden';
        overlay.style.opacity = '0';
        onCompleteRef.current?.();
      }
    };

    rafRef.current = requestAnimationFrame(tick);
    return undefined;
  }, [triggerId, durationMs, prefersReducedMotion]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      runningRef.current = false;
      speedRef.current = 1;
    };
  }, []);

  return (
    <div
      ref={overlayRef}
      aria-hidden="true"
      style={{ visibility: 'hidden', opacity: 0, transform: 'translate3d(0,0,0)' }}
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      <svg
        viewBox="0 0 1000 1000"
        preserveAspectRatio="none"
        className="w-full h-full block"
      >
        <path ref={leadPathRef} fill={secondaryColor} d="" />
        <path ref={mainPathRef} fill={color} d="" />
      </svg>
    </div>
  );
}
