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

/**
 * Repeatable intersection observer tuned for smooth 60fps mobile & laptop scrolling.
 * - Defaults to visible so SSR & first paint never leave blank holes.
 * - Resets only once completely off-screen (no flickering near viewport edges).
 */
export function useRepeatableInView({
  entryThreshold = MOTION_TOKENS.observer.entryThreshold,
  disabled = false,
} = {}) {
  const elementRef = useRef(null);
  const [isVisible, setIsVisible] = useState(true);
  const isVisibleRef = useRef(true);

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
          if (isVisibleRef.current) {
            isVisibleRef.current = false;
            setIsVisible(false);
          }
        } else if (entry.intersectionRatio >= effectiveEntry) {
          if (!isVisibleRef.current) {
            isVisibleRef.current = true;
            setIsVisible(true);
          }
        }
      },
      {
        threshold: [0, 0.04, 0.08, 0.15, 0.3],
        rootMargin: '80px 0px 80px 0px',
      }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [entryThreshold, disabled]);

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
