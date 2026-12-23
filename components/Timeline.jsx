'use client';

import { useEffect, useRef, useState } from 'react';
import { TIMELINE } from '@/data/haikyuuData';
import { motion } from 'motion/react';
import { Feather } from 'lucide-react';
import DecodedImage from './DecodedImage';
import {
  ScrollReveal,
  HeadingReveal,
  LeadTextReveal,
  DepthLayer,
  MaskReveal,
  ScrollProgressSpine,
  MOTION_TOKENS,
  usePrefersReducedMotion,
  useRepeatableInView,
  useIsCompactViewport,
} from './MotionSystem';

function useFocalChapter(targetRef, disabled) {
  const [isFocal, setIsFocal] = useState(false);

  useEffect(() => {
    const node = targetRef.current;
    if (disabled || !node) return undefined;
    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) {
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        setIsFocal(entry.isIntersecting);
      },
      {
        rootMargin: '-28% 0px -28% 0px',
        threshold: [0, 0.1],
      }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [targetRef, disabled]);

  return disabled ? false : isFocal;
}

function TimelineChapter({ item, idx, total, prefersReducedMotion, isCompact }) {
  const [imgError, setImgError] = useState(false);
  const { ref: chapterRef, isVisible: isRevealed } = useRepeatableInView({
    entryThreshold: MOTION_TOKENS.observer.entryThreshold,
    disabled: prefersReducedMotion,
    once: true,
  });
  const isFocal = useFocalChapter(chapterRef, prefersReducedMotion);

  const isImageLeft = idx % 2 === 0;
  const chapterNumber = String(idx + 1).padStart(2, '0');
  const totalChapters = String(total).padStart(2, '0');
  const ease = MOTION_TOKENS.ease.editorial;
  const isNodeHighlighted = prefersReducedMotion || isFocal;

  return (
    <article
      ref={chapterRef}
      aria-labelledby={`chapter-title-${chapterNumber}`}
      className="relative pl-8 sm:pl-10 md:pl-0 grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_44px_minmax(0,1fr)] lg:grid-cols-[minmax(0,1fr)_64px_minmax(0,1fr)] md:grid-rows-[minmax(min-content,0.6fr)_minmax(min-content,1.4fr)] gap-y-4 md:gap-y-0"
    >
      {/* Layer 0 — Faint Oversized Drifting Chapter Numeral */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -top-5 sm:-top-8 z-0 overflow-hidden select-none ${
          isImageLeft
            ? 'right-1 md:right-auto md:left-[calc(50%+1.75rem)] lg:left-[calc(50%+2.5rem)]'
            : 'right-1 md:right-[calc(50%+1.75rem)] lg:right-[calc(50%+2.5rem)]'
        }`}
      >
        <DepthLayer offset={isCompact ? 6 : 24}>
          <span
            data-focal={isFocal ? 'true' : 'false'}
            className="timeline-numeral-bg font-display tabular-nums text-[clamp(4.6rem,11vw,9.5rem)] leading-none tracking-[-0.06em]"
          >
            {chapterNumber}
          </span>
        </DepthLayer>
      </div>

      {/* Mobile Left-Rail Node */}
      <div
        aria-hidden="true"
        className="md:hidden absolute left-[3px] top-2 z-20 flex items-center justify-center"
      >
        <span
          className={`block w-3 h-3 rounded-full border-2 transition-[background-color,border-color,transform,box-shadow] duration-250 ${
            isNodeHighlighted
              ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)] scale-[1.18] timeline-node-active'
              : isRevealed
                ? 'bg-[var(--bg-canvas)] border-[var(--accent-primary)] scale-100'
                : 'bg-[var(--bg-canvas)] border-[var(--border-strong)] scale-95'
          }`}
        />
      </div>

      {/* Desktop Center-Spine Node */}
      <div
        aria-hidden="true"
        className="hidden md:flex md:col-start-2 md:row-start-1 md:self-end md:pb-[7px] relative z-20 items-center justify-center"
      >
        <span
          className={`absolute top-1/2 -translate-y-[calc(50%+3.5px)] h-px transition-[background-color,opacity] duration-300 ${
            isImageLeft ? 'left-1/2 w-5 lg:w-7' : 'right-1/2 w-5 lg:w-7'
          } ${
            isNodeHighlighted
              ? 'bg-[var(--accent-primary)] opacity-85'
              : 'bg-[var(--border-subtle)] opacity-75'
          }`}
        />
        <span
          className={`relative block w-3 h-3 rounded-full border-2 transition-[background-color,border-color,transform,box-shadow] duration-250 ${
            isNodeHighlighted
              ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)] scale-[1.22] timeline-node-active'
              : isRevealed
                ? 'bg-[var(--bg-canvas)] border-[var(--accent-primary)] scale-100'
                : 'bg-[var(--bg-canvas)] border-[var(--border-strong)] scale-95'
          }`}
        />
      </div>

      {/* Chapter Number & Date */}
      <div
        className={`relative z-10 order-1 md:row-start-1 md:self-end ${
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
          <div className="pb-3 theme-border-b">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <motion.div
                initial={false}
                animate={
                  prefersReducedMotion || isRevealed
                    ? { opacity: 1, y: 0 }
                    : { opacity: 0, y: 12 }
                }
                transition={{ duration: 0.45, ease }}
                className="flex items-baseline gap-1.5"
              >
                <span
                  className={`font-mono text-3xl sm:text-4xl lg:text-[2.6rem] font-semibold leading-none tracking-tight tabular-nums transition-colors duration-250 ${
                    isNodeHighlighted
                      ? 'text-[var(--accent-primary)]'
                      : 'text-[var(--text-primary)]'
                  }`}
                >
                  {chapterNumber}
                </span>
                <span className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
                  / {totalChapters}
                </span>
              </motion.div>

              <motion.span
                initial={false}
                animate={
                  prefersReducedMotion || isRevealed
                    ? { opacity: 1, y: 0 }
                    : { opacity: 0, y: 8 }
                }
                transition={{
                  duration: 0.44,
                  delay: !prefersReducedMotion && isRevealed ? 0.05 : 0,
                  ease,
                }}
                className="text-xs font-medium text-[var(--text-muted)]"
              >
                {item.date}
              </motion.span>
            </div>
          </div>
        </div>
      </div>

      {/* Landscape Chapter Artwork (Directional MaskReveal + Inner Scale Settle) */}
      <div
        className={`relative z-10 order-2 md:row-start-1 md:row-span-2 md:self-center ${
          isImageLeft
            ? 'md:col-start-1 md:pr-4 lg:pr-8'
            : 'md:col-start-3 md:pl-4 lg:pl-8'
        }`}
      >
        <figure className="group relative">
          <div className="relative w-full aspect-[1672/941] rounded-xl overflow-hidden theme-border group-hover:border-[var(--accent-primary)] bg-[var(--bg-media)] shadow-[var(--shadow-card)] transition-colors duration-200">
            <MaskReveal
              direction={isCompact ? 'up' : isImageLeft ? 'right' : 'left'}
              delay={0.04}
              duration={0.64}
              settleScale={[1.04, 1]}
              once
              className="absolute inset-0 w-full h-full overflow-hidden"
            >
              {!imgError ? (
                <DecodedImage
                  src={item.image}
                  alt={`${item.phase}: ${item.title} — ${item.date}`}
                  onError={() => setImgError(true)}
                  className="w-full h-full object-contain object-center block transition-transform duration-500 ease-out motion-safe:group-hover:scale-[1.02]"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[var(--bg-card)] text-[var(--text-primary)]">
                  <Feather
                    className="w-6 h-6 text-[var(--accent-primary)] mb-2"
                    aria-hidden="true"
                  />
                  <span className="font-display text-2xl">{item.title}</span>
                </div>
              )}
            </MaskReveal>
          </div>
        </figure>
      </div>

      {/* Chapter Title & Description */}
      <div
        className={`relative z-10 order-3 md:row-start-2 md:self-start pt-1 md:pt-5 ${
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
              prefersReducedMotion || isRevealed
                ? { opacity: 1, y: 0 }
                : { opacity: 0, y: 14 }
            }
            transition={{
              duration: 0.48,
              delay: !prefersReducedMotion && isRevealed ? 0.08 : 0,
              ease,
            }}
            className="font-display text-2xl sm:text-3xl lg:text-[2.35rem] leading-[1.02] text-[var(--text-primary)] mb-3 text-balance"
          >
            {item.title}
          </motion.h3>

          <motion.p
            initial={false}
            animate={
              prefersReducedMotion || isRevealed
                ? { opacity: 1, y: 0 }
                : { opacity: 0, y: 10 }
            }
            transition={{
              duration: 0.48,
              delay: !prefersReducedMotion && isRevealed ? 0.13 : 0,
              ease,
            }}
            className="text-[var(--text-secondary)] text-[14px] sm:text-[15px] leading-[1.7] max-w-[52ch]"
          >
            {item.description}
          </motion.p>

          {idx === total - 1 && (
            <div className="mt-4 inline-flex items-center gap-2 text-xs font-mono text-[var(--accent-primary)]">
              <Feather className="w-3.5 h-3.5" aria-hidden="true" />
              <span>National Stage Reached</span>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

export default function Timeline() {
  const timelineRef = useRef(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const isCompact = useIsCompactViewport();

  return (
    <section
      id="timeline"
      className="py-20 sm:py-28 px-4 sm:px-6 lg:px-8 paper-canvas relative theme-border-b overflow-x-clip"
    >
      <div className="max-w-[1320px] mx-auto relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14 sm:mb-20 px-2">
          <ScrollReveal
            variant="eyebrow"
            className="flex items-center justify-center gap-2 text-xs font-medium text-[var(--text-muted)] mb-4"
          >
            <span className="font-mono text-[var(--accent-primary)]">04</span>
            <span aria-hidden="true">·</span>
            <span>Chronology</span>
            <span aria-hidden="true">·</span>
            <span>The Ascent</span>
          </ScrollReveal>

          <HeadingReveal
            as="h2"
            primaryText="The"
            accentText="journey"
            className="font-display text-[clamp(2.4rem,5.5vw,4.5rem)] leading-[0.98] text-[var(--text-primary)] mb-5"
          />

          <LeadTextReveal
            text="From an empty junior high gym to the roaring court of the Spring High Nationals."
            className="text-[var(--text-secondary)] text-base sm:text-lg leading-[1.65] max-w-[56ch] mx-auto"
          />
        </div>

        {/* Continuous Scroll-Scrubbed Spine */}
        <div ref={timelineRef} className="relative">
          {/* Mobile Left-Rail Progress Spine */}
          <ScrollProgressSpine
            targetRef={timelineRef}
            className="md:hidden absolute left-[8.5px] top-2 bottom-2 w-px"
          />

          {/* Desktop Centered Progress Spine */}
          <ScrollProgressSpine
            targetRef={timelineRef}
            showCaps
            className="hidden md:block absolute left-1/2 -translate-x-1/2 top-0 bottom-0 w-px"
          />

          <div className="space-y-14 sm:space-y-20 lg:space-y-28 py-2 md:py-6">
            {TIMELINE.map((item, idx) => (
              <TimelineChapter
                key={item.phase}
                item={item}
                idx={idx}
                total={TIMELINE.length}
                prefersReducedMotion={prefersReducedMotion}
                isCompact={isCompact}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
