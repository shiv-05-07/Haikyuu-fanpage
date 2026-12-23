'use client';

import { useCallback, useEffect, useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import {
  HeadingReveal,
  DepthLayer,
  MOTION_TOKENS,
  usePrefersReducedMotion,
  useHasFinePointer,
  useIsCompactViewport,
} from './MotionSystem';

const HERO_METRICS = [
  { value: '04', label: 'Powerhouse Rivals' },
  { value: '16', label: 'Interactive Players' },
  { value: '07', label: 'Journey Chapters' },
  { value: '06', label: 'Archival Prints' },
];

export default function Hero() {
  const prefersReducedMotion = usePrefersReducedMotion();
  const hasFinePointer = useHasFinePointer();
  const isCompact = useIsCompactViewport();
  const cardStageRef = useRef(null);

  const enablePointerTilt = hasFinePointer && !prefersReducedMotion;

  // Desktop-only fine-pointer 2.5D tilt & shift (spring-damped motion values, zero React re-renders)
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 170, damping: 24, mass: 0.45 });
  const smoothY = useSpring(pointerY, { stiffness: 170, damping: 24, mass: 0.45 });

  const cardRotateY = useTransform(smoothX, [-0.5, 0.5], [-4, 4]);
  const cardRotateX = useTransform(smoothY, [-0.5, 0.5], [3.6, -3.6]);
  const cardShiftX = useTransform(smoothX, [-0.5, 0.5], [-10, 10]);
  const cardShiftY = useTransform(smoothY, [-0.5, 0.5], [-8, 8]);

  const resetPointerTilt = useCallback(() => {
    pointerX.set(0);
    pointerY.set(0);
  }, [pointerX, pointerY]);

  const handleCardPointerMove = useCallback(
    (e) => {
      if (!enablePointerTilt || !cardStageRef.current) return;
      const rect = cardStageRef.current.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = Math.max(-0.5, Math.min(0.5, (e.clientX - rect.left) / rect.width - 0.5));
      const ny = Math.max(-0.5, Math.min(0.5, (e.clientY - rect.top) / rect.height - 0.5));
      pointerX.set(nx);
      pointerY.set(ny);
    },
    [enablePointerTilt, pointerX, pointerY]
  );

  useEffect(() => {
    if (!enablePointerTilt) resetPointerTilt();
  }, [enablePointerTilt, resetPointerTilt]);

  const handleSmoothJump = (e, targetId) => {
    e.preventDefault();
    const el = document.getElementById(targetId);
    if (!el) return;
    const navHeight =
      parseFloat(
        getComputedStyle(document.documentElement).getPropertyValue('--nav-height')
      ) || 68;
    const top = el.getBoundingClientRect().top + window.scrollY - navHeight - 10;
    window.scrollTo({
      top: Math.max(0, top),
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  const enter = (delay) =>
    prefersReducedMotion
      ? {}
      : {
          initial: { opacity: 0, y: 16 },
          animate: { opacity: 1, y: 0 },
          transition: {
            duration: 0.56,
            delay,
            ease: MOTION_TOKENS.ease.editorial,
          },
        };

  return (
    <section className="relative paper-canvas theme-border-b overflow-x-clip">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-speed-lines pointer-events-none"
      />

      {/* Layer 0 — Oversized Low-Contrast Editorial Watermark (scroll-scrubbed drift + scale damping) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none flex items-center justify-center"
      >
        <DepthLayer
          range={isCompact ? [0, -24] : [0, -64]}
          scaleRange={isCompact ? undefined : [1, 0.94]}
          scrollOffset={['start start', 'end start']}
          className="flex items-center justify-center w-full"
        >
          <span className="editorial-watermark font-display uppercase whitespace-nowrap text-[clamp(5.2rem,20vw,18rem)] leading-[0.82] tracking-[-0.06em]">
            FLY HIGH
          </span>
        </DepthLayer>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-10 sm:pt-12 sm:pb-14 lg:pt-14 lg:pb-16 relative z-10">
        {/* Balanced 2-Column Editorial Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Layer 3 — Left Column: Crisp Typography & Actions */}
          <div className="lg:col-span-6 xl:col-span-7 relative z-20 flex flex-col justify-center items-start text-left">
            <motion.div
              {...enter(0.02)}
              className="flex flex-wrap items-center gap-2 text-xs font-medium text-[var(--text-muted)] mb-5 sm:mb-6"
            >
              <span className="text-[var(--accent-primary)] font-semibold">
                Karasuno High School
              </span>
              <span aria-hidden="true">·</span>
              <span>Volleyball Club</span>
              <span aria-hidden="true">·</span>
              <span>Spring High Archive</span>
            </motion.div>

            <HeadingReveal
              as="h1"
              primaryText="Fly"
              accentText="high"
              trailingText="beyond the net."
              delay={0.06}
              alwaysVisible
              className="font-display text-[clamp(3.25rem,8.6vw,6.8rem)] leading-[0.94] tracking-[-0.045em] text-[var(--text-primary)] mb-4 sm:mb-5 text-balance"
            />

            <motion.p
              {...enter(0.16)}
              className="font-jp text-base sm:text-lg font-normal text-[var(--text-muted)] mb-5 tracking-[0.06em]"
            >
              「飛べ — 限界のその先へ」
            </motion.p>

            <motion.p
              {...enter(0.22)}
              className="text-[15px] sm:text-lg text-[var(--text-secondary)] max-w-[48ch] leading-[1.65] mb-8"
            >
              Witness the ascent of Karasuno&apos;s fallen crows — through fierce
              national rivalries, the miracle of the freak quick, and sixteen
              unforgettable players captured in an interactive monograph.
            </motion.p>

            <motion.div
              {...enter(0.28)}
              className="flex flex-wrap items-center gap-3 sm:gap-4"
            >
              <a
                href="#story"
                onClick={(e) => handleSmoothJump(e, 'story')}
                className="group inline-flex items-center gap-2 min-h-[44px] px-6 py-2.5 rounded-full bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[var(--accent-on-primary)] text-sm font-semibold active:scale-[0.97] transition-all duration-150 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-canvas)]"
              >
                <span>Explore the Story</span>
                <ArrowRight
                  className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </a>

              <a
                href="#characters"
                onClick={(e) => handleSmoothJump(e, 'characters')}
                className="inline-flex items-center min-h-[44px] px-6 py-2.5 rounded-full theme-control text-sm font-medium active:scale-[0.97] whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
              >
                Meet the Roster
              </a>
            </motion.div>
          </div>

          {/* Layer 1 & Layer 2 — Right Column: Focal Artwork with 2.5D Pointer Tilt + Floating Quote Plate */}
          <motion.div
            ref={cardStageRef}
            onPointerMove={handleCardPointerMove}
            onPointerLeave={resetPointerTilt}
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.97, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{
              duration: 0.68,
              delay: 0.1,
              ease: MOTION_TOKENS.ease.editorial,
            }}
            style={enablePointerTilt ? { perspective: '1100px' } : undefined}
            className="lg:col-span-6 xl:col-span-5 relative z-10 flex flex-col"
          >
            {/* Layer 1 — Midground Focal Card */}
            <DepthLayer
              range={isCompact ? [0, 0] : [0, 24]}
              scrollOffset={['start start', 'end start']}
              className="w-full h-full"
            >
              <motion.div
                style={
                  enablePointerTilt
                    ? {
                        rotateX: cardRotateX,
                        rotateY: cardRotateY,
                        x: cardShiftX,
                        y: cardShiftY,
                        transformStyle: 'preserve-3d',
                        willChange: 'transform',
                      }
                    : undefined
                }
                className="group relative w-full aspect-[4/3] sm:aspect-[16/10] lg:aspect-auto lg:h-full lg:min-h-[430px] lg:max-h-[540px] rounded-2xl overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-media)] shadow-[var(--shadow-card)]"
              >
                <img
                  src="/assets/aistudio/hinataspike.webp"
                  alt="Shoyo Hinata leaping mid-air to deliver a decisive spike"
                  loading="eager"
                  decoding="sync"
                  fetchPriority="high"
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover object-[54%_18%] transition-transform duration-700 ease-out motion-safe:group-hover:scale-[1.03]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/82 via-black/22 to-transparent pointer-events-none"
                />
              </motion.div>
            </DepthLayer>

            {/* Layer 2 — Decoupled Floating Editorial Quote Overlay (separates cleanly on scroll) */}
            <div className="pointer-events-none absolute inset-x-3 bottom-3 sm:inset-x-5 sm:bottom-5 z-20">
              <DepthLayer
                range={isCompact ? [0, 0] : [0, -18]}
                scrollOffset={['start start', 'end start']}
              >
                <div className="rounded-xl bg-[#0B0B0A]/76 backdrop-blur-md border border-white/12 px-4 py-3.5 sm:px-5 sm:py-4 shadow-[0_14px_34px_-14px_rgba(0,0,0,0.65)]">
                  <div className="font-mono text-[11px] tracking-[0.14em] uppercase text-[#FF8861] mb-1">
                    01 · The Spring High
                  </div>
                  <p className="font-serif-accent text-base sm:text-lg text-[#F4F1EA] leading-snug max-w-[30ch]">
                    &ldquo;Talent is something you make bloom. Instinct is something you polish.&rdquo;
                  </p>
                </div>
              </DepthLayer>
            </div>
          </motion.div>
        </div>

        {/* Full-Width Metrics Row below Split */}
        <motion.div
          {...enter(0.36)}
          className="relative z-20 grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8 mt-10 sm:mt-14 pt-6 sm:pt-8 theme-border-t"
        >
          {HERO_METRICS.map((metric) => (
            <div key={metric.label} className="flex flex-col">
              <span className="font-mono text-2xl sm:text-3xl font-semibold text-[var(--text-primary)] tabular-nums tracking-tight">
                {metric.value}
              </span>
              <span className="text-xs sm:text-[13px] text-[var(--text-muted)] mt-1">
                {metric.label}
              </span>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
