'use client';

import { useRef, useState } from 'react';
import { TIMELINE } from '@/data/haikyuuData';
import { motion, useScroll, useTransform } from 'motion/react';
import { Feather } from 'lucide-react';
import {
  ScrollReveal,
  HeadingReveal,
  LeadTextReveal,
  MOTION_TOKENS,
  usePrefersReducedMotion,
  useRepeatableInView,
} from './MotionSystem';

function TimelineChapter({ item, idx, total, prefersReducedMotion }) {
  const [imgError, setImgError] = useState(false);
  const { ref: chapterRef, isVisible } = useRepeatableInView({
    entryThreshold: MOTION_TOKENS.observer.entryThreshold,
    disabled: prefersReducedMotion,
  });

  const isImageLeft = idx % 2 === 0;
  const chapterNumber = String(idx + 1).padStart(2, '0');
  const totalChapters = String(total).padStart(2, '0');

  const imageClipHidden = isImageLeft
    ? 'inset(0% 100% 0% 0%)'
    : 'inset(0% 0% 0% 100%)';

  const ease = MOTION_TOKENS.ease.cinematic;

  return (
    <article
      ref={chapterRef}
      aria-labelledby={`chapter-title-${chapterNumber}`}
      className="relative pl-7 sm:pl-9 md:pl-0 grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_44px_minmax(0,1fr)] lg:grid-cols-[minmax(0,1fr)_64px_minmax(0,1fr)] md:grid-rows-[minmax(min-content,0.68fr)_minmax(min-content,1.32fr)] gap-y-4 md:gap-y-0"
    >
      {/* Mobile Left-Rail Milestone Marker */}
      <div
        aria-hidden="true"
        className="md:hidden absolute left-[2.5px] top-2.5 z-20 flex items-center justify-center"
      >
        <span
          className={`block w-3.5 h-3.5 rounded-full border-2 transition-all duration-300 ${
            isVisible
              ? 'bg-[#F26A21] border-[#F26A21] ring-4 ring-[#F26A21]/18 scale-100'
              : 'bg-[#F5F2EA] dark:bg-[#101010] border-neutral-400 dark:border-neutral-600 scale-90'
          }`}
        />
      </div>

      {/* Desktop/Tablet Center-Spine Milestone Marker */}
      <div
        aria-hidden="true"
        className="hidden md:flex md:col-start-2 md:row-start-1 md:self-end md:pb-[7px] relative z-20 items-center justify-center"
      >
        {/* Subtle Horizontal Hairline Connector toward Text Column */}
        <span
          className={`absolute top-1/2 -translate-y-[calc(50%+3.5px)] h-px transition-all duration-500 ${
            isImageLeft ? 'left-1/2 w-5 lg:w-7' : 'right-1/2 w-5 lg:w-7'
          } ${
            isVisible
              ? 'bg-[#F26A21]/55 opacity-100'
              : 'bg-neutral-900/15 dark:bg-white/15 opacity-60'
          }`}
        />
        <span
          className={`relative block w-3 h-3 rounded-full border-2 transition-all duration-300 ${
            isVisible
              ? 'bg-[#F26A21] border-[#F26A21] ring-[5px] ring-[#F26A21]/16 scale-105'
              : 'bg-[#F5F2EA] dark:bg-[#101010] border-neutral-400 dark:border-neutral-600 scale-95'
          }`}
        />
      </div>

      {/* 1. Chapter Number & Era Label */}
      <div
        className={`order-1 md:row-start-1 md:self-end ${
          isImageLeft
            ? 'md:col-start-3 md:pl-5 lg:pl-9'
            : 'md:col-start-1 md:pr-5 lg:pr-9'
        }`}
      >
        <div
          className={`w-full max-w-[520px] ${
            !isImageLeft ? 'md:ml-auto' : ''
          }`}
        >
          <div className="pb-3 md:pb-3.5 border-b border-neutral-900/14 dark:border-white/14">
            <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between md:flex-col lg:flex-row lg:items-baseline lg:justify-between gap-1.5">
              <motion.div
                initial={false}
                animate={
                  prefersReducedMotion || isVisible
                    ? { opacity: 1, y: 0 }
                    : { opacity: 0, y: 14 }
                }
                transition={{
                  duration: 0.52,
                  delay: !prefersReducedMotion && isVisible ? 0.04 : 0,
                  ease,
                }}
                className="flex items-baseline gap-1.5"
              >
                <span
                  className={`font-display text-4xl sm:text-5xl lg:text-[3.4rem] leading-none tracking-tight tabular-nums transition-colors duration-300 ${
                    isVisible
                      ? 'text-[#F26A21]'
                      : 'text-neutral-500 dark:text-neutral-500'
                  }`}
                >
                  {chapterNumber}
                </span>
                <span className="font-mono text-[11px] sm:text-xs font-medium tracking-[0.2em] text-neutral-500 dark:text-neutral-400 tabular-nums">
                  / {totalChapters}
                </span>
              </motion.div>

              <motion.span
                initial={false}
                animate={
                  prefersReducedMotion || isVisible
                    ? { opacity: 1, y: 0 }
                    : { opacity: 0, y: 10 }
                }
                transition={{
                  duration: 0.5,
                  delay: !prefersReducedMotion && isVisible ? 0.1 : 0,
                  ease,
                }}
                className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.18em] text-neutral-600 dark:text-neutral-400 leading-snug"
              >
                {item.date}
              </motion.span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Cinematic Landscape Artwork (Preserves 1672x941 Composition with Zero Cropping) */}
      <div
        className={`order-2 md:row-start-1 md:row-span-2 md:self-center ${
          isImageLeft
            ? 'md:col-start-1 md:pr-4 lg:pr-8'
            : 'md:col-start-3 md:pl-4 lg:pl-8'
        }`}
      >
        <motion.figure
          initial={false}
          animate={
            prefersReducedMotion || isVisible
              ? { opacity: 1, clipPath: 'inset(0% 0% 0% 0%)' }
              : { opacity: 0, clipPath: imageClipHidden }
          }
          transition={{
            duration: 0.78,
            delay: !prefersReducedMotion && isVisible ? 0.05 : 0,
            ease,
          }}
          className="group relative"
        >
          <div className="relative w-full aspect-[1672/941] rounded-[3px] overflow-hidden border border-neutral-900/15 dark:border-white/15 group-hover:border-[#F26A21]/55 dark:group-hover:border-[#F26A21]/55 bg-neutral-950 shadow-[0_18px_42px_-18px_rgba(16,14,10,0.28)] dark:shadow-[0_22px_50px_-18px_rgba(0,0,0,0.8)] transition-[border-color,box-shadow] duration-300">
            {!imgError ? (
              <img
                src={item.image}
                alt={`${item.phase}: ${item.title} — ${item.date}`}
                loading={idx === 0 ? 'eager' : 'lazy'}
                decoding="async"
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full h-full object-contain object-center block transition-transform duration-700 ease-out motion-safe:group-hover:scale-[1.015]"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-neutral-900 text-neutral-300">
                <Feather
                  className="w-6 h-6 text-[#F26A21] mb-2"
                  aria-hidden="true"
                />
                <span className="font-display text-2xl tracking-wide text-white">
                  {item.title}
                </span>
              </div>
            )}
          </div>
        </motion.figure>
      </div>

      {/* 3. Chapter Heading & Editorial Description */}
      <div
        className={`order-3 md:row-start-2 md:self-start pt-1 md:pt-4 ${
          isImageLeft
            ? 'md:col-start-3 md:pl-5 lg:pl-9'
            : 'md:col-start-1 md:pr-5 lg:pr-9'
        }`}
      >
        <div
          className={`w-full max-w-[520px] ${
            !isImageLeft ? 'md:ml-auto' : ''
          }`}
        >
          <motion.h3
            id={`chapter-title-${chapterNumber}`}
            initial={false}
            animate={
              prefersReducedMotion || isVisible
                ? { opacity: 1, y: 0 }
                : { opacity: 0, y: 18 }
            }
            transition={{
              duration: 0.56,
              delay: !prefersReducedMotion && isVisible ? 0.14 : 0,
              ease,
            }}
            className="font-display text-3xl sm:text-4xl lg:text-[2.85rem] uppercase leading-[0.98] tracking-wide text-neutral-900 dark:text-neutral-50 mb-3.5 text-balance"
          >
            {item.title}
          </motion.h3>

          <motion.p
            initial={false}
            animate={
              prefersReducedMotion || isVisible
                ? { opacity: 1, y: 0 }
                : { opacity: 0, y: 14 }
            }
            transition={{
              duration: 0.56,
              delay: !prefersReducedMotion && isVisible ? 0.21 : 0,
              ease,
            }}
            className="text-neutral-700 dark:text-neutral-300 text-sm sm:text-base leading-relaxed font-normal max-w-[54ch]"
          >
            {item.description}
          </motion.p>

          <motion.div
            aria-hidden="true"
            initial={false}
            animate={
              prefersReducedMotion || isVisible
                ? { opacity: 1, scaleX: 1 }
                : { opacity: 0, scaleX: 0 }
            }
            transition={{
              duration: 0.45,
              delay: !prefersReducedMotion && isVisible ? 0.27 : 0,
              ease,
            }}
            style={{ transformOrigin: 'left' }}
            className="mt-5 flex items-center gap-2.5"
          >
            <span className="h-[2px] w-7 bg-[#F26A21]/85" />
            {idx === total - 1 && (
              <Feather className="w-3.5 h-3.5 text-[#F26A21]/75" />
            )}
          </motion.div>
        </div>
      </div>
    </article>
  );
}

