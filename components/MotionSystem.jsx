'use client';

import { useState, useEffect, useRef, useSyncExternalStore } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';

/**
 * Centralized Motion Design Tokens
 */
export const MOTION_TOKENS = {
  ease: {
    cinematic: [0.16, 1, 0.3, 1],
    smooth: [0.22, 1, 0.36, 1],
    snappy: [0.25, 1, 0.5, 1],
  },
  duration: {
    fast: 0.25,
    base: 0.55,
    slow: 0.78,
    heading: 0.72,
  },
  stagger: {
    tight: 0.05,
    card: 0.07,
    block: 0.1,
  },
  observer: {
    entryThreshold: 0.15,
    exitThreshold: 0,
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

/**
 * Hook to detect prefers-reduced-motion safely with SSR & hydration support.
 */
export function usePrefersReducedMotion() {
  return useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );
}

/**
 * Global Repeatable Scroll-Animation Hook with Asymmetric Intersection Rules:
 * - Enters (`isVisible = true`) when >= entryThreshold (~15%) of the element is visible
 *   (or adapted if the element is taller than 85% of the viewport).
 * - Resets (`isVisible = false`) ONLY when the element leaves the viewport completely
 *   (intersectionRatio === 0 / not intersecting at all).
 * - Never flickers at the boundary because partial visibility (< 15% while still intersecting)
 *   maintains the current state rather than resetting.
 * - Includes failure-safety fallback if IntersectionObserver is unavailable.
 */
export function useRepeatableInView({
  entryThreshold = MOTION_TOKENS.observer.entryThreshold,
  disabled = false,
} = {}) {
  const elementRef = useRef(null);
  // Default to true on initial render so content is never permanently hidden if JS fails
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

        const currentVh = window.innerHeight || document.documentElement.clientHeight;
        const targetHeight = entry.boundingClientRect.height || 1;
        const effectiveEntry =
          targetHeight > currentVh * 0.8
            ? Math.min(entryThreshold, (currentVh * 0.15) / targetHeight)
            : entryThreshold;

        if (!entry.isIntersecting || entry.intersectionRatio <= 0) {
          // Reset ONLY when 100% outside the viewport
          if (isVisibleRef.current) {
            isVisibleRef.current = false;
            setIsVisible(false);
          }
        } else if (entry.intersectionRatio >= effectiveEntry) {
          // Trigger entrance when >= 15% visible
          if (!isVisibleRef.current) {
            isVisibleRef.current = true;
            setIsVisible(true);
          }
        }
      },
      {
        threshold: [0, 0.05, 0.1, 0.15, 0.25, 0.5],
        rootMargin: '0px',
      }
    );

    observer.observe(node);

    return () => {
      observer.disconnect();
    };
  }, [entryThreshold, disabled]);

  return { ref: elementRef, isVisible: disabled ? true : isVisible };
}

/**
 * ScrollReveal — Reusable repeatable scroll-triggered animation wrapper.
 * Supports variants: 'fade-up', 'fade-left', 'fade-right', 'scale-up', 'clip-reveal', 'eyebrow'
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
      hidden: { opacity: 0, y: 24 },
      visible: { opacity: 1, y: 0 },
    },
    'fade-left': {
      hidden: { opacity: 0, x: -26 },
      visible: { opacity: 1, x: 0 },
    },
    'fade-right': {
      hidden: { opacity: 0, x: 26 },
      visible: { opacity: 1, x: 0 },
    },
    'scale-up': {
      hidden: { opacity: 0, scale: 0.94, y: 16 },
      visible: { opacity: 1, scale: 1, y: 0 },
    },
    'clip-reveal': {
      hidden: {
        opacity: 0,
        scale: 0.97,
        clipPath: 'inset(6% 6% 6% 6% round 12px)',
      },
      visible: {
        opacity: 1,
        scale: 1,
        clipPath: 'inset(0% 0% 0% 0% round 12px)',
      },
    },
    eyebrow: {
      hidden: { opacity: 0, y: 12 },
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
        delay: isVisible ? delay : 0,
        ease: MOTION_TOKENS.ease.cinematic,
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
 * HeadingReveal — Safe responsive left-to-right text reveal for primary section & hero headings.
 * - Preserves natural responsive word wrapping on mobile and desktop (no fragile word-splitting blocks).
 * - Reveals primary text smoothly from left to right via clip-path + subtle upward motion.
 * - Reveals the Karasuno orange accent span slightly after the primary text.
 * - Repeats cleanly when leaving and re-entering the viewport.
 */
export function HeadingReveal({
  as = 'h2',
  primaryText,
  accentText,
  trailingText = '',
  className = '',
  accentClassName = 'text-[#F26A21]',
  delay = 0,
  alwaysVisible = false,
}) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const { ref, isVisible: inViewVisible } = useRepeatableInView({
    entryThreshold: 0.15,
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
      initial={false}
      animate={
        isVisible
          ? {
              opacity: 1,
              y: 0,
              clipPath: 'inset(-10% -5% -15% -5%)',
            }
          : {
              opacity: 0,
              y: 22,
              clipPath: 'inset(-10% 100% -15% -5%)',
            }
      }
      transition={{
        duration: MOTION_TOKENS.duration.heading,
        delay: isVisible ? delay : 0,
        ease: MOTION_TOKENS.ease.cinematic,
      }}
      className={className}
    >
      <span>{primaryText}</span>
      {accentText && (
        <>
          {' '}
          <motion.span
            initial={false}
            animate={
              isVisible
                ? {
                    opacity: 1,
                    y: 0,
                    clipPath: 'inset(-10% -5% -15% -5%)',
                  }
                : {
                    opacity: 0,
                    y: 12,
                    clipPath: 'inset(-10% 100% -15% -5%)',
                  }
            }
            transition={{
              duration: 0.65,
              delay: isVisible ? delay + 0.16 : 0,
              ease: MOTION_TOKENS.ease.cinematic,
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
 * LeadTextReveal — Selective word-by-word or smooth upward reveal for section descriptions.
 * Uses natural inline spans with spaces outside so responsive browser wrapping and text selection
 * work natively on all screen widths.
 */
export function LeadTextReveal({
  text,
  className = '',
  delay = 0.08,
  wordByWord = true,
}) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const { ref, isVisible } = useRepeatableInView({
    entryThreshold: 0.15,
    disabled: prefersReducedMotion,
  });

  if (prefersReducedMotion || !wordByWord) {
    return (
      <ScrollReveal as="p" variant="fade-up" delay={delay} className={className}>
        {text}
      </ScrollReveal>
    );
  }

  const words = text.split(' ');

  return (
    <p ref={ref} className={className}>
      {words.map((word, idx) => (
        <span key={idx} className="inline">
          <motion.span
            initial={false}
            animate={
              isVisible
                ? { opacity: 1, y: 0 }
                : { opacity: 0, y: 10 }
            }
            transition={{
              duration: 0.42,
              delay: isVisible ? delay + Math.min(idx * 0.018, 0.38) : 0,
              ease: MOTION_TOKENS.ease.cinematic,
            }}
            className="inline-block"
          >
            {word}
          </motion.span>
          {idx < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </p>
  );
}

/**
 * ParallaxElement — Restrained scroll-based vertical translation for individual images or accents.
 * Automatically disabled when prefers-reduced-motion is active.
 */
export function ParallaxElement({
  children,
  offset = 18,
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
