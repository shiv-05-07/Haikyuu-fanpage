'use client';

import { ChevronRight } from 'lucide-react';
import {
  ScrollReveal,
  HeadingReveal,
  LeadTextReveal,
  ParallaxElement,
} from './MotionSystem';

export default function Hero() {
  const handleSmoothJump = (e, targetId) => {
    e.preventDefault();
    const el = document.getElementById(targetId);
    if (!el) return;
    const navHeight =
      parseFloat(
        getComputedStyle(document.documentElement).getPropertyValue('--nav-height')
      ) || 80;
    const top = el.getBoundingClientRect().top + window.scrollY - navHeight - 12;
    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
  };

  return (
    <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden bg-[#F5F2EA] dark:bg-[#101010] py-20 px-6 border-b border-neutral-300 dark:border-neutral-800 transition-colors">
      {/* Background Manga Speed Lines & Halftone */}
      <div className="absolute inset-0 bg-speed-lines opacity-20 pointer-events-none" />
      <div className="absolute inset-0 bg-halftone opacity-10 dark:opacity-5 pointer-events-none" />

      <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-16 items-center relative z-10">
        {/* Left Column: Typographic Editorial Impact */}
        <div className="lg:col-span-7 flex flex-col items-start text-left">
          {/* Unboxed Metadata */}
          <ScrollReveal
            variant="eyebrow"
            delay={0.05}
            className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#F26A21] mb-6"
          >
            <span>Karasuno High School</span>
            <span aria-hidden="true">·</span>
            <span>Volleyball Club</span>
            <span aria-hidden="true">·</span>
            <span>Est. Spring High</span>
          </ScrollReveal>

          {/* Main Headline: Big "FLY HIGH" Title above Japanese translation */}
          <div className="mb-3 sm:mb-4">
            <HeadingReveal
              as="h1"
              primaryText="FLY"
              accentText="HIGH"
              delay={0.12}
              alwaysVisible
              className="font-display text-[4.5rem] sm:text-[7.5rem] lg:text-[9.5rem] xl:text-[10.5rem] tracking-tight text-neutral-900 dark:text-neutral-50 leading-[0.9]"
            />
          </div>

          {/* Japanese Accent */}
          <ScrollReveal
            variant="fade-left"
            delay={0.26}
            className="font-jp text-lg sm:text-2xl font-bold text-neutral-500 dark:text-neutral-400 mb-6 tracking-wider"
          >
            「飛べ — 限界のその先へ」
          </ScrollReveal>

          {/* Supporting Text */}
          <LeadTextReveal
            text="The court is ours. The limit is the sky. Witness the journey of Karasuno's fallen crows as they rise through relentless determination, fierce rivalries, and an unbreakable desire to reach the summit."
            delay={0.32}
            className="text-base sm:text-lg text-neutral-700 dark:text-neutral-300 max-w-xl mb-10 leading-relaxed font-normal"
          />

          {/* CTA Buttons with tactile hover & compression feedback */}
          <ScrollReveal
            variant="fade-up"
            delay={0.42}
            className="flex flex-wrap items-center gap-4"
          >
            <a
              href="#story"
              onClick={(e) => handleSmoothJump(e, 'story')}
              glass=""
              className="px-6 py-3 bg-[#F26A21] hover:bg-[#d55512] active:scale-[0.97] text-white font-bold text-xs uppercase tracking-widest rounded transition-all duration-200 flex items-center gap-2 group shadow-sm hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F26A21]"
            >
              <span>Explore the Story</span>
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-200" />
            </a>

            <a
              href="#characters"
              onClick={(e) => handleSmoothJump(e, 'characters')}
              glass=""
              className="px-6 py-3 glass-control hover:bg-neutral-200/70 dark:hover:bg-neutral-800/70 active:scale-[0.97] text-neutral-900 dark:text-neutral-100 font-bold text-xs uppercase tracking-widest rounded transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F26A21]"
            >
              Meet the Team
            </a>
          </ScrollReveal>

          {/* Quick Metrics Strip */}
          <ScrollReveal
            variant="fade-up"
            delay={0.5}
            className="grid grid-cols-3 gap-6 mt-16 pt-8 border-t border-neutral-300 dark:border-neutral-800 w-full"
          >
            <div>
              <div className="font-display text-3xl sm:text-4xl text-neutral-900 dark:text-neutral-100 tabular-nums">
                04
              </div>
              <div className="text-[11px] text-neutral-500 font-semibold uppercase tracking-wider mt-1">
                Powerhouses
              </div>
            </div>
            <div>
              <div className="font-display text-3xl sm:text-4xl text-neutral-900 dark:text-neutral-100 tabular-nums">
                10+
              </div>
              <div className="text-[11px] text-neutral-500 font-semibold uppercase tracking-wider mt-1">
                Karasuno Crows
              </div>
            </div>
            <div>
              <div className="font-display text-3xl sm:text-4xl text-[#F26A21] tabular-nums">
                100%
              </div>
              <div className="text-[11px] text-neutral-500 font-semibold uppercase tracking-wider mt-1">
                Dedication
              </div>
            </div>
          </ScrollReveal>
        </div>

        {/* Right Column: Hero Visual with Subtle Parallax & Clip Reveal */}
        <ScrollReveal
          variant="clip-reveal"
          delay={0.2}
          className="lg:col-span-5 relative"
        >
          <ParallaxElement offset={16}>
            <div className="group relative w-full h-[360px] sm:h-[500px] rounded-2xl overflow-hidden border border-neutral-300 dark:border-neutral-700 hover:border-[#F26A21] transition-colors duration-300 shadow-2xl bg-neutral-900">
              <img
                src="/assets/aistudio/hinataspike.webp"
                alt="Shoyo Hinata mid-air delivering a fierce volleyball spike"
                className="absolute inset-0 w-full h-full object-cover object-[54%_22%] transition-transform duration-700 group-hover:scale-105"
                fetchPriority="high"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent flex flex-col justify-end p-6">
                <div className="text-xs uppercase tracking-widest text-[#F26A21] font-bold mb-1">
                  Chapter 01 · The Spring High
                </div>
                <p className="text-white text-sm font-medium italic">
                  &ldquo;Talent is something you make bloom. Instinct is something you polish.&rdquo;
                </p>
                <a
                  href="#story"
                  onClick={(e) => handleSmoothJump(e, 'story')}
                  className="mt-4 px-4 py-2 bg-white/15 hover:bg-[#F26A21] active:scale-95 backdrop-blur-md border border-white/20 hover:border-[#F26A21] text-white font-bold text-xs uppercase rounded w-max transition-all duration-200"
                >
                  View Monograph
                </a>
              </div>
            </div>
          </ParallaxElement>
        </ScrollReveal>
      </div>
    </section>
  );
}
