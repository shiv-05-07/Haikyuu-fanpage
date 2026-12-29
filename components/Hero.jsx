'use client';

import { useCallback, useEffect, useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import BlobButton from './BlobButton';
import {
  DepthLayer,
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

  // Fine-pointer-only spring-damped 2.5D tilt (zero React state updates during pointer movement)
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 165, damping: 24, mass: 0.45 });
  const smoothY = useSpring(pointerY, { stiffness: 165, damping: 24, mass: 0.45 });

  const cardRotateY = useTransform(smoothX, [-0.5, 0.5], [-3.8, 3.8]);
  const cardRotateX = useTransform(smoothY, [-0.5, 0.5], [3.4, -3.4]);
  const cardShiftX = useTransform(smoothX, [-0.5, 0.5], [-8, 8]);
  const cardShiftY = useTransform(smoothY, [-0.5, 0.5], [-6, 6]);

  // Subtle counter-parallax on the offset architectural backing frame for separated depth
  const frameShiftX = useTransform(smoothX, [-0.5, 0.5], [6, -6]);
  const frameShiftY = useTransform(smoothY, [-0.5, 0.5], [5, -5]);

  const resetPointerTilt = useCallback(() => {
    pointerX.set(0);
    pointerY.set(0);
  }, [pointerX, pointerY]);

  const handleCardPointerMove = useCallback(
    (e) => {
      // Guard hybrid devices: ignore touch and pen gestures completely
      if (!enablePointerTilt || !cardStageRef.current) return;
      if (e.pointerType && e.pointerType !== 'mouse') return;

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

  return (
    <section
      aria-label="Opening exhibition hero"
      className="hero-section relative paper-canvas theme-border-b overflow-x-clip"
    >
      {/* Background Motif — Faint right-weighted volleyball court geometry (pure CSS, zero layout impact) */}
      <div
        aria-hidden="true"
        className="hero-court-geometry pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        {/* Outer court boundary anchored to the right composition */}
        <div className="hero-court-boundary absolute right-[-12%] sm:right-[-6%] lg:right-[2%] top-[10%] bottom-[16%] w-[78%] sm:w-[66%] lg:w-[56%]" />
        {/* 3m attack line */}
        <div className="hero-court-attack-line absolute right-[-12%] sm:right-[-6%] lg:right-[2%] top-[44%] w-[78%] sm:w-[66%] lg:w-[56%]" />
        {/* Dashed net axis aligning with Hinata's takeoff plane */}
        <div className="hero-court-net-axis absolute inset-x-0 top-[29%] lg:top-[32%]" />
        {/* Vertical center court divider behind the artwork */}
        <div className="hero-court-center-vert absolute right-[24%] lg:right-[27%] top-[10%] bottom-[16%]" />
      </div>

      {/* Oversized Low-Contrast Editorial Watermark (scroll-scrubbed on desktop, static on mobile) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none flex items-center justify-center"
      >
        <DepthLayer
          range={isCompact ? [0, 0] : [0, -44]}
          scaleRange={isCompact ? undefined : [1, 0.95]}
          scrollOffset={['start start', 'end start']}
          className="flex items-center justify-center w-full translate-y-[4%] lg:translate-y-[8%]"
        >
          <span className="editorial-watermark font-display uppercase whitespace-nowrap text-[clamp(4.6rem,19vw,17.5rem)] leading-[0.82] tracking-[-0.06em]">
            FLY HIGH
          </span>
        </DepthLayer>
      </div>

      <div className="max-w-[1340px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 pt-5 pb-8 sm:pt-9 sm:pb-11 lg:pt-10 lg:pb-12 xl:pt-12 xl:pb-14 relative z-10">
        {/* Asymmetric Two-Column Exhibition Composition */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-9 lg:gap-10 xl:gap-12 items-center">
          {/* Left Column — Dominant Display Typography & Actions */}
          <div className="lg:col-span-6 relative z-20 flex flex-col justify-center items-start text-left">
            {/* Beat A: Anticipation — Editorial Metadata + Orange Rule */}
            <div className="hero-enter-eyebrow flex items-center gap-2.5 text-[11px] sm:text-xs font-mono tracking-[0.06em] uppercase text-[var(--text-muted)] mb-3.5 sm:mb-5">
              <span
                aria-hidden="true"
                className="hero-accent-rule-x inline-block w-5 sm:w-6 h-[2px] bg-[var(--accent-primary)] shrink-0"
              />
              <span className="flex flex-wrap items-center gap-x-1.5 sm:gap-x-2 gap-y-0.5">
                <span className="text-[var(--text-primary)] font-semibold">
                  Karasuno High School
                </span>
                <span aria-hidden="true" className="text-[var(--accent-primary)]">
                  ·
                </span>
                <span>Volleyball Club</span>
                <span aria-hidden="true" className="text-[var(--border-strong)]">
                  ·
                </span>
                <span>Spring High Archive</span>
              </span>
            </div>

            {/* Beat B: Takeoff — Monumental Single Semantic H1 */}
            <h1 className="hero-enter-headline font-display text-[clamp(2.65rem,11.2vw,4.3rem)] sm:text-[clamp(3.6rem,8vw,4.9rem)] lg:text-[clamp(3.9rem,5.9vw,5.65rem)] leading-[0.93] tracking-[-0.048em] text-[var(--text-primary)] mb-3 sm:mb-4 lg:mb-5 lg:max-w-[10.5ch]">
              Fly{' '}
              <span className="hero-enter-accent-word inline-block font-serif-accent font-normal text-[var(--accent-primary)] pr-[0.05em]">
                high
              </span>{' '}
              <span className="inline-block lg:inline">beyond the net.</span>
            </h1>

            {/* Japanese Exhibition Subtitle */}
            <p className="hero-enter-jp font-jp text-sm sm:text-base lg:text-[17px] font-normal text-[var(--text-muted)] mb-3 sm:mb-4 tracking-[0.08em]">
              「飛べ — 限界のその先へ」
            </p>

            {/* Phase 1C Editorial Description */}
            <p className="hero-enter-body text-[14.5px] sm:text-[16.5px] lg:text-[17px] text-[var(--text-secondary)] max-w-[44ch] leading-[1.6] mb-5 sm:mb-7">
              A boy who refused to stay grounded. A team that forgot how to fly. And a dream that brought them back to the court.
            </p>

            {/* CTA Buttons (existing BlobButton preserved verbatim) */}
            <div className="hero-enter-actions flex flex-wrap items-center gap-3 sm:gap-3.5">
              <BlobButton
                href="#story"
                variant="primary"
                onClick={(e) => handleSmoothJump(e, 'story')}
                className="group min-h-[46px] px-5 sm:px-6 py-2.5 text-sm font-semibold whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-canvas)]"
              >
                <span>Explore the Story</span>
                <ArrowRight
                  className="w-4 h-4 transition-transform duration-200 ease-out group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </BlobButton>

              <BlobButton
                href="#characters"
                variant="secondary"
                onClick={(e) => handleSmoothJump(e, 'characters')}
                className="min-h-[46px] px-5 sm:px-6 py-2.5 text-sm font-semibold whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-canvas)]"
              >
                <span>Meet the Roster</span>
              </BlobButton>
            </div>
          </div>

          {/* Right Column — Cinematic Manga-Framed Focal Artwork + Unobstructed Exhibition Caption */}
          <figure className="lg:col-span-6 relative z-10 m-0 flex flex-col">
            {/* Pointer measurement stage stays completely untransformed for stable hit-testing */}
            <div
              ref={cardStageRef}
              onPointerMove={handleCardPointerMove}
              onPointerLeave={resetPointerTilt}
              onPointerCancel={resetPointerTilt}
              style={enablePointerTilt ? { perspective: '1100px' } : undefined}
              className="relative w-full pb-2.5 pr-2.5 sm:pb-3 sm:pr-3"
            >
              {/* Layer 1: Offset Architectural Backing Plate (separates on scroll & pointer move) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-2.5 left-2.5 right-0 bottom-0 sm:top-3 sm:left-3 z-0"
              >
                <DepthLayer
                  range={isCompact ? [0, 0] : [0, -12]}
                  scrollOffset={['start start', 'end start']}
                  className="w-full h-full"
                >
                  <motion.div
                    style={
                      enablePointerTilt
                        ? { x: frameShiftX, y: frameShiftY }
                        : undefined
                    }
                    className="hero-frame-backdrop w-full h-full rounded-[2px] border border-[var(--border-subtle)] bg-[var(--bg-canvas-alt)]"
                  />
                </DepthLayer>
              </div>

              {/* Layer 2: Scroll-Linked Artwork Wrapper */}
              <DepthLayer
                range={isCompact ? [0, 0] : [0, 18]}
                scrollOffset={['start start', 'end start']}
                className="relative z-10 w-full"
              >
                {/* Layer 3: Spring-Damped Pointer Tilt Container (no transform conflict with scroll or wipe) */}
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
                  className="relative w-full"
                >
                  {/* Sparse Editorial Corner Registration Marks (two opposing corners only) */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none hidden sm:block absolute -top-2 -right-2 w-3.5 h-3.5 border-t border-r border-[var(--border-strong)] z-20"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none hidden sm:block absolute -bottom-2 -left-2 w-3.5 h-3.5 border-b border-l border-[var(--border-strong)] z-20"
                  />

                  {/* Single Restrained Karasuno Orange Accent Line */}
                  <span
                    aria-hidden="true"
                    className="hero-accent-rule-x pointer-events-none absolute -top-[2px] left-0 w-24 sm:w-32 h-[3px] bg-[var(--accent-primary)] z-20"
                  />

                  {/* Clean Main Image Boundary — 16:10 keeps Hinata's face, both arms & jersey #10 prominent */}
                  <div className="relative w-full aspect-[16/10] rounded-[2px] overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-media)] shadow-[var(--shadow-card)]">
                    {/* Beat C: Impact — Diagonal Manga-Panel Wipe */}
                    <div className="hero-panel-wipe absolute inset-0 w-full h-full">
                      {/* Inner Image Settle Scale (1.065 -> 1) */}
                      <div className="hero-artwork-settle w-full h-full">
                        <img
                          src="/assets/aistudio/hinataspike.webp"
                          alt="Shoyo Hinata in Karasuno jersey number 10 leaping mid-air before a decisive spike"
                          width={1440}
                          height={810}
                          loading="eager"
                          decoding="sync"
                          fetchPriority="high"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover object-[52%_18%] select-none"
                        />
                      </div>
                    </div>
                  </div>
                </motion.div>
              </DepthLayer>
            </div>

            {/* Beat D: Settle — Unobstructed Editorial Caption Plate below the artwork */}
            <DepthLayer
              range={isCompact ? [0, 0] : [0, 16]}
              scrollOffset={['start start', 'end start']}
              className="w-full"
            >
              <figcaption className="hero-enter-caption mt-3 sm:mt-3.5 pt-3 border-t border-[var(--border-subtle)] mr-2.5 sm:mr-3 flex flex-col gap-1">
                <div className="flex items-center gap-2 font-mono text-[11px] font-medium tracking-[0.12em] uppercase text-[var(--text-primary)]">
                  <span
                    aria-hidden="true"
                    className="inline-block w-3 h-[2px] bg-[var(--accent-primary)] shrink-0"
                  />
                  <span>01 · Shoyo Hinata</span>
                </div>
                <p className="font-serif-accent text-[15px] sm:text-[16.5px] text-[var(--text-secondary)] leading-[1.4] max-w-[46ch]">
                  Before he wore number 10, he watched it fly across a television screen.
                </p>
              </figcaption>
            </DepthLayer>
          </figure>
        </div>

        {/* Integrated Editorial Metrics Ledger (static immediate values, zero dashboard cards) */}
        <div className="hero-enter-metrics relative z-20 grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-5 sm:gap-x-8 mt-8 sm:mt-10 lg:mt-12 pt-5 sm:pt-6 theme-border-t">
          {HERO_METRICS.map((metric, idx) => (
            <div
              key={metric.label}
              className={`flex flex-col ${
                idx > 0 ? 'md:pl-6 md:border-l md:border-[var(--border-subtle)]' : ''
              }`}
            >
              <span className="font-mono text-[clamp(1.45rem,2.4vw,1.95rem)] font-semibold leading-none text-[var(--text-primary)] tabular-nums tracking-[-0.03em]">
                {metric.value}
              </span>
              <span className="text-xs sm:text-[13px] text-[var(--text-muted)] mt-1.5">
                {metric.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
