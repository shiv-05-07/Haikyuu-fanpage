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
      className="py-28 px-6 bg-[#EAE5D9] dark:bg-[#141414] relative transition-colors border-b border-neutral-300 dark:border-neutral-800"
    >
      <div className="absolute inset-0 bg-halftone opacity-10 pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-20">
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

        {/* Rivalry Cards — Sequential Directional Reveal */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {RIVALRIES.map((rivalry, idx) => (
            <ScrollReveal
              key={rivalry.id}
              variant={idx % 2 === 0 ? 'fade-left' : 'fade-right'}
              delay={(idx % 2) * 0.09}
              className="group rounded-lg bg-white dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-800 hover:border-[#F26A21] dark:hover:border-[#F26A21] shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col justify-between"
            >
              <div className="relative h-64 bg-neutral-900 overflow-hidden">
                <img
                  src={rivalry.image}
                  alt={rivalry.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent flex flex-col justify-end p-6">
                  <div className="text-xs uppercase tracking-widest text-[#F26A21] font-bold mb-1">
                    {rivalry.schools}
                  </div>
                  <h3 className="font-display text-3xl sm:text-4xl text-white tracking-wide group-hover:text-[#F26A21] transition-colors">
                    {rivalry.title}
                  </h3>
                </div>
              </div>

              <div className="p-8 flex flex-col justify-between flex-grow">
                <div>
                  <div className="font-display text-lg text-[#F26A21] mb-2">
                    {rivalry.subtitle}
                  </div>
                  <p className="text-neutral-700 dark:text-neutral-300 text-sm sm:text-base leading-relaxed mb-6 font-normal">
                    {rivalry.description}
                  </p>
                </div>

                <div className="p-4 rounded bg-neutral-100 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 group-hover:border-[#F26A21]/40 transition-colors">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#F26A21] mb-1">
                    Key Match Moment
                  </div>
                  <p className="text-xs sm:text-sm text-neutral-800 dark:text-neutral-200 font-medium">
                    {rivalry.keyMoment}
                  </p>
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
