'use client';

import { RIVALRIES } from '@/data/haikyuuData';
import {
  ScrollReveal,
  HeadingReveal,
  LeadTextReveal,
} from './MotionSystem';

export default function Rivalries() {
  return (
    <section
      id="rivalries"
      className="py-24 sm:py-28 px-4 sm:px-6 bg-[#EAE5D9] dark:bg-[#141414] relative transition-colors border-b border-neutral-300 dark:border-neutral-800 overflow-x-clip"
    >
      <div className="absolute inset-0 bg-halftone opacity-10 pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 sm:mb-24 px-2">
          <ScrollReveal
            variant="eyebrow"
            className="flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#F26A21] mb-4"
          >
            <span>Matchups</span>
            <span aria-hidden="true">·</span>
            <span>The Net</span>
          </ScrollReveal>

          <HeadingReveal
            as="h2"
            primaryText="EPIC"
            accentText="RIVALRIES"
            className="font-display text-5xl sm:text-7xl tracking-tight text-neutral-900 dark:text-neutral-50 mb-6"
          />

          <LeadTextReveal
            text="Volleyball is a sport where you fight across the net. Discover the legendary school rivalries that defined Karasuno’s journey to Nationals."
            className="text-neutral-700 dark:text-neutral-300 text-base sm:text-lg font-normal"
          />
        </div>

        {/* Curated Editorial Poster Wall — Alternating Tilted Matchup Sequence */}
        <div className="max-w-6xl mx-auto flex flex-col gap-14 sm:gap-20 lg:gap-24 px-2 sm:px-4">
          {RIVALRIES.map((rivalry, idx) => {
            const isClockwise = idx % 2 === 0;
            const posterNumber = String(idx + 1).padStart(2, '0');

            return (
              <ScrollReveal
                key={rivalry.id}
                variant={isClockwise ? 'fade-left' : 'fade-right'}
                delay={0.05}
                className={`w-full lg:w-[88%] ${
                  isClockwise ? 'lg:mr-auto' : 'lg:ml-auto'
                }`}
              >
                <article
                  className={`rivalry-poster ${
                    isClockwise ? 'rivalry-poster-cw' : 'rivalry-poster-ccw'
                  } group relative bg-[#F7F3EA] dark:bg-[#1A1A19] border border-neutral-900/15 dark:border-white/12 hover:border-[#F26A21]/60 dark:hover:border-[#F26A21]/60 rounded-[2px] shadow-[0_16px_38px_-16px_rgba(16,14,10,0.24)] dark:shadow-[0_20px_48px_-16px_rgba(0,0,0,0.72)] hover:shadow-[0_24px_48px_-16px_rgba(16,14,10,0.28)] dark:hover:shadow-[0_26px_56px_-14px_rgba(0,0,0,0.85)]`}
                >
                  {/* Framed Poster Artwork Sheet (Preserves exact 1662x930 composition with zero overlay clutter) */}
                  <div className="p-2.5 sm:p-4 lg:p-5">
                    <div className="relative w-full aspect-[1662/930] bg-neutral-950 overflow-hidden border border-neutral-900/10 dark:border-white/10">
                      <img
                        src={rivalry.image}
                        alt={`${rivalry.title} — ${rivalry.subtitle}`}
                        decoding="async"
                        className="rivalry-poster-artwork w-full h-full object-contain object-center block"
                      />
                    </div>
                  </div>

                  {/* Integrated Editorial Poster Annotation Plate */}
                  <div className="px-4 pt-1 pb-5 sm:px-6 sm:pt-2 sm:pb-7 lg:px-8 lg:pt-2 lg:pb-8">
                    {/* Fine Top Meta Strip */}
                    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 pb-3 mb-4 border-b border-neutral-900/12 dark:border-white/10">
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-[#F26A21]">
                          Match {posterNumber}
                        </span>
                        <span
                          aria-hidden="true"
                          className="w-4 h-px bg-[#F26A21]/60"
                        />
                        <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-neutral-600 dark:text-neutral-400">
                          {rivalry.schools}
                        </span>
                      </div>
                    </div>

                    {/* Asymmetric Editorial Typography & Key Moment Column */}
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-5 md:gap-8 items-start">
                      <div
                        className={`md:col-span-7 ${
                          !isClockwise ? 'md:order-2' : 'md:order-1'
                        }`}
                      >
                        <h3 className="font-display text-3xl sm:text-4xl lg:text-[2.65rem] uppercase leading-[0.98] tracking-wide text-neutral-900 dark:text-neutral-50 group-hover:text-[#F26A21] transition-colors duration-300">
                          {rivalry.title}
                        </h3>
                        <div className="text-xs sm:text-sm font-semibold uppercase tracking-[0.14em] text-[#F26A21] mt-1.5 mb-3 font-jp">
                          {rivalry.subtitle}
                        </div>
                        <p className="text-neutral-700 dark:text-neutral-300 text-sm sm:text-[15px] leading-relaxed font-normal">
                          {rivalry.description}
                        </p>
                      </div>

                      <div
                        className={`md:col-span-5 border-t border-neutral-900/12 dark:border-white/10 pt-4 md:border-t-0 md:pt-1 ${
                          isClockwise
                            ? 'md:border-l md:pl-7 md:order-2'
                            : 'md:border-r md:pr-7 md:order-1'
                        }`}
                      >
                        <div
                          className="w-7 h-[2px] bg-[#F26A21] mb-2.5"
                          aria-hidden="true"
                        />
                        <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#F26A21] mb-1.5">
                          Key Match Moment
                        </div>
                        <p className="text-xs sm:text-sm text-neutral-800 dark:text-neutral-200 leading-relaxed font-medium">
                          {rivalry.keyMoment}
                        </p>
                      </div>
                    </div>
                  </div>
                </article>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