export default function Timeline() {
  const timelineRef = useRef(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 72%', 'end 30%'],
  });

  const lineScaleY = useTransform(scrollYProgress, [0, 1], [0.02, 1]);

  return (
    <section
      id="timeline"
      className="py-24 sm:py-32 px-4 sm:px-6 lg:px-10 bg-[#F5F2EA] dark:bg-[#101010] relative transition-colors border-b border-neutral-300 dark:border-neutral-800 overflow-x-clip"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-halftone opacity-10 pointer-events-none"
      />

      <div className="max-w-[1340px] mx-auto relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 sm:mb-24 px-2">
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

        {/* Chronological Editorial Chapters with Continuous Journey Spine */}
        <div ref={timelineRef} className="relative">
          {/* Mobile Vertical Progress Spine (Left Edge) */}
          <div
            aria-hidden="true"
            className="md:hidden absolute left-[9px] top-2.5 bottom-2.5 w-px pointer-events-none"
          >
            <div className="absolute inset-0 bg-neutral-900/14 dark:bg-white/14" />
            <motion.div
              style={{
                scaleY: prefersReducedMotion ? 1 : lineScaleY,
                transformOrigin: 'top',
              }}
              className="absolute inset-y-0 left-[-0.25px] w-[1.5px] bg-[#F26A21]"
            />
          </div>

          {/* Desktop & Tablet Centered Vertical Journey Spine */}
          <div
            aria-hidden="true"
            className="hidden md:block absolute left-1/2 -translate-x-1/2 top-0 bottom-0 w-px pointer-events-none"
          >
            <span className="absolute top-0 -left-[4px] w-[9px] h-px bg-neutral-900/25 dark:bg-white/25" />
            <div className="absolute inset-0 bg-neutral-900/12 dark:bg-white/12" />
            <motion.div
              style={{
                scaleY: prefersReducedMotion ? 1 : lineScaleY,
                transformOrigin: 'top',
              }}
              className="absolute inset-y-0 left-[-0.25px] w-[1.5px] bg-[#F26A21]"
            />
            <span className="absolute bottom-0 -left-[4px] w-[9px] h-px bg-neutral-900/25 dark:bg-white/25" />
          </div>

          <div className="space-y-16 sm:space-y-20 md:space-y-24 lg:space-y-32 py-4 md:py-6">
            {TIMELINE.map((item, idx) => (
              <TimelineChapter
                key={item.phase}
                item={item}
                idx={idx}
                total={TIMELINE.length}
                prefersReducedMotion={prefersReducedMotion}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
