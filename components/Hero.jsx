'use client';

import { ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import {
  HeadingReveal,
  ParallaxElement,
  MOTION_TOKENS,
  usePrefersReducedMotion,
} from './MotionSystem';

const HERO_METRICS = [
  { value: '04', label: 'Powerhouse Rivals' },
  { value: '16', label: 'Interactive Players' },
  { value: '07', label: 'Journey Chapters' },
  { value: '06', label: 'Archival Prints' },
];

export default function Hero() {
  const prefersReducedMotion = usePrefersReducedMotion();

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
    <section className="relative paper-canvas theme-border-b overflow-hidden">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-speed-lines pointer-events-none"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-10 sm:pt-12 sm:pb-14 lg:pt-14 lg:pb-16 relative z-10">
        {/* Balanced 2-Column Editorial Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left Column: Typography & Actions */}
          <div className="lg:col-span-6 xl:col-span-7 flex flex-col justify-center items-start text-left">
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

          {/* Right Column: Matching-Height Hero Artwork */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.97, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{
              duration: 0.68,
              delay: 0.1,
              ease: MOTION_TOKENS.ease.editorial,
            }}
            className="lg:col-span-6 xl:col-span-5 relative flex flex-col"
          >
            <ParallaxElement offset={12} className="w-full h-full">
              <div className="group relative w-full aspect-[4/3] sm:aspect-[16/10] lg:aspect-auto lg:h-full lg:min-h-[430px] lg:max-h-[540px] rounded-2xl overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-media)] shadow-[var(--shadow-card)]">
                <img
                  src="/assets/aistudio/hinataspike.webp"
                  alt="Shoyo Hinata leaping mid-air to deliver a decisive spike"
                  loading="eager"
                  decoding="sync"
                  fetchPriority="high"
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover object-[54%_18%] transition-transform duration-700 ease-out motion-safe:group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent flex flex-col justify-end p-5 sm:p-6">
                  <div className="font-mono text-[11px] tracking-[0.14em] uppercase text-[#FF8861] mb-1.5">
                    01 · The Spring High
                  </div>
                  <p className="font-serif-accent text-lg sm:text-xl text-[#F4F1EA] leading-snug max-w-[30ch]">
                    &ldquo;Talent is something you make bloom. Instinct is something you polish.&rdquo;
                  </p>
                </div>
              </div>
            </ParallaxElement>
          </motion.div>
        </div>

        {/* Full-Width Metrics Row below Split */}
        <motion.div
          {...enter(0.36)}
          className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8 mt-10 sm:mt-14 pt-6 sm:pt-8 theme-border-t"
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
