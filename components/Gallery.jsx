'use client';

import {
  Fragment,
  useState,
  useRef,
  useEffect,
  useCallback,
  useId,
  useSyncExternalStore,
  memo,
} from 'react';
import { createPortal } from 'react-dom';
import { GALLERY_ITEMS } from '@/data/haikyuuData';
import {
  X,
  Maximize2,
  Feather,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import DecodedImage from './DecodedImage';
import BlobButton from './BlobButton';
import {
  ScrollReveal,
  HeadingReveal,
  LeadTextReveal,
  MOTION_TOKENS,
  usePrefersReducedMotion,
  useRepeatableInView,
} from './MotionSystem';

const PRINT_EASE = MOTION_TOKENS.ease.editorial;

const subscribeNoop = () => () => {};
const getClientTrue = () => true;
const getServerFalse = () => false;

const MOBILE_MQ = '(max-width: 767px)';
const subscribeMobileMq = (callback) => {
  if (typeof window === 'undefined' || !window.matchMedia) return () => {};
  const mq = window.matchMedia(MOBILE_MQ);
  if (mq.addEventListener) {
    mq.addEventListener('change', callback);
    return () => mq.removeEventListener('change', callback);
  }
  mq.addListener(callback);
  return () => mq.removeListener(callback);
};
const getMobileSnapshot = () => {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia(MOBILE_MQ).matches;
};
const getMobileServerSnapshot = () => false;

function useIsMobileViewport() {
  return useSyncExternalStore(
    subscribeMobileMq,
    getMobileSnapshot,
    getMobileServerSnapshot
  );
}

function useTypewriter(text, { startDelay = 880, disabled = false } = {}) {
  const [typedCount, setTypedCount] = useState(() =>
    disabled ? text.length : 0
  );
  const [showCaret, setShowCaret] = useState(() => !disabled);
  const timersRef = useRef({ step: null, caret: null });

  const clearTimers = useCallback(() => {
    if (timersRef.current.step !== null) {
      window.clearTimeout(timersRef.current.step);
      timersRef.current.step = null;
    }
    if (timersRef.current.caret !== null) {
      window.clearTimeout(timersRef.current.caret);
      timersRef.current.caret = null;
    }
  }, []);

  const instantFinish = useCallback(() => {
    clearTimers();
    setTypedCount(text.length);
    setShowCaret(false);
  }, [clearTimers, text.length]);

  useEffect(() => {
    if (disabled) {
      clearTimers();
      return undefined;
    }

    const totalLen = text.length;
    if (totalLen === 0) return undefined;

    // Clamp per-char cadence to 12–26ms targeting ~1.3s–2.0s total duration
    const charDelay = Math.min(
      26,
      Math.max(12, Math.round(1600 / Math.max(1, totalLen)))
    );

    let index = 0;
    const tick = () => {
      index += 1;
      setTypedCount(index);
      if (index < totalLen) {
        timersRef.current.step = window.setTimeout(tick, charDelay);
      } else {
        timersRef.current.step = null;
        timersRef.current.caret = window.setTimeout(() => {
          setShowCaret(false);
          timersRef.current.caret = null;
        }, 400);
      }
    };

    timersRef.current.step = window.setTimeout(tick, startDelay);

    return clearTimers;
  }, [text, startDelay, disabled, clearTimers]);

  const effectiveTyped = disabled ? text : text.slice(0, typedCount);
  const isComplete = disabled || typedCount >= text.length;
  const effectiveCaret = !disabled && showCaret;

  return {
    typedText: effectiveTyped,
    isComplete,
    showCaret: effectiveCaret,
    instantFinish,
  };
}

const PrintedArtworkFrame = memo(function PrintedArtworkFrame({
  item,
  show,
  prefersReducedMotion,
  onInspect,
  className = '',
}) {
  const [imgError, setImgError] = useState(false);

  return (
    <div
      className={`relative w-full h-full min-h-0 flex items-center justify-center ${className}`}
    >
      <button
        type="button"
        onClick={(e) => onInspect(item, e.currentTarget)}
        aria-label={`Inspect ${item.title} (${item.refNumber}) in full screen`}
        className="group relative gallery-plate-media w-full flex items-center justify-center bg-[var(--bg-canvas-alt)] rounded-xl theme-border p-2.5 sm:p-4 overflow-hidden cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-card)]"
      >
        {/* Restrained corner registration ticks framing the print mat without obscuring artwork */}
        <span
          aria-hidden="true"
          className="pointer-events-none hidden sm:block absolute top-2 left-2 w-2.5 h-2.5 border-t border-l border-[var(--border-strong)] opacity-60 z-10"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none hidden sm:block absolute bottom-2 right-2 w-2.5 h-2.5 border-b border-r border-[var(--border-strong)] opacity-60 z-10"
        />
        <motion.div
          initial={false}
          animate={show ? { y: 0, opacity: 1 } : { y: 8, opacity: 0.4 }}
          transition={{
            duration: prefersReducedMotion ? 0 : 0.45,
            ease: PRINT_EASE,
          }}
          className="relative w-full h-full flex items-center justify-center"
        >
          {!imgError ? (
            <DecodedImage
              src={item.image}
              alt={`${item.title} — ${item.category}`}
              width={item.width}
              height={item.height}
              onError={() => setImgError(true)}
              className="max-w-full max-h-full w-auto h-auto object-contain object-center block transition-transform duration-500 ease-out motion-safe:group-hover:scale-[1.018]"
            />
          ) : (
            <div className="w-full h-full min-h-[180px] flex flex-col items-center justify-center p-6 text-center bg-[var(--bg-media)] text-[#F4F1EA]">
              <Feather
                className="w-6 h-6 text-[var(--accent-primary)] mb-2"
                aria-hidden="true"
              />
              <span className="font-display text-2xl">{item.title}</span>
            </div>
          )}
        </motion.div>

        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-black/80 text-[#F4F1EA] text-[11px] font-medium border border-white/15 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-150 z-20"
        >
          <Maximize2 className="w-3 h-3 text-[#FF8861]" />
          <span>Expand</span>
        </span>
      </button>
    </div>
  );
});

function SheetMetadataStrip({ item, isActive = false, className = '' }) {
  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-x-3 gap-y-1 pb-2.5 theme-border-b ${className}`}
    >
      <div className="flex items-center gap-2 text-xs font-medium">
        <span
          aria-hidden="true"
          className={`w-1.5 h-1.5 rounded-full transition-colors duration-200 ${
            isActive ? 'bg-[var(--accent-primary)]' : 'bg-[var(--border-strong)]'
          }`}
        />
        <span className="font-mono text-[var(--accent-primary)] tabular-nums">
          {item.refNumber}
        </span>
        <span aria-hidden="true" className="text-[var(--text-muted)]">
          ·
        </span>
        <span className="text-[var(--text-primary)]">{item.category}</span>
      </div>

      <div className="flex items-center gap-1.5 text-[11px] font-mono text-[var(--text-muted)]">
        <span>{item.archiveCode}</span>
        <span aria-hidden="true" className="hidden sm:inline">
          ·
        </span>
        <span className="hidden sm:inline">Archival Print</span>
      </div>
    </div>
  );
}

function SheetEditorialBlock({
  item,
  isActive = false,
  show,
  prefersReducedMotion,
  onInspect,
  closingColophon = false,
  className = '',
}) {
  return (
    <div className={`flex flex-col ${className}`}>
      <div className="hidden lg:block">
        <SheetMetadataStrip item={item} isActive={isActive} />
      </div>

      <div className="flex flex-col justify-center">
        <motion.h3
          id={`memory-title-${item.id}`}
          initial={false}
          animate={show ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
          transition={{
            duration: prefersReducedMotion ? 0 : 0.42,
            delay: !prefersReducedMotion && show ? 0.06 : 0,
            ease: PRINT_EASE,
          }}
          className="font-display text-xl sm:text-3xl lg:text-[2.4rem] leading-[1.04] text-[var(--text-primary)] lg:mt-5 mb-1.5 sm:mb-2 lg:mb-3 text-balance"
        >
          {item.title}
        </motion.h3>

        <motion.div
          initial={false}
          animate={show ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
          transition={{
            duration: prefersReducedMotion ? 0 : 0.44,
            delay: !prefersReducedMotion && show ? 0.1 : 0,
            ease: PRINT_EASE,
          }}
        >
          <p className="text-[var(--text-secondary)] text-[12.5px] sm:text-sm lg:text-[15px] leading-[1.5] sm:leading-[1.62] max-w-[44ch]">
            {item.description}
          </p>

          <div className="mt-2.5 sm:mt-4 lg:mt-6 flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
            <BlobButton
              type="button"
              variant="secondary"
              onClick={(e) => onInspect(item, e.currentTarget)}
              className="min-h-[42px] sm:min-h-[44px] px-5 py-2 text-xs font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
            >
              <Maximize2
                className="w-3.5 h-3.5 text-[var(--accent-primary)] blob-icon-accent"
                aria-hidden="true"
              />
              <span>Inspect Print</span>
            </BlobButton>

            {closingColophon && (
              <div className="flex items-center gap-1.5 text-xs font-mono text-[var(--text-muted)]">
                <Feather
                  className="w-3.5 h-3.5 text-[var(--accent-primary)]"
                  aria-hidden="true"
                />
                <span>End of Archive</span>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}

function MemorySheet({
  item,
  index,
  isLast,
  isActive,
  prefersReducedMotion,
  registerSlotNode,
  registerCardNode,
  onInspect,
}) {
  const { ref: inViewRef, isVisible } = useRepeatableInView({
    entryThreshold: MOTION_TOKENS.observer.entryThreshold,
    disabled: prefersReducedMotion,
    once: true,
  });

  const setCardRef = useCallback(
    (node) => {
      inViewRef.current = node;
      registerCardNode(index, node);
    },
    [inViewRef, registerCardNode, index]
  );

  const show = prefersReducedMotion || isVisible || isActive;
  const layoutMode = index;

  return (
    <Fragment>
      {/* Non-sticky flow anchor directly above this plate so scroll-to-plate & active index sync
          always measure the true document-flow position even while sticky cards are pinned. */}
      <div
        ref={(node) => registerSlotNode(index, node)}
        data-plate-slot={index}
        aria-hidden="true"
        className="h-0 w-full pointer-events-none"
      />

      {/* Untransformed sticky wrapper sharing the exact same sticky box height & offset across all six plates */}
      <div
        style={{ zIndex: 10 + index }}
        className="gallery-plate-sticky w-full"
      >
        <article
          ref={setCardRef}
          id={`memory-plate-${item.id}`}
          data-memory-index={index}
          aria-labelledby={`memory-title-${item.id}`}
          className="gallery-plate-card gallery-plate-height relative w-full surface-card bg-[var(--bg-card)] rounded-2xl overflow-hidden flex flex-col"
        >
          {/* Crisp Top Hairline Accent */}
          <motion.div
            aria-hidden="true"
            initial={false}
            animate={
              show ? { scaleX: 1, opacity: isActive ? 1 : 0.65 } : { scaleX: 0, opacity: 0 }
            }
            transition={{
              duration: prefersReducedMotion ? 0 : 0.48,
              ease: PRINT_EASE,
            }}
            style={{ transformOrigin: 'left' }}
            className="relative z-10 h-[2px] w-full shrink-0 bg-gradient-to-r from-[var(--accent-primary)] via-[var(--accent-primary)]/45 to-transparent"
          />

          <div className="relative z-10 flex-1 min-h-0 p-3.5 sm:p-6 lg:p-8 xl:p-10 flex flex-col">
            <div className="lg:hidden shrink-0 mb-2 sm:mb-3">
              <SheetMetadataStrip item={item} isActive={isActive} />
            </div>

            {(layoutMode === 0 || layoutMode === 3) && (
              <div className="flex-1 min-h-0 flex flex-col lg:grid lg:grid-cols-12 gap-2.5 sm:gap-5 lg:gap-10">
                <div className="flex-1 min-h-0 lg:col-span-7 flex items-center justify-center">
                  <PrintedArtworkFrame
                    item={item}
                    show={show}
                    prefersReducedMotion={prefersReducedMotion}
                    onInspect={onInspect}
                  />
                </div>

                <div className="shrink-0 lg:shrink lg:h-full lg:col-span-5 flex flex-col lg:justify-between">
                  <SheetEditorialBlock
                    item={item}
                    isActive={isActive}
                    show={show}
                    prefersReducedMotion={prefersReducedMotion}
                    onInspect={onInspect}
                    className="lg:h-full lg:justify-between"
                  />
                </div>
              </div>
            )}

            {(layoutMode === 1 || layoutMode === 5) && (
              <div className="flex-1 min-h-0 flex flex-col lg:grid lg:grid-cols-12 gap-2.5 sm:gap-5 lg:gap-10">
                <div className="order-2 lg:order-1 shrink-0 lg:shrink lg:h-full lg:col-span-5 flex flex-col lg:justify-between">
                  <SheetEditorialBlock
                    item={item}
                    isActive={isActive}
                    show={show}
                    prefersReducedMotion={prefersReducedMotion}
                    onInspect={onInspect}
                    closingColophon={layoutMode === 5}
                    className="lg:h-full lg:justify-between"
                  />
                </div>

                <div className="order-1 lg:order-2 flex-1 min-h-0 lg:col-span-7 flex items-center justify-center">
                  <PrintedArtworkFrame
                    item={item}
                    show={show}
                    prefersReducedMotion={prefersReducedMotion}
                    onInspect={onInspect}
                  />
                </div>
              </div>
            )}

            {(layoutMode === 2 || layoutMode === 4) && (
              <div className="flex-1 min-h-0 flex flex-col gap-2.5 sm:gap-4 lg:gap-5">
                {layoutMode === 4 && (
                  <div className="hidden lg:block shrink-0">
                    <SheetMetadataStrip item={item} isActive={isActive} />
                  </div>
                )}

                <div className="flex-1 min-h-0 flex items-center justify-center">
                  <PrintedArtworkFrame
                    item={item}
                    show={show}
                    prefersReducedMotion={prefersReducedMotion}
                    onInspect={onInspect}
                    className="max-w-[540px]"
                  />
                </div>

                <div className="shrink-0 pt-2 sm:pt-3.5 theme-border-t grid grid-cols-1 lg:grid-cols-12 gap-2 sm:gap-4 lg:gap-8 items-end">
                  <div className="lg:col-span-6">
                    {layoutMode === 2 && (
                      <div className="hidden lg:flex items-center gap-2 text-xs font-medium mb-1.5">
                        <span className="font-mono text-[var(--accent-primary)] tabular-nums">
                          {item.refNumber}
                        </span>
                        <span
                          aria-hidden="true"
                          className="text-[var(--text-muted)]"
                        >
                          ·
                        </span>
                        <span className="text-[var(--text-primary)]">
                          {item.category}
                        </span>
                        <span
                          aria-hidden="true"
                          className="text-[var(--text-muted)]"
                        >
                          ·
                        </span>
                        <span className="font-mono text-[var(--text-muted)]">
                          {item.archiveCode}
                        </span>
                      </div>
                    )}
                    <h3
                      id={`memory-title-${item.id}`}
                      className="font-display text-xl sm:text-3xl lg:text-[2.25rem] leading-[1.04] text-[var(--text-primary)] text-balance"
                    >
                      {item.title}
                    </h3>
                  </div>

                  <div className="lg:col-span-6 flex flex-col sm:flex-row lg:flex-col xl:flex-row sm:items-center lg:items-start xl:items-center justify-between gap-2 sm:gap-3">
                    <p className="text-[var(--text-secondary)] text-[12.5px] sm:text-sm leading-[1.5] sm:leading-[1.6] max-w-[40ch]">
                      {item.description}
                    </p>
                    <BlobButton
                      type="button"
                      variant="secondary"
                      onClick={(e) => onInspect(item, e.currentTarget)}
                      className="min-h-[42px] sm:min-h-[44px] px-5 py-2 text-xs font-semibold shrink-0 self-start focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                    >
                      <Maximize2
                        className="w-3.5 h-3.5 text-[var(--accent-primary)] blob-icon-accent"
                        aria-hidden="true"
                      />
                      <span>Inspect Print</span>
                    </BlobButton>
                  </div>
                </div>
              </div>
            )}
          </div>
        </article>
      </div>

      {/* Normal-flow inter-plate spacing outside the sticky wrapper so Plate 05 keeps zero extra bottom margin */}
      {!isLast && (
        <div
          aria-hidden="true"
          className="h-14 sm:h-16 md:h-20 lg:h-24 w-full pointer-events-none shrink-0"
        />
      )}
    </Fragment>
  );
}

function LightboxStage({
  item,
  index,
  totalItems,
  prefersReducedMotion,
  isMobile,
  onPrev,
  onNext,
  onClose,
}) {
  const rawId = useId();
  const maskId = `ko-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const [koDone, setKoDone] = useState(prefersReducedMotion);
  const touchStartXRef = useRef(null);
  const touchStartYRef = useRef(null);

  const { typedText, isComplete, showCaret, instantFinish } = useTypewriter(
    item.description,
    {
      startDelay: 880,
      disabled: prefersReducedMotion,
    }
  );

  // Safety fallback so knockout overlay always unmounts cleanly even if tab is backgrounded
  useEffect(() => {
    if (prefersReducedMotion || koDone) return undefined;
    const timer = window.setTimeout(() => {
      setKoDone(true);
    }, 800);
    return () => window.clearTimeout(timer);
  }, [prefersReducedMotion, koDone]);

  const showKnockout = !prefersReducedMotion && !koDone;

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="relative w-full max-w-5xl max-h-[calc(100dvh-2rem)] sm:max-h-[calc(100dvh-3rem)] flex flex-col md:flex-row items-stretch justify-center"
    >
      {/* Beat 1 + Print Artwork Frame (sits above card slide-out at z-20) */}
      <div className="relative flex-1 min-w-0 min-h-0 flex items-center justify-center">
        {/* Ambient radial glow blooming behind print frame and card */}
        {!prefersReducedMotion && (
          <div
            aria-hidden="true"
            className="print-lightbox-glow absolute -inset-5 sm:-inset-8 z-0 rounded-3xl pointer-events-none"
          />
        )}

        <div
          onTouchStart={(e) => {
            if (!e.touches?.length) return;
            touchStartXRef.current = e.touches[0].clientX;
            touchStartYRef.current = e.touches[0].clientY;
          }}
          onTouchEnd={(e) => {
            if (
              touchStartXRef.current === null ||
              touchStartYRef.current === null ||
              !e.changedTouches?.length
            ) {
              return;
            }
            const dx = e.changedTouches[0].clientX - touchStartXRef.current;
            const dy = e.changedTouches[0].clientY - touchStartYRef.current;
            touchStartXRef.current = null;
            touchStartYRef.current = null;
            if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) {
              if (dx < 0) onNext();
              else onPrev();
            }
          }}
          className="relative z-20 w-full h-full min-h-[220px] max-h-[54dvh] md:max-h-[78dvh] bg-[var(--gallery-lightbox-frame)] theme-border rounded-t-2xl md:rounded-l-2xl md:rounded-tr-none overflow-hidden shadow-[0_24px_64px_rgba(0,0,0,0.42)] flex items-center justify-center p-2 sm:p-5"
        >
          {/* Beat 1: Subtle scale settle (1.12 -> 1.0) */}
          <motion.div
            initial={prefersReducedMotion ? false : { scale: 1.12 }}
            animate={{ scale: 1 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.72,
              ease: PRINT_EASE,
            }}
            className="w-full h-full flex items-center justify-center"
          >
            <DecodedImage
              src={item.image}
              alt={`${item.title} — ${item.category}`}
              width={item.width}
              height={item.height}
              className="max-w-full max-h-[50dvh] md:max-h-[72dvh] w-auto h-auto object-contain object-center select-none"
            />
          </motion.div>

          {/* Beat 1: Inline SVG Text Knockout mask zooming from the dead-center stem of "I" */}
          {showKnockout && (
            <div
              aria-hidden="true"
              onAnimationEnd={(e) => {
                if (e.target === e.currentTarget) setKoDone(true);
              }}
              className="ko-overlay absolute inset-0 z-30 pointer-events-none"
            >
              <svg
                viewBox="0 0 1000 700"
                preserveAspectRatio="xMidYMid slice"
                className="w-full h-full block"
              >
                <defs>
                  <mask id={maskId}>
                    <rect x="0" y="0" width="1000" height="700" fill="#ffffff" />
                    <g className="ko-mask-group">
                      <text
                        x="500"
                        y="350"
                        textAnchor="middle"
                        dominantBaseline="central"
                        fill="#000000"
                        fontFamily="var(--font-display)"
                        fontWeight="800"
                        fontSize="240"
                        letterSpacing="0.01em"
                      >
                        PRINT
                      </text>
                    </g>
                  </mask>
                </defs>
                <rect
                  x="0"
                  y="0"
                  width="1000"
                  height="700"
                  fill="var(--gallery-ko-surface)"
                  mask={`url(#${maskId})`}
                />
              </svg>
            </div>
          )}
        </div>
      </div>

      {/* Beat 2: Archival info panel emerges cleanly from behind the print frame (z-10) */}
      <div className="relative z-10 overflow-hidden shrink-0 md:w-[330px] lg:w-[370px] flex -mt-px md:mt-0 md:-ml-px rounded-b-2xl md:rounded-bl-none md:rounded-r-2xl">
        <motion.div
          initial={
            prefersReducedMotion
              ? false
              : isMobile
              ? { y: -44, opacity: 0 }
              : { x: '-100%', opacity: 0 }
          }
          animate={{ x: 0, y: 0, opacity: 1 }}
          transition={{
            duration: prefersReducedMotion ? 0 : 0.48,
            delay: prefersReducedMotion ? 0 : 0.46,
            ease: PRINT_EASE,
          }}
          className="w-full bg-[var(--gallery-lightbox-panel)] theme-border rounded-b-2xl md:rounded-bl-none md:rounded-r-2xl shadow-[0_24px_64px_rgba(0,0,0,0.3)] p-4 sm:p-6 flex flex-col justify-between gap-4 modal-scroll-region overflow-y-auto max-h-[38dvh] md:max-h-[78dvh]"
        >
          <div className="min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 theme-border-b">
              <div className="flex items-center gap-2 text-xs font-medium">
                <span className="font-mono text-[var(--accent-primary)] tabular-nums">
                  {item.refNumber}
                </span>
                <span aria-hidden="true" className="text-[var(--text-muted)]">
                  ·
                </span>
                <span className="text-[var(--text-primary)]">
                  {item.category}
                </span>
              </div>
              <span className="font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
                {String(index + 1).padStart(2, '0')} /{' '}
                {String(totalItems).padStart(2, '0')}
              </span>
            </div>

            <h3
              id="lightbox-title"
              className="font-display text-2xl sm:text-3xl text-[var(--text-primary)] leading-[1.05] text-balance mb-2.5 sm:mb-3"
            >
              {item.title}
            </h3>

            {/* Beat 3: Zero-shift typewriter description reveal with tap-to-complete */}
            <div
              onClick={!isComplete ? instantFinish : undefined}
              title={!isComplete ? 'Tap or click to reveal full note' : undefined}
              className={`relative text-[var(--text-secondary)] text-xs sm:text-sm leading-[1.62] ${
                !isComplete ? 'cursor-pointer select-text' : ''
              }`}
            >
              <span className="sr-only">{item.description}</span>
              <span aria-hidden="true" className="invisible block">
                {item.description}
              </span>
              <span aria-hidden="true" className="absolute inset-0 block">
                {typedText}
                {showCaret && (
                  <span
                    aria-hidden="true"
                    className="typewriter-caret inline-block w-[2px] h-[0.98em] ml-[2px] -mb-[0.12em] bg-[var(--accent-primary)] align-baseline"
                  />
                )}
              </span>
            </div>

            <div className="mt-4 pt-3 theme-border-t flex items-center justify-between gap-2 text-[11px] font-mono text-[var(--text-muted)]">
              <div className="flex items-center gap-2">
                <span>{item.archiveCode}</span>
                <span aria-hidden="true">·</span>
                <span>Karasuno Archive</span>
              </div>
              <span className="hidden sm:inline text-[10px]">
                ← / → · Esc
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 pt-1 shrink-0">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onPrev}
                aria-label="Previous print"
                className="w-11 h-11 rounded-full flex items-center justify-center theme-control hover:text-[var(--accent-primary)] active:scale-95 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onNext}
                aria-label="Next print"
                className="w-11 h-11 rounded-full flex items-center justify-center theme-control hover:text-[var(--accent-primary)] active:scale-95 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="px-5 h-11 rounded-full bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] active:scale-95 text-[var(--accent-on-primary)] text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
            >
              Close
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

export default function Gallery() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [activeImage, setActiveImage] = useState(null);
  const isClient = useSyncExternalStore(
    subscribeNoop,
    getClientTrue,
    getServerFalse
  );

  const prefersReducedMotion = usePrefersReducedMotion();
  const isMobileViewport = useIsMobileViewport();
  const sectionRef = useRef(null);
  const stackRef = useRef(null);
  const slotNodesRef = useRef([]);
  const cardNodesRef = useRef([]);
  const closeButtonRef = useRef(null);
  const lastTriggerRef = useRef(null);
  const stackConfigRef = useRef(null);

  const totalItems = GALLERY_ITEMS.length;

  const registerSlotNode = useCallback((idx, node) => {
    slotNodesRef.current[idx] = node;
  }, []);

  const registerCardNode = useCallback((idx, node) => {
    cardNodesRef.current[idx] = node;
  }, []);

  const readStackConfig = useCallback(() => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const isDesktop = vw >= 1024;
    const isTabletOrDesktopSticky = vw >= 768 && vh > 700;
    const isMobileStickyMode = vw < 768 && vh > 520;
    const isAnyStickyMode = isTabletOrDesktopSticky || isMobileStickyMode;

    const rootStyles = getComputedStyle(document.documentElement);
    const navHeight =
      Number.parseFloat(rootStyles.getPropertyValue('--nav-height')) ||
      (isDesktop ? 68 : 60);

    const mobileBarHeight = 40;
    const baseStackTop = isDesktop
      ? navHeight + 20
      : isMobileStickyMode
      ? navHeight + 46
      : navHeight + mobileBarHeight + 12;

    return {
      isDesktop,
      isAnyStickyMode,
      navHeight,
      baseStackTop,
    };
  }, []);

  const refreshStackConfig = useCallback(() => {
    const config = readStackConfig();
    stackConfigRef.current = config;
    return config;
  }, [readStackConfig]);

  // Single rAF-throttled scroll & resize coordinator:
  // Syncs active index (01–06) from non-sticky flow anchors at the shared full-cover sticky position.
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    let rafId = null;
    refreshStackConfig();

    const updateStack = () => {
      const { isAnyStickyMode, baseStackTop } =
        stackConfigRef.current || refreshStackConfig();
      const slots = slotNodesRef.current;

      // Advance active index only once an incoming plate covers most of the shared sticky frame
      let nextActive = 0;
      for (let i = 0; i < totalItems; i += 1) {
        const slot = slots[i];
        const card = cardNodesRef.current[i];
        if (!slot) continue;
        const rect = slot.getBoundingClientRect();
        const cardH = card?.offsetHeight || 520;
        const coverSwitchOffset = Math.min(64, Math.round(cardH * 0.12));
        const threshold = isAnyStickyMode
          ? baseStackTop + coverSwitchOffset
          : window.innerHeight * 0.42;
        if (rect.top <= threshold) {
          nextActive = i;
        }
      }
      setActiveIndex((prev) => (prev !== nextActive ? nextActive : prev));
    };

    const scheduleUpdate = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        updateStack();
        rafId = null;
      });
    };

    const handleLayoutChange = () => {
      refreshStackConfig();
      scheduleUpdate();
    };

    updateStack();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', handleLayoutChange, { passive: true });
    window.addEventListener('orientationchange', handleLayoutChange, {
      passive: true,
    });
    const vv = window.visualViewport;
    vv?.addEventListener('resize', handleLayoutChange, { passive: true });

    let ro;
    if (typeof ResizeObserver !== 'undefined' && stackRef.current) {
      ro = new ResizeObserver(handleLayoutChange);
      ro.observe(stackRef.current);
    }

    let mo;
    if (typeof MutationObserver !== 'undefined') {
      mo = new MutationObserver(handleLayoutChange);
      mo.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['style'],
      });
    }

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', handleLayoutChange);
      window.removeEventListener('orientationchange', handleLayoutChange);
      vv?.removeEventListener('resize', handleLayoutChange);
      if (ro) ro.disconnect();
      if (mo) mo.disconnect();
    };
  }, [refreshStackConfig, totalItems]);

  // Always scroll to the non-sticky flow anchor — never to a position: sticky card
  const scrollToMemory = useCallback(
    (idx) => {
      const slot = slotNodesRef.current[idx];
      if (!slot) return;

      const { baseStackTop } = readStackConfig();
      const slotTopInDoc = slot.getBoundingClientRect().top + window.scrollY;
      const targetScrollY = Math.max(0, slotTopInDoc - baseStackTop);

      window.scrollTo({
        top: targetScrollY,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
      setActiveIndex(idx);
    },
    [prefersReducedMotion, readStackConfig]
  );

  const openViewer = useCallback((item, triggerEl) => {
    lastTriggerRef.current = triggerEl || document.activeElement;
    setActiveImage(item);
  }, []);

  const closeViewer = useCallback(() => {
    setActiveImage(null);
    requestAnimationFrame(() => {
      if (
        lastTriggerRef.current &&
        typeof lastTriggerRef.current.focus === 'function'
      ) {
        lastTriggerRef.current.focus();
      }
    });
  }, []);

  const isLightboxOpen = Boolean(activeImage);

  useEffect(() => {
    if (!isLightboxOpen) return undefined;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusFrame = requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    return () => {
      cancelAnimationFrame(focusFrame);
      document.body.style.overflow = prevOverflow;
    };
  }, [isLightboxOpen]);

  const showPrevPrint = useCallback(() => {
    setActiveImage((curr) => {
      if (!curr) return curr;
      const currIdx = GALLERY_ITEMS.findIndex((i) => i.id === curr.id);
      return GALLERY_ITEMS[(currIdx - 1 + totalItems) % totalItems];
    });
  }, [totalItems]);

  const showNextPrint = useCallback(() => {
    setActiveImage((curr) => {
      if (!curr) return curr;
      const currIdx = GALLERY_ITEMS.findIndex((i) => i.id === curr.id);
      return GALLERY_ITEMS[(currIdx + 1) % totalItems];
    });
  }, [totalItems]);

  useEffect(() => {
    if (!isLightboxOpen) return undefined;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeViewer();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        showNextPrint();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        showPrevPrint();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isLightboxOpen, closeViewer, showNextPrint, showPrevPrint]);

  const activeViewerIdx = activeImage
    ? GALLERY_ITEMS.findIndex((i) => i.id === activeImage.id)
    : -1;

  const lightboxNode = (
    <AnimatePresence>
      {activeImage && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="lightbox-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.15 : 0.22 }}
          onClick={closeViewer}
          className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6 bg-[var(--gallery-lightbox-bg)]/95 backdrop-blur-md"
        >
          <button
            ref={closeButtonRef}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              closeViewer();
            }}
            aria-label="Close fullscreen print view"
            className="fixed top-3 right-3 sm:top-5 sm:right-5 z-40 w-11 h-11 rounded-full flex items-center justify-center theme-control hover:bg-[var(--accent-primary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-on-primary)] active:scale-95 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
          >
            <X className="w-5 h-5" />
          </button>

          <LightboxStage
            key={activeImage.id}
            item={activeImage}
            index={activeViewerIdx}
            totalItems={totalItems}
            prefersReducedMotion={prefersReducedMotion}
            isMobile={isMobileViewport}
            onPrev={showPrevPrint}
            onNext={showNextPrint}
            onClose={closeViewer}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );

  return (
    <section
      ref={sectionRef}
      id="gallery"
      className="[--gallery-mobile-stack-top:calc(var(--nav-height,60px)+46px)] [--gallery-stack-top:calc(var(--nav-height,64px)+52px)] lg:[--gallery-stack-top:calc(var(--nav-height,68px)+20px)] pt-16 sm:pt-24 pb-12 sm:pb-16 px-4 sm:px-6 lg:px-8 paper-canvas-alt relative theme-border-b overflow-x-clip"
    >
      <div className="max-w-7xl mx-auto relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-14 px-2">
          <div
            aria-hidden="true"
            className="flex items-center justify-center gap-3 mb-4"
          >
            <span className="w-8 h-px bg-[var(--border-strong)]" />
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-primary)]" />
            <span className="font-jp text-[11px] text-[var(--text-muted)] tracking-[0.12em]">
              記憶
            </span>
            <span className="w-8 h-px bg-[var(--border-strong)]" />
          </div>

          <ScrollReveal
            variant="eyebrow"
            className="flex flex-wrap items-center justify-center gap-2 text-xs font-medium text-[var(--text-muted)] mb-4"
          >
            <span className="font-mono text-[var(--accent-primary)]">05</span>
            <span aria-hidden="true">·</span>
            <span>Memory Archive</span>
            <span aria-hidden="true">·</span>
            <span>Six Printed Plates</span>
          </ScrollReveal>

          <HeadingReveal
            as="h2"
            primaryText="Frames that live"
            accentText="forever"
            className="font-display text-[clamp(2.4rem,5.5vw,4.5rem)] leading-[0.98] text-[var(--text-primary)] mb-5 text-balance"
          />

          <LeadTextReveal
            text="Six unforgettable moments. Six individual printed memories. Scroll through each plate or inspect any artwork full screen."
            className="text-[var(--text-secondary)] text-base sm:text-lg leading-[1.65] max-w-[58ch] mx-auto"
          />
        </div>

        {/* Mobile / Tablet Compact Sticky Plate Index Bar */}
        <div className="lg:hidden sticky top-[var(--nav-height,60px)] z-30 -mx-4 sm:-mx-6 px-4 sm:px-6 mb-5 bg-[var(--bg-canvas-alt)]/95 backdrop-blur-md theme-border-y">
          <nav
            aria-label="Archive memory progress"
            className="relative flex items-center justify-between h-10"
          >
            {GALLERY_ITEMS.map((item, idx) => {
              const isActive = idx === activeIndex;
              const num = String(idx + 1).padStart(2, '0');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollToMemory(idx)}
                  aria-label={`Jump to memory ${num}: ${item.title}`}
                  aria-current={isActive ? 'step' : undefined}
                  className={`relative flex-1 h-full flex items-center justify-center font-mono text-xs tabular-nums transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] ${
                    isActive
                      ? 'text-[var(--accent-primary)] font-semibold'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <span>{num}</span>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0 inset-x-2 h-[2px] bg-[var(--accent-primary)]"
                    />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sticky Desktop Index Rail + Depth-Stacking Deck */}
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-10 xl:gap-14 items-start">
          <aside
            aria-label="Archive progress index"
            className="hidden lg:block lg:w-44 shrink-0 sticky top-[var(--gallery-stack-top)] z-20 self-start pt-2"
          >
            <div className="flex items-center gap-2 text-xs font-medium text-[var(--text-muted)] mb-5">
              <Feather
                className="w-3.5 h-3.5 text-[var(--accent-primary)]"
                aria-hidden="true"
              />
              <span>Archive Index</span>
            </div>

            <div className="relative pl-4">
              <div
                aria-hidden="true"
                className="absolute left-0 top-1.5 bottom-1.5 w-px bg-[var(--border-subtle)]"
              >
                <motion.div
                  initial={false}
                  animate={{ scaleY: (activeIndex + 1) / totalItems }}
                  transition={{
                    duration: prefersReducedMotion ? 0 : 0.32,
                    ease: PRINT_EASE,
                  }}
                  style={{ transformOrigin: 'top' }}
                  className="w-[2px] -ml-[0.5px] h-full bg-[var(--accent-primary)]"
                />
              </div>

              <ol className="flex flex-col gap-3">
                {GALLERY_ITEMS.map((item, idx) => {
                  const isActive = idx === activeIndex;
                  const num = String(idx + 1).padStart(2, '0');
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => scrollToMemory(idx)}
                        aria-current={isActive ? 'step' : undefined}
                        className="group relative w-full text-left flex items-center gap-2.5 py-1 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                      >
                        <span
                          aria-hidden="true"
                          className={`absolute -left-4 h-px transition-[width,background-color] duration-200 ${
                            isActive
                              ? 'w-3 bg-[var(--accent-primary)]'
                              : 'w-1.5 bg-[var(--border-strong)] group-hover:w-2.5'
                          }`}
                        />
                        <span
                          className={`font-mono text-xs tabular-nums transition-colors duration-150 ${
                            isActive
                              ? 'text-[var(--accent-primary)] font-semibold'
                              : 'text-[var(--text-muted)] group-hover:text-[var(--text-primary)]'
                          }`}
                        >
                          {num}
                        </span>
                        <span
                          className={`text-xs font-medium truncate transition-colors duration-150 ${
                            isActive
                              ? 'text-[var(--text-primary)]'
                              : 'text-[var(--text-muted)] group-hover:text-[var(--text-secondary)]'
                          }`}
                        >
                          {item.category}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>

            <div className="mt-7 pt-4 theme-border-t flex items-center justify-between gap-2">
              <div className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
                <span className="text-[var(--accent-primary)] font-semibold">
                  {String(activeIndex + 1).padStart(2, '0')}
                </span>{' '}
                / {String(totalItems).padStart(2, '0')}
                <span className="sr-only"> Plates</span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => scrollToMemory(Math.max(0, activeIndex - 1))}
                  disabled={activeIndex === 0}
                  aria-label="Previous plate"
                  className="w-10 h-10 rounded-full theme-control inline-flex items-center justify-center cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    scrollToMemory(Math.min(totalItems - 1, activeIndex + 1))
                  }
                  disabled={activeIndex === totalItems - 1}
                  aria-label="Next plate"
                  className="w-10 h-10 rounded-full theme-control inline-flex items-center justify-center cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                >
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </aside>

          {/* Sticky Full-Cover Print Deck (in-flow trailing spacer inside content box provides Card 06 sticky settle runway) */}
          <div
            ref={stackRef}
            className="relative flex-1 w-full min-w-0 flex flex-col"
          >
            {GALLERY_ITEMS.map((item, idx) => (
              <MemorySheet
                key={item.id}
                item={item}
                index={idx}
                isLast={idx === totalItems - 1}
                isActive={idx === activeIndex}
                prefersReducedMotion={prefersReducedMotion}
                registerSlotNode={registerSlotNode}
                registerCardNode={registerCardNode}
                onInspect={openViewer}
              />
            ))}
            <div
              aria-hidden="true"
              className="gallery-tail-spacer w-full pointer-events-none shrink-0"
            />
          </div>
        </div>
      </div>

      {/* Fullscreen Lightbox rendered via portal outside any sticky/transformed container */}
      {isClient ? createPortal(lightboxNode, document.body) : null}
    </section>
  );
}
