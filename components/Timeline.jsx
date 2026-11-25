'use client';

import { useRef } from 'react';
import { TIMELINE } from '@/data/haikyuuData';
import { motion, useScroll, useTransform } from 'motion/react';
import {
  ScrollReveal,
  HeadingReveal,
  LeadTextReveal,
  usePrefersReducedMotion,
} from './MotionSystem';

export default function Timeline() {
  const timelineRef = useRef(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 75%', 'end 25%'],
  });

  const lineScaleY = useTransform(scrollYProgress, [0, 1], [0.06, 1]);

  return (
    <section
      id="timeline"
      className="py-28 px-6 bg-[#F5F2EA] dark:bg-[#101010] relative transition-colors border-b border-neutral-300 dark:border-neutral-800"
    >
      <div className="absolute inset-0 bg-halftone opacity-10 pointer-events-none" />

      <div className="max-w-6xl mx-auto relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-20">
          <ScrollReveal
            variant="eyebrow"
            className="flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#F26A21] mb-4"
          >
            <span>Chronology</span>
            <span aria-hidden="true">·</span>
            <span>The Ascent</span>
          </ScrollReveal>

          <HeadingReveal
            as="h2"
            primaryText="THE"
            accentText="JOURNEY"
            className="font-display text-5xl sm:text-7xl tracking-tight text-neutral-900 dark:text-neutral-50 mb-6"
          />

          <LeadTextReveal
            text="From an empty junior high club room to the roaring floors of the Spring High Nationals."
            className="text-neutral-700 dark:text-neutral-300 text-base sm:text-lg font-normal"
          />
        </div>

        {/* Timeline Container with Progressive Scroll-Driven Line */}
        <div
          ref={timelineRef}
          className="relative ml-4 sm:ml-32 pl-8 sm:pl-12 space-y-16"
        >
          {/* Base Subtle Track Line */}
          <div
            aria-hidden="true"
            className="absolute left-0 top-0 bottom-0 w-0.5 bg-neutral-300 dark:bg-neutral-800"
          />

          {/* Progressive Animated Orange Line */}
          <motion.div
            aria-hidden="true"
            style={{
              scaleY: prefersReducedMotion ? 1 : lineScaleY,
              transformOrigin: 'top',
            }}
            className="absolute left-0 top-0 bottom-0 w-0.5 bg-[#F26A21] shadow-[0_0_12px_rgba(242,106,33,0.45)]"
          />

          {TIMELINE.map((item, idx) => (
            <ScrollReveal
              key={idx}
              variant="fade-left"
              delay={0.04}
              className="relative group"
            >
              {/* Timeline Marker Dot */}
              <div className="absolute -left-[41px] sm:-left-[57px] top-1.5 w-5 h-5 rounded-full bg-[#F26A21] border-4 border-[#F5F2EA] dark:border-[#101010] shadow transition-transform duration-300 group-hover:scale-125" />

              {/* Date Badge on Left (Desktop) */}
              <div className="hidden sm:block absolute -left-36 top-1 w-28 text-right font-display text-sm text-[#F26A21] uppercase tracking-wider">
                {item.date}
              </div>

              {/* Card Content */}
              <div className="rounded-lg bg-white dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-800 group-hover:border-[#F26A21] dark:group-hover:border-[#F26A21] p-6 sm:p-8 shadow-sm hover:shadow-lg transition-all duration-300 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                <div className="md:col-span-8">
                  <span className="inline-block px-2.5 py-1 bg-[#F26A21]/10 text-[#F26A21] text-xs font-bold uppercase rounded mb-2">
                    {item.phase} <span aria-hidden="true">·</span> {item.date}
                  </span>
                  <h3 className="font-display text-3xl sm:text-4xl text-neutral-900 dark:text-neutral-50 mb-3 group-hover:text-[#F26A21] transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-neutral-700 dark:text-neutral-300 text-sm sm:text-base leading-relaxed font-normal">
                    {item.description}
                  </p>
                </div>

                <div className="md:col-span-4 rounded overflow-hidden border border-neutral-300 dark:border-neutral-700 group-hover:border-[#F26A21]/50 transition-colors h-36 bg-neutral-900">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
