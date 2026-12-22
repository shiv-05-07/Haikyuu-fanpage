'use client';

import { RIVALRIES } from '@/data/haikyuuData';
import DecodedImage from './DecodedImage';
import {
  ScrollReveal,
  HeadingReveal,
  LeadTextReveal,
} from './MotionSystem';

export default function Rivalries() {
  return (
    <section
      id="rivalries"
      className="py-20 sm:py-28 px-4 sm:px-6 lg:px-8 paper-canvas-alt relative theme-border-b overflow-x-clip"
    >
      <div className="max-w-7xl mx-auto relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14 sm:mb-20 px-2">
          <ScrollReveal
            variant="eyebrow"
            className="flex items-center justify-center gap-2 text-xs font-medium text-[var(--text-muted)] mb-4"
          >
            <span className="font-mono text-[var(--accent-primary)]">03</span>
            <span aria-hidden="true">·</span>
            <span>Matchups</span>
            <span aria-hidden="true">·</span>
            <span>Across the Net</span>
          </ScrollReveal>

          <HeadingReveal
            as="h2"
            primaryText="Epic"
            accentText="rivalries"
            className="font-display text-[clamp(2.4rem,5.5vw,4.5rem)] leading-[0.98] text-[var(--text-primary)] mb-5"
          />

          <LeadTextReveal
            text="Volleyball is fought across the net. Explore the legendary school rivalries that forged Karasuno's path to the national stage."
            className="text-[var(--text-secondary)] text-base sm:text-lg leading-[1.65] max-w-[58ch] mx-auto"
          />
        </div>

        {/* Curated Editorial Poster Wall */}
        <div className="max-w-6xl mx-auto flex flex-col gap-10 sm:gap-16 lg:gap-20">
          {RIVALRIES.map((rivalry, idx) => {
            const isClockwise = idx % 2 === 0;
            const posterNumber = String(idx + 1).padStart(2, '0');

            return (
              <ScrollReveal
                key={rivalry.id}
                variant={isClockwise ? 'fade-left' : 'fade-right'}
                delay={0.04}
                className={`w-full lg:w-[88%] ${
                  isClockwise ? 'lg:mr-auto' : 'lg:ml-auto'
                }`}
              >
                <article
                  className={`rivalry-poster ${
                    isClockwise ? 'rivalry-poster-cw' : 'rivalry-poster-ccw'
                  } group relative surface-card rounded-2xl overflow-hidden hover:border-[var(--accent-primary)]`}
                >
                  {/* Poster Artwork Frame (exact 1662x930 composition) */}
                  <div className="p-2.5 sm:p-4 lg:p-5">
                    <div className="relative w-full aspect-[1662/930] rounded-xl bg-[var(--bg-media)] overflow-hidden theme-border">
                      <DecodedImage
                        src={rivalry.image}
                        alt={`${rivalry.title} — ${rivalry.subtitle}`}
                        className="rivalry-poster-artwork w-full h-full object-contain object-center block"
                      />
                    </div>
                  </div>

                  {/* Editorial Annotation Plate */}
                  <div className="px-4 pt-1 pb-5 sm:px-6 sm:pt-2 sm:pb-7 lg:px-8 lg:pb-8">
                    <div className="flex flex-wrap items-center gap-2.5 pb-3 mb-4 theme-border-b text-xs">
                      <span className="font-mono font-semibold text-[var(--accent-primary)] tabular-nums">
                        Match {posterNumber}
                      </span>
                      <span aria-hidden="true" className="text-[var(--text-muted)]">
                        ·
                      </span>
                      <span className="font-medium text-[var(--text-muted)]">
                        {rivalry.schools}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-5 md:gap-8 items-start">
                      <div
                        className={`md:col-span-7 ${
                          !isClockwise ? 'md:order-2' : 'md:order-1'
                        }`}
                      >
                        <h3 className="font-display text-2xl sm:text-3xl lg:text-[2.35rem] leading-[1.02] text-[var(--text-primary)] group-hover:text-[var(--accent-primary)] transition-colors duration-200">
                          {rivalry.title}
                        </h3>
                        <p className="font-serif-accent text-base sm:text-lg text-[var(--accent-primary)] mt-1 mb-3">
                          {rivalry.subtitle}
                        </p>
                        <p className="text-[var(--text-secondary)] text-[14px] sm:text-[15px] leading-[1.68]">
                          {rivalry.description}
                        </p>
                      </div>

                      <div
                        className={`md:col-span-5 pt-4 md:pt-0 theme-border-t md:border-t-0 ${
                          isClockwise
                            ? 'md:border-l md:border-[var(--border-subtle)] md:pl-7 md:order-2'
                            : 'md:border-r md:border-[var(--border-subtle)] md:pr-7 md:order-1'
                        }`}
                      >
                        <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--accent-primary)] mb-2">
                          Key Match Moment
                        </div>
                        <p className="text-[13px] sm:text-sm text-[var(--text-primary)] leading-[1.65]">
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
