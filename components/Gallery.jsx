'use client';

import {
  Fragment,
  useState,
  useRef,
  useEffect,
  useLayoutEffect,
  useCallback,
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
import {
  ScrollReveal,
  HeadingReveal,
  LeadTextReveal,
  MOTION_TOKENS,
  usePrefersReducedMotion,
  useRepeatableInView,
} from './MotionSystem';

const PRINT_EASE = MOTION_TOKENS.ease.editorial;

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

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

const useIsoLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

// Stage 3.6 Lightbox Choreography Timing Constants
const LIGHTBOX_EASE_CSS = 'cubic-bezier(0.22, 1, 0.36, 1)';
const STEP1_ZOOM_MS = 420;
const STEP2_EXPAND_BG_MS = 420;
const STEP3_LIFT_MS = 280;
const STEP4_TYPE_DELAY_MS = 80;
const SWITCH_META_FADE_MS = 160;
const SWITCH_CROSSFADE_MS = 290;
const CARET_LINGER_MS = 350;
const CARET_FADE_MS = 280;

// Longest description across archive plates reserves modal height to eliminate layout jump
const LONGEST_GALLERY_DESCRIPTION = GALLERY_ITEMS.reduce(
  (longest, entry) =>
    entry.description.length > longest.length ? entry.description : longest,
  ''
);

function getTypeCharDelay(length, minTotalMs = 1100, maxTotalMs = 1550) {
  const safeLen = Math.max(1, length);
  const target = Math.min(maxTotalMs, Math.max(minTotalMs, safeLen * 16));
  return Math.min(24, Math.max(14, Math.round(target / safeLen)));
}

function getEraseStep(length) {
  // Dynamic backspace cadence targeting ~280ms–420ms total regardless of text length
  if (length <= 24) return { charsPerTick: 1, delayMs: 14 };
  if (length <= 56) return { charsPerTick: 2, delayMs: 14 };
  if (length <= 90) return { charsPerTick: 3, delayMs: 13 };
  return { charsPerTick: 4, delayMs: 12 };
}

function getPhaseClipPath(phase, isMobile) {
  if (phase === 'zooming' || phase === 'closed') {
    return isMobile
      ? 'inset(0% 0% 100% 0% round 0px 0px 16px 16px)'
      : 'inset(0% 100% 0% 0% round 0px 16px 16px 0px)';
  }
  return 'inset(0% 0% 0% 0% round 0px 16px 16px 0px)';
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
        className="group relative gallery-plate-media w-full flex items-center justify-center bg-[var(--bg-canvas-alt)] rounded-xl theme-border p-2 sm:p-3 overflow-hidden cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-card)]"
      >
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

function SheetMetadataStrip({ item, className = '' }) {
  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-x-3 gap-y-1 pb-2.5 theme-border-b ${className}`}
    >
      <div className="flex items-center gap-2 text-xs font-medium">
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
        <span className="hidden sm:inline">Karasuno Archive</span>
      </div>
    </div>
  );
}

function SheetEditorialBlock({
  item,
  show,
  prefersReducedMotion,
  onInspect,
  closingColophon = false,
  className = '',
}) {
  return (
    <div className={`flex flex-col ${className}`}>
      <div className="hidden lg:block">
        <SheetMetadataStrip item={item} />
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
          <div className="mt-3 sm:mt-4 lg:mt-5 flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={(e) => onInspect(item, e.currentTarget)}
              className="inline-flex items-center gap-2 min-h-[40px] sm:min-h-[44px] px-4 py-2 rounded-full theme-control text-xs font-semibold active:scale-[0.97] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
            >
              <Maximize2
                className="w-3.5 h-3.5 text-[var(--accent-primary)]"
                aria-hidden="true"
              />
              <span>Inspect Print</span>
            </button>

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
  isActive,
  prefersReducedMotion,
  registerSlotNode,
  registerCardNode,
  registerScrimNode,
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

      {/* Untransformed sticky wrapper (direct child of stack container) — avoids Safari sticky+transform bugs. */}
      <div
        style={{
          zIndex: 10 + index,
          '--plate-index': index,
        }}
        className="gallery-plate-sticky w-full mb-12 sm:mb-14 md:mb-16 lg:mb-24 last:mb-0"
      >
        <article
          ref={setCardRef}
          id={`memory-plate-${item.id}`}
          data-memory-index={index}
          aria-labelledby={`memory-title-${item.id}`}
          className="gallery-plate-card gallery-plate-height relative w-full surface-card bg-[var(--bg-card)] rounded-2xl overflow-hidden flex flex-col"
        >
          {/* Theme-aware GPU recession scrim (desktop depth stack only; stays 0 on mobile) */}
          <div
            ref={(node) => registerScrimNode(index, node)}
            aria-hidden="true"
            className="gallery-plate-scrim absolute inset-0 z-30 rounded-2xl"
          />

          {/* Crisp Top Hairline Accent (visible on peeking stacked headers) */}
          <motion.div
            aria-hidden="true"
            initial={false}
            animate={
              show ? { scaleX: 1, opacity: 1 } : { scaleX: 0, opacity: 0 }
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
              <SheetMetadataStrip item={item} />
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
                    <SheetMetadataStrip item={item} />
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

                  <div className="lg:col-span-6 flex items-center justify-start lg:justify-end">
                    <button
                      type="button"
                      onClick={(e) => onInspect(item, e.currentTarget)}
                      className="inline-flex items-center gap-2 min-h-[40px] sm:min-h-[44px] px-4 py-2 rounded-full theme-control text-xs font-semibold active:scale-[0.97] cursor-pointer shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                    >
                      <Maximize2
                        className="w-3.5 h-3.5 text-[var(--accent-primary)]"
                        aria-hidden="true"
                      />
                      <span>Inspect Print</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </article>
      </div>
    </Fragment>
  );
}

function LightboxStage({
  targetItem,
  originRect,
  prefersReducedMotion,
  isMobile,
  cancelRef,
  switchRef,
  onPrev,
  onNext,
  onClose,
}) {
  // Explicit phase state machine:
  // 'closed' | 'zooming' | 'expanding-bg' | 'lifting' | 'typing' | 'idle' | 'switching-erase' | 'switching-type'
  const [phase, setPhase] = useState(() =>
    prefersReducedMotion ? 'idle' : 'zooming'
  );
  // Displayed metadata lags during 'switching-erase' so header swaps only once text reaches ""
  const [metaItem, setMetaItem] = useState(targetItem);
  const [metaVisible, setMetaVisible] = useState(true);
  // Crossfade stack inside the stationary lifted artwork frame
  const [artworkState, setArtworkState] = useState(() => ({
    current: targetItem,
    previous: null,
    activeId: targetItem.id,
  }));
  // Description typewriter/backspace string (matching Frames 7–8 of the screen recording)
  const [displayedText, setDisplayedText] = useState(() =>
    prefersReducedMotion ? targetItem.description : ''
  );
  const [caretMode, setCaretMode] = useState('hidden'); // 'hidden' | 'blink' | 'fade'

  const stageRef = useRef(null);
  const frameWrapperRef = useRef(null);
  const touchStartXRef = useRef(null);
  const touchStartYRef = useRef(null);

  const hasMountedRef = useRef(false);
  const displayedTextRef = useRef(displayedText);
  const targetItemRef = useRef(targetItem);
  const phaseRef = useRef(phase);
  const isCancelledRef = useRef(false);
  const handlesRef = useRef({ timeouts: new Set(), rafs: new Set() });

  useEffect(() => {
    displayedTextRef.current = displayedText;
  }, [displayedText]);

  useEffect(() => {
    targetItemRef.current = targetItem;
  }, [targetItem]);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  const clearAllHandles = useCallback(() => {
    handlesRef.current.timeouts.forEach((id) => window.clearTimeout(id));
    handlesRef.current.timeouts.clear();
    handlesRef.current.rafs.forEach((id) => window.cancelAnimationFrame(id));
    handlesRef.current.rafs.clear();
  }, []);

  const scheduleTimeout = useCallback((fn, delay) => {
    const id = window.setTimeout(() => {
      handlesRef.current.timeouts.delete(id);
      if (!isCancelledRef.current) fn();
    }, delay);
    handlesRef.current.timeouts.add(id);
    return id;
  }, []);

  const scheduleRaf = useCallback((fn) => {
    const id = window.requestAnimationFrame(() => {
      handlesRef.current.rafs.delete(id);
      if (!isCancelledRef.current) fn();
    });
    handlesRef.current.rafs.add(id);
    return id;
  }, []);

  // Expose instant cancellation to Gallery.closeViewer() so timers stop before exit fade
  useEffect(() => {
    if (!cancelRef) return undefined;
    cancelRef.current = () => {
      isCancelledRef.current = true;
      clearAllHandles();
    };
    return () => {
      cancelRef.current = null;
    };
  }, [cancelRef, clearAllHandles]);

  // Ensure all timers and rAF handles are cleaned up on unmount
  useEffect(() => {
    isCancelledRef.current = false;
    return () => {
      isCancelledRef.current = true;
      clearAllHandles();
    };
  }, [clearAllHandles]);

  const runTypewriter = useCallback(
    (fullText, { minTotalMs = 1100, maxTotalMs = 1550, startDelay = 0 } = {}) => {
      const totalLen = fullText.length;
      if (totalLen === 0) {
        displayedTextRef.current = '';
        setDisplayedText('');
        setCaretMode('hidden');
        setPhase('idle');
        phaseRef.current = 'idle';
        return;
      }

      const charDelay = getTypeCharDelay(totalLen, minTotalMs, maxTotalMs);
      let cursor = 0;
      displayedTextRef.current = '';
      setDisplayedText('');
      setCaretMode('blink');

      const tick = () => {
        cursor += 1;
        const slice = fullText.slice(0, cursor);
        displayedTextRef.current = slice;
        setDisplayedText(slice);

        if (cursor < totalLen) {
          scheduleTimeout(tick, charDelay);
        } else {
          scheduleTimeout(() => {
            setCaretMode('fade');
            scheduleTimeout(() => {
              setCaretMode('hidden');
              setPhase('idle');
              phaseRef.current = 'idle';
            }, CARET_FADE_MS);
          }, CARET_LINGER_MS);
        }
      };

      if (startDelay > 0) {
        scheduleTimeout(tick, startDelay);
      } else {
        tick();
      }
    },
    [scheduleTimeout]
  );

  // Instant tap-to-complete when user clicks description during typing
  const handleInstantComplete = useCallback(() => {
    const activePhase = phaseRef.current;
    if (activePhase !== 'typing' && activePhase !== 'switching-type') return;
    clearAllHandles();
    const target = targetItemRef.current;
    setMetaItem(target);
    setMetaVisible(true);
    displayedTextRef.current = target.description;
    setDisplayedText(target.description);
    setCaretMode('hidden');
    setPhase('idle');
    phaseRef.current = 'idle';
  }, [clearAllHandles]);

  // Opening Sequence — strictly queued 4-beat choreography (runs once on mount)
  useIsoLayoutEffect(() => {
    if (hasMountedRef.current) return undefined;
    hasMountedRef.current = true;

    const frameEl = frameWrapperRef.current;
    if (prefersReducedMotion) {
      if (frameEl) {
        frameEl.style.transition = 'none';
        frameEl.style.transform = 'translate3d(0px, 0px, 0px) scale(1)';
      }
      return undefined;
    }

    // Beat 1: Measure inverse FLIP transform from clicked card's artwork container
    // and centered max-width showcase transform before the card shell emerges
    const stageEl = stageRef.current;
    let initialTransform = 'translate3d(0px, 0px, 0px) scale(0.86)';
    let expandedTransform = 'translate3d(0px, 0px, 0px) scale(1)';

    if (frameEl) {
      const targetRect = frameEl.getBoundingClientRect();
      if (targetRect.width > 8 && targetRect.height > 8) {
        if (originRect && originRect.width > 8 && originRect.height > 8) {
          const dx =
            originRect.left +
            originRect.width / 2 -
            (targetRect.left + targetRect.width / 2);
          const dy =
            originRect.top +
            originRect.height / 2 -
            (targetRect.top + targetRect.height / 2);
          const scale = Math.max(
            0.25,
            Math.min(1.6, originRect.width / targetRect.width)
          );
          initialTransform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0px) scale(${scale.toFixed(4)})`;
        }

        // Enlarge smoothly to centered near-max viewport/stage width on Step 1
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const stageRect = stageEl ? stageEl.getBoundingClientRect() : null;
        const centerX = isMobile
          ? vw / 2
          : stageRect
          ? stageRect.left + stageRect.width / 2
          : vw / 2;
        const centerY = vh / 2;
        const tx = centerX - (targetRect.left + targetRect.width / 2);
        const ty = centerY - (targetRect.top + targetRect.height / 2);
        const maxW = Math.min(
          vw - (isMobile ? 24 : 64),
          stageRect ? stageRect.width : vw - 64
        );
        const maxH = vh - (isMobile ? 104 : 64);
        const expandScale = Math.max(
          1,
          Math.min(1.42, maxW / targetRect.width, maxH / targetRect.height)
        );
        expandedTransform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0px) scale(${expandScale.toFixed(4)})`;
      }
    }

    // Paint frame at the exact origin rect with no transition before zooming in
    if (frameEl) {
      frameEl.style.transition = 'none';
      frameEl.style.transform = initialTransform;
      void frameEl.offsetWidth;
    }

    // Kick off Beat 1 on the next compositor frame: enlarge to centered max showcase
    scheduleRaf(() => {
      if (frameEl) {
        frameEl.style.transition = `transform ${STEP1_ZOOM_MS}ms ${LIGHTBOX_EASE_CSS}`;
        frameEl.style.transform = expandedTransform;
      }

      // Beat 2: Strictly after Beat 1 finishes -> glide image to slot while card shell emerges behind it
      scheduleTimeout(() => {
        setPhase('expanding-bg');
        phaseRef.current = 'expanding-bg';
        if (frameEl) {
          frameEl.style.transition = `transform ${STEP2_EXPAND_BG_MS}ms ${LIGHTBOX_EASE_CSS}`;
          frameEl.style.transform = 'translate3d(0px, 0px, 0px) scale(1)';
        }

        // Beat 3: Strictly after Beat 2 finishes -> artwork frame lifts up with halo
        scheduleTimeout(() => {
          setPhase('lifting');
          phaseRef.current = 'lifting';
          if (frameEl) {
            frameEl.style.transition = `transform ${STEP3_LIFT_MS}ms ${LIGHTBOX_EASE_CSS}`;
            frameEl.style.transform =
              'translate3d(0px, -8px, 0px) scale(1.018)';
          }

          // Beat 4: Strictly after Beat 3 settles -> type description only (header already slid down with panel)
          scheduleTimeout(() => {
            setPhase('typing');
            phaseRef.current = 'typing';
            runTypewriter(targetItemRef.current.description, {
              minTotalMs: 1120,
              maxTotalMs: 1580,
              startDelay: STEP4_TYPE_DELAY_MS,
            });
          }, STEP3_LIFT_MS);
        }, STEP2_EXPAND_BG_MS);
      }, STEP1_ZOOM_MS);
    });

    return undefined;
  }, [
    isMobile,
    originRect,
    prefersReducedMotion,
    runTypewriter,
    scheduleRaf,
    scheduleTimeout,
  ]);

  // Prev/Next Plate Switch — strictly event-driven via switchRef (zero setState-in-effect)
  const switchToPlate = useCallback(
    (nextItem) => {
      if (!nextItem || nextItem.id === targetItemRef.current.id) return;
      targetItemRef.current = nextItem;

      // Immediately cancel any pending opening/typing/erase timers (rapid-click resilience)
      clearAllHandles();

      // Ensure lifted frame stays strictly stationary if a switch arrives during opening
      const frameEl = frameWrapperRef.current;
      if (!prefersReducedMotion && frameEl) {
        const p = phaseRef.current;
        if (p === 'zooming' || p === 'expanding-bg' || p === 'lifting') {
          frameEl.style.transition = `transform ${STEP3_LIFT_MS}ms ${LIGHTBOX_EASE_CSS}`;
          frameEl.style.transform = 'translate3d(0px, -8px, 0px) scale(1.018)';
        }
      }

      if (prefersReducedMotion) {
        setArtworkState({
          current: nextItem,
          previous: null,
          activeId: nextItem.id,
        });
        setMetaItem(nextItem);
        setMetaVisible(true);
        displayedTextRef.current = nextItem.description;
        setDisplayedText(nextItem.description);
        setCaretMode('hidden');
        setPhase('idle');
        phaseRef.current = 'idle';
        return;
      }

      // Artwork crossfade inside the stationary, already-lifted frame
      setArtworkState((prev) => ({
        current: nextItem,
        previous: prev.current.id !== nextItem.id ? prev.current : prev.previous,
        activeId: prev.current.id,
      }));
      scheduleRaf(() => {
        setArtworkState((prev) => ({
          ...prev,
          activeId: nextItem.id,
        }));
      });
      scheduleTimeout(() => {
        setArtworkState((prev) =>
          prev.current.id === nextItem.id ? { ...prev, previous: null } : prev
        );
      }, SWITCH_CROSSFADE_MS + 40);

      // Phase 2: Swap header cleanly and type new description
      const startTypeNew = () => {
        setPhase('switching-type');
        phaseRef.current = 'switching-type';
        setMetaItem(nextItem);
        setMetaVisible(false);
        scheduleRaf(() => {
          setMetaVisible(true);
        });
        runTypewriter(nextItem.description, {
          minTotalMs: 1020,
          maxTotalMs: 1480,
          startDelay: SWITCH_META_FADE_MS,
        });
      };

      // Phase 1: Animated backspace deletion of currently visible description down to ""
      const startingText = displayedTextRef.current;
      if (startingText.length === 0) {
        startTypeNew();
        return;
      }

      setPhase('switching-erase');
      phaseRef.current = 'switching-erase';
      setCaretMode('blink');

      const { charsPerTick, delayMs } = getEraseStep(startingText.length);
      let remaining = startingText;

      const eraseTick = () => {
        const nextLen = Math.max(0, remaining.length - charsPerTick);
        remaining = remaining.slice(0, nextLen);
        displayedTextRef.current = remaining;
        setDisplayedText(remaining);

        if (nextLen > 0) {
          scheduleTimeout(eraseTick, delayMs);
        } else {
          // Phase 2 starts ONLY after deletion reaches ""
          startTypeNew();
        }
      };

      scheduleTimeout(eraseTick, delayMs);
    },
    [
      prefersReducedMotion,
      clearAllHandles,
      runTypewriter,
      scheduleRaf,
      scheduleTimeout,
    ]
  );

  useEffect(() => {
    if (!switchRef) return undefined;
    switchRef.current = switchToPlate;
    return () => {
      switchRef.current = null;
    };
  }, [switchRef, switchToPlate]);

  const isBgVisible = phase !== 'closed' && phase !== 'zooming';
  const isLifted =
    phase === 'lifting' ||
    phase === 'typing' ||
    phase === 'idle' ||
    phase === 'switching-erase' ||
    phase === 'switching-type';
  const isTypingActive = phase === 'typing' || phase === 'switching-type';
  const metaIndex = GALLERY_ITEMS.findIndex((i) => i.id === metaItem.id);
  const totalItems = GALLERY_ITEMS.length;

  const panelTransform = isBgVisible
    ? 'translate3d(0px, 0px, 0px)'
    : isMobile
    ? 'translate3d(0px, -44px, 0px)'
    : 'translate3d(-44px, 0px, 0px)';

  return (
    <div
      ref={stageRef}
      onClick={(e) => e.stopPropagation()}
      className="relative w-full max-w-5xl max-h-[calc(100dvh-1.5rem)] sm:max-h-[calc(100dvh-3rem)] flex flex-col md:flex-row items-stretch justify-center"
    >
      {/* Artwork Frame Layer (z-20 so card shell slides cleanly out from behind) */}
      <div className="relative z-20 flex-1 min-w-0 min-h-0 flex items-center justify-center">
        <div
          ref={frameWrapperRef}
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
          className="relative w-full h-[52dvh] sm:h-[54dvh] md:h-[min(74dvh,640px)] max-h-[56dvh] md:max-h-[80dvh] min-h-[280px] flex items-center justify-center"
          style={{
            transformOrigin: 'center center',
            willChange: prefersReducedMotion ? 'auto' : 'transform',
          }}
        >
          {/* Ambient radial glow layer (strictly opacity-animated on Step 3 lift) */}
          <div
            aria-hidden="true"
            className="print-lightbox-glow absolute -inset-4 sm:-inset-7 rounded-3xl pointer-events-none"
            style={{
              opacity: isLifted ? 0.85 : 0,
              transform: isLifted ? 'scale(1)' : 'scale(0.92)',
            }}
          />

          {/* Dedicated elevated shadow layer (strictly opacity-animated, casts onto panel below) */}
          <div
            aria-hidden="true"
            className="print-lightbox-lift-shadow absolute inset-0 rounded-t-2xl md:rounded-l-2xl md:rounded-tr-none pointer-events-none"
            style={{ opacity: isLifted ? 1 : 0 }}
          />

          {/* Stationary overflow-hidden print container */}
          <div className="relative z-10 w-full h-full bg-[var(--gallery-lightbox-frame)] theme-border rounded-t-2xl md:rounded-l-2xl md:rounded-tr-none overflow-hidden print-lightbox-base-shadow">
            {/* Previous artwork layer fades smoothly underneath during switch */}
            {artworkState.previous && (
              <div
                key={`prev-${artworkState.previous.id}`}
                aria-hidden="true"
                className="absolute inset-0 flex items-center justify-center p-2 sm:p-5 pointer-events-none"
                style={{
                  opacity:
                    artworkState.activeId === artworkState.current.id ? 0 : 1,
                  transition: prefersReducedMotion
                    ? 'none'
                    : `opacity ${SWITCH_CROSSFADE_MS}ms ${LIGHTBOX_EASE_CSS}`,
                }}
              >
                <DecodedImage
                  src={artworkState.previous.image}
                  alt=""
                  width={artworkState.previous.width}
                  height={artworkState.previous.height}
                  className="max-w-full max-h-full w-auto h-auto object-contain object-center select-none"
                />
              </div>
            )}

            {/* Current artwork layer fades cleanly in inside the stationary frame */}
            <div
              key={`curr-${artworkState.current.id}`}
              className="absolute inset-0 flex items-center justify-center p-2 sm:p-5"
              style={{
                opacity:
                  artworkState.activeId === artworkState.current.id ? 1 : 0,
                transition:
                  prefersReducedMotion || !artworkState.previous
                    ? 'none'
                    : `opacity ${SWITCH_CROSSFADE_MS}ms ${LIGHTBOX_EASE_CSS}`,
              }}
            >
              <DecodedImage
                src={artworkState.current.image}
                alt={`${artworkState.current.title} — ${artworkState.current.category}`}
                width={artworkState.current.width}
                height={artworkState.current.height}
                className="max-w-full max-h-full w-auto h-auto object-contain object-center select-none"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Archival Card Background Shell (z-10, slides down out from behind image in Step 2 with header/title/footer ready, then stays 100% stationary) */}
      <div
        className="relative z-10 shrink-0 md:w-[330px] lg:w-[370px] flex -mt-px md:mt-0 md:-ml-px bg-[var(--gallery-lightbox-panel)] theme-border rounded-b-2xl md:rounded-bl-none md:rounded-r-2xl shadow-[0_24px_64px_rgba(0,0,0,0.28)]"
        style={{
          opacity: isBgVisible ? 1 : 0,
          transform: panelTransform,
          clipPath: prefersReducedMotion
            ? 'none'
            : getPhaseClipPath(phase, isMobile),
          pointerEvents: isBgVisible ? 'auto' : 'none',
          willChange: prefersReducedMotion
            ? 'auto'
            : 'transform, opacity, clip-path',
          transition: prefersReducedMotion
            ? 'none'
            : `transform ${STEP2_EXPAND_BG_MS}ms ${LIGHTBOX_EASE_CSS}, opacity ${STEP2_EXPAND_BG_MS - 40}ms ${LIGHTBOX_EASE_CSS}, clip-path ${STEP2_EXPAND_BG_MS}ms ${LIGHTBOX_EASE_CSS}`,
        }}
      >
        <div className="w-full p-4 pt-5 sm:p-6 flex flex-col justify-between gap-4 modal-scroll-region overflow-y-auto max-h-[42dvh] md:max-h-[80dvh]">
          <div className="min-w-0">
            {/* Metadata & Title — emerge together with the panel (subtle swap only on Prev/Next) */}
            <div
              style={{
                opacity: metaVisible ? 1 : 0,
                transition: prefersReducedMotion
                  ? 'none'
                  : `opacity ${SWITCH_META_FADE_MS}ms ${LIGHTBOX_EASE_CSS}`,
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 theme-border-b">
                <div className="flex items-center gap-2 text-xs font-medium">
                  <span className="font-mono text-[var(--accent-primary)] tabular-nums">
                    {metaItem.refNumber}
                  </span>
                  <span aria-hidden="true" className="text-[var(--text-muted)]">
                    ·
                  </span>
                  <span className="text-[var(--text-primary)]">
                    {metaItem.category}
                  </span>
                </div>
                <span className="font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
                  {String(Math.max(0, metaIndex) + 1).padStart(2, '0')} /{' '}
                  {String(totalItems).padStart(2, '0')}
                </span>
              </div>

              <h3
                id="lightbox-title"
                className="font-display text-2xl sm:text-3xl text-[var(--text-primary)] leading-[1.05] text-balance mb-2.5 sm:mb-3"
              >
                {metaItem.title}
              </h3>
            </div>

            {/* Typewriter / Backspace Description — reserved height prevents any layout jump */}
            <div
              onClick={isTypingActive ? handleInstantComplete : undefined}
              title={
                isTypingActive ? 'Tap or click to reveal full note' : undefined
              }
              className={`relative text-[var(--text-secondary)] text-xs sm:text-sm leading-[1.62] ${
                isTypingActive ? 'cursor-pointer select-text' : ''
              }`}
            >
              <span className="sr-only">{targetItem.description}</span>
              <span aria-hidden="true" className="invisible block">
                {LONGEST_GALLERY_DESCRIPTION}
              </span>
              <span aria-hidden="true" className="absolute inset-0 block">
                {displayedText}
                {caretMode !== 'hidden' && (
                  <span
                    aria-hidden="true"
                    className={`inline-block w-[2px] h-[0.98em] ml-[2px] -mb-[0.12em] bg-[var(--accent-primary)] align-baseline ${
                      caretMode === 'fade'
                        ? 'typewriter-caret-fade'
                        : 'typewriter-caret'
                    }`}
                  />
                )}
              </span>
            </div>

            <div
              className="mt-4 pt-3 theme-border-t flex items-center gap-2 text-[11px] font-mono text-[var(--text-muted)]"
              style={{
                opacity: metaVisible ? 1 : 0,
                transition: prefersReducedMotion
                  ? 'none'
                  : `opacity ${SWITCH_META_FADE_MS}ms ${LIGHTBOX_EASE_CSS}`,
              }}
            >
              <span>{metaItem.archiveCode}</span>
              <span aria-hidden="true">·</span>
              <span>Karasuno Archive</span>
            </div>
          </div>

          {/* Stationary Navigation & Close Footer (never fades or replays on Prev/Next) */}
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
        </div>
      </div>
    </div>
  );
}

export default function Gallery() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [activeImage, setActiveImage] = useState(null);
  const [originRect, setOriginRect] = useState(null);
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
  const scrimNodesRef = useRef([]);
  const closeButtonRef = useRef(null);
  const lastTriggerRef = useRef(null);
  const lightboxCancelRef = useRef(null);
  const lightboxSwitchRef = useRef(null);
  const activeImageRef = useRef(null);

  const totalItems = GALLERY_ITEMS.length;

  const registerSlotNode = useCallback((idx, node) => {
    slotNodesRef.current[idx] = node;
  }, []);

  const registerCardNode = useCallback((idx, node) => {
    cardNodesRef.current[idx] = node;
  }, []);

  const registerScrimNode = useCallback((idx, node) => {
    scrimNodesRef.current[idx] = node;
  }, []);

  const readStackConfig = useCallback(() => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const isDesktop = vw >= 1024;
    const isDepthStackMode = vw >= 768 && vh > 700;
    const isMobileStickyMode = vw < 768 && vh > 520;
    const isAnyStickyMode = isDepthStackMode || isMobileStickyMode;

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
    const step = isDepthStackMode ? (isDesktop ? 14 : 8) : 0;

    return {
      isDesktop,
      isDepthStackMode,
      isMobileStickyMode,
      isAnyStickyMode,
      navHeight,
      baseStackTop,
      step,
    };
  }, []);

  // Single rAF-throttled scroll & resize coordinator:
  // 1. Syncs active index (01–06) from non-sticky flow anchors.
  // 2. Drives GPU-composited scale/translate/scrim recession on covered plates only.
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    let rafId = null;

    const resetRecession = () => {
      for (let i = 0; i < totalItems; i += 1) {
        const card = cardNodesRef.current[i];
        const scrim = scrimNodesRef.current[i];
        if (card) card.style.transform = '';
        if (scrim) scrim.style.opacity = '0';
      }
    };

    const updateStack = () => {
      const { isDepthStackMode, isAnyStickyMode, baseStackTop, step } =
        readStackConfig();
      const slots = slotNodesRef.current;

      // Determine active plate from non-sticky flow anchors
      let nextActive = 0;
      for (let i = 0; i < totalItems; i += 1) {
        const slot = slots[i];
        if (!slot) continue;
        const rect = slot.getBoundingClientRect();
        const pinTop = isDepthStackMode ? baseStackTop + i * step : baseStackTop;
        const threshold = isAnyStickyMode
          ? pinTop + 140
          : window.innerHeight * 0.42;
        if (rect.top <= threshold) {
          nextActive = i;
        }
      }
      setActiveIndex((prev) => (prev !== nextActive ? nextActive : prev));

      // Mobile full-cover sticky stack & reduced motion stay at strict scale(1) with zero scrim
      if (!isDepthStackMode || prefersReducedMotion) {
        resetRecession();
        return;
      }

      // Compute continuous scroll-linked cover progress for each plate
      const coverProgress = new Array(totalItems).fill(0);
      for (let i = 0; i < totalItems - 1; i += 1) {
        const nextSlot = slots[i + 1];
        const card = cardNodesRef.current[i];
        if (!nextSlot || !card) continue;

        const cardH = card.offsetHeight || 520;
        const nextPinTop = baseStackTop + (i + 1) * step;
        const nextRectTop = nextSlot.getBoundingClientRect().top;

        // 0 when plate i+1 enters bottom edge of plate i; 1 when plate i+1 pins at its staggered top
        coverProgress[i] = clamp01((nextPinTop + cardH - nextRectTop) / Math.max(1, cardH));
      }

      for (let i = 0; i < totalItems; i += 1) {
        const card = cardNodesRef.current[i];
        const scrim = scrimNodesRef.current[i];
        if (!card) continue;

        // Final plate (06) always rests at full scale: 1 with zero dimming
        if (i === totalItems - 1) {
          card.style.transform = 'translate3d(0, 0px, 0) scale(1)';
          if (scrim) scrim.style.opacity = '0';
          continue;
        }

        const directCover = coverProgress[i];
        // Gently add subtle stack depth for cards buried under multiple later prints (stays within ~0.93–0.95)
        let buriedSum = 0;
        for (let j = i + 1; j < totalItems - 1; j += 1) {
          buriedSum += coverProgress[j];
        }
        const extraDepth = Math.min(buriedSum, 3) * 0.008;

        const scale = 1 - directCover * 0.046 - extraDepth;
        const shiftY = -(directCover * 8 + Math.min(buriedSum, 3) * 1.4);

        card.style.transform = `translate3d(0, ${shiftY.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
        if (scrim) {
          const scrimAlpha = Math.min(1, directCover * 0.92 + Math.min(buriedSum, 2) * 0.04);
          scrim.style.opacity = scrimAlpha.toFixed(3);
        }
      }
    };

    const scheduleUpdate = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        updateStack();
        rafId = null;
      });
    };

    updateStack();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });

    let ro;
    if (typeof ResizeObserver !== 'undefined' && stackRef.current) {
      ro = new ResizeObserver(scheduleUpdate);
      ro.observe(stackRef.current);
    }

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      if (ro) ro.disconnect();
      resetRecession();
    };
  }, [prefersReducedMotion, readStackConfig, totalItems]);

  // Always scroll to the non-sticky flow anchor — never to a position: sticky card
  const scrollToMemory = useCallback(
    (idx) => {
      const slot = slotNodesRef.current[idx];
      if (!slot) return;

      const { isDepthStackMode, baseStackTop, step } = readStackConfig();
      const targetPinTop = isDepthStackMode
        ? baseStackTop + idx * step
        : baseStackTop;
      const slotTopInDoc = slot.getBoundingClientRect().top + window.scrollY;
      const targetScrollY = Math.max(0, slotTopInDoc - targetPinTop);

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
    // Measure the clicked plate's already-visible artwork container BEFORE opening the portal
    const itemIdx = GALLERY_ITEMS.findIndex((i) => i.id === item.id);
    const cardEl = itemIdx >= 0 ? cardNodesRef.current[itemIdx] : null;
    const mediaEl = cardEl?.querySelector('.gallery-plate-media');
    if (mediaEl && typeof mediaEl.getBoundingClientRect === 'function') {
      const r = mediaEl.getBoundingClientRect();
      if (r.width > 8 && r.height > 8) {
        setOriginRect({
          left: r.left,
          top: r.top,
          width: r.width,
          height: r.height,
        });
      } else {
        setOriginRect(null);
      }
    } else {
      setOriginRect(null);
    }
    activeImageRef.current = item;
    setActiveImage(item);
  }, []);

  const closeViewer = useCallback(() => {
    // Cancel all active animation/typewriter/erase timers immediately before exit fade
    lightboxCancelRef.current?.();
    activeImageRef.current = null;
    setActiveImage(null);
    setOriginRect(null);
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
    const curr = activeImageRef.current;
    if (!curr) return;
    const currIdx = GALLERY_ITEMS.findIndex((i) => i.id === curr.id);
    const nextItem = GALLERY_ITEMS[(currIdx - 1 + totalItems) % totalItems];
    activeImageRef.current = nextItem;
    setActiveImage(nextItem);
    lightboxSwitchRef.current?.(nextItem);
  }, [totalItems]);

  const showNextPrint = useCallback(() => {
    const curr = activeImageRef.current;
    if (!curr) return;
    const currIdx = GALLERY_ITEMS.findIndex((i) => i.id === curr.id);
    const nextItem = GALLERY_ITEMS[(currIdx + 1) % totalItems];
    activeImageRef.current = nextItem;
    setActiveImage(nextItem);
    lightboxSwitchRef.current?.(nextItem);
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

  const lightboxNode = (
    <AnimatePresence>
      {activeImage && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="lightbox-title"
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.15 : 0.2 }}
          onClick={closeViewer}
          className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6"
        >
          {/* Dedicated backdrop scrim fades independently so FLIP artwork stays 100% opaque from frame 0 */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              duration: prefersReducedMotion ? 0.15 : 0.32,
              ease: PRINT_EASE,
            }}
            className="absolute inset-0 bg-[var(--gallery-lightbox-bg)]/95 backdrop-blur-md pointer-events-none"
          />

          <motion.button
            ref={closeButtonRef}
            type="button"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0.15 : 0.24 }}
            onClick={(e) => {
              e.stopPropagation();
              closeViewer();
            }}
            aria-label="Close fullscreen print view"
            className="fixed top-3.5 right-3.5 sm:top-5 sm:right-5 z-40 w-11 h-11 rounded-full flex items-center justify-center theme-control shadow-[0_8px_24px_rgba(0,0,0,0.16)] hover:bg-[var(--accent-primary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-on-primary)] active:scale-95 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
          >
            <X className="w-5 h-5" />
          </motion.button>

          <LightboxStage
            targetItem={activeImage}
            originRect={originRect}
            prefersReducedMotion={prefersReducedMotion}
            isMobile={isMobileViewport}
            cancelRef={lightboxCancelRef}
            switchRef={lightboxSwitchRef}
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
      className="[--gallery-mobile-stack-top:calc(var(--nav-height,60px)+46px)] [--gallery-stack-top:calc(var(--nav-height,64px)+52px)] [--gallery-stack-step:8px] lg:[--gallery-stack-top:calc(var(--nav-height,68px)+20px)] lg:[--gallery-stack-step:14px] pt-20 sm:pt-28 pb-16 sm:pb-24 px-4 sm:px-6 lg:px-8 paper-canvas-alt relative theme-border-b overflow-x-clip"
    >
      <div className="max-w-7xl mx-auto relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-16 px-2">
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

            <div className="mt-7 pt-4 theme-border-t font-mono text-xs tabular-nums text-[var(--text-muted)]">
              <span className="text-[var(--accent-primary)] font-semibold">
                {String(activeIndex + 1).padStart(2, '0')}
              </span>{' '}
              / {String(totalItems).padStart(2, '0')} Plates
            </div>
          </aside>

          {/* Sticky Depth-Stacking Print Deck (no flex gap so h-0 anchors stay aligned to plate tops) */}
          <div
            ref={stackRef}
            className="relative flex-1 w-full min-w-0 flex flex-col pb-12 sm:pb-16 lg:pb-24"
          >
            {GALLERY_ITEMS.map((item, idx) => (
              <MemorySheet
                key={item.id}
                item={item}
                index={idx}
                isActive={idx === activeIndex}
                prefersReducedMotion={prefersReducedMotion}
                registerSlotNode={registerSlotNode}
                registerCardNode={registerCardNode}
                registerScrimNode={registerScrimNode}
                onInspect={openViewer}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Fullscreen Lightbox rendered via portal outside any sticky/transformed container */}
      {isClient ? createPortal(lightboxNode, document.body) : null}
    </section>
  );
}
