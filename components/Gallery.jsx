'use client';

import { useState, useRef, useEffect, useCallback, memo } from 'react';
import { GALLERY_ITEMS } from '@/data/haikyuuData';
import {
  X,
  Maximize2,
  Feather,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ScrollReveal,
  HeadingReveal,
  LeadTextReveal,
  MOTION_TOKENS,
  usePrefersReducedMotion,
  useRepeatableInView,
} from './MotionSystem';

const PRINT_EASE = MOTION_TOKENS.ease.cinematic;

/**
 * Framed Portrait Print Artwork with Printer-Feed Vertical Reveal.
 * Fills the available print zone cleanly while strictly preserving the original
 * illustration aspect ratio via object-contain (zero cropping, zero distortion).
 * Only the artwork button itself (plus explicit "Inspect Print" controls) opens the viewer.
 */
const PrintedArtworkFrame = memo(function PrintedArtworkFrame({
  item,
  index,
  show,
  prefersReducedMotion,
  onInspect,
  className = '',
}) {
  const [imgError, setImgError] = useState(false);

  return (
    <div className={`relative w-full h-full min-h-0 flex items-center justify-center ${className}`}>
      <button
        type="button"
        onClick={(e) => onInspect(item, e.currentTarget)}
        aria-label={`Inspect ${item.title} (${item.refNumber}) in full screen`}
        className="group relative w-full h-full flex items-center justify-center bg-[#EFECE3] dark:bg-[#111110] border border-neutral-900/15 dark:border-white/12 p-2 sm:p-3 overflow-hidden cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F26A21] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F8F5EC] dark:focus-visible:ring-offset-[#1A1918]"
      >
        {/* Fine Archival Corner Registration Marks */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1.5 left-1.5 w-2.5 h-2.5 border-t border-l border-neutral-900/25 dark:border-white/25 z-20"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1.5 right-1.5 w-2.5 h-2.5 border-t border-r border-neutral-900/25 dark:border-white/25 z-20"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-1.5 left-1.5 w-2.5 h-2.5 border-b border-l border-neutral-900/25 dark:border-white/25 z-20"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-1.5 right-1.5 w-2.5 h-2.5 border-b border-r border-neutral-900/25 dark:border-white/25 z-20"
        />

        {/* Subtle Printer-Feed Mask Reveal */}
        <motion.div
          initial={false}
          animate={
            show
              ? {
                  clipPath: 'inset(0% 0% 0% 0%)',
                  y: 0,
                  opacity: 1,
                }
              : {
                  clipPath: 'inset(0% 0% 100% 0%)',
                  y: -10,
                  opacity: 0.2,
                }
          }
          transition={{
            duration: prefersReducedMotion ? 0 : 0.78,
            delay: !prefersReducedMotion && show ? 0.06 : 0,
            ease: PRINT_EASE,
          }}
          className="relative w-full h-full flex items-center justify-center"
        >
          {!imgError ? (
            <img
              src={item.image}
              alt={`${item.title} — ${item.category}`}
              width={item.width}
              height={item.height}
              loading={index === 0 ? 'eager' : 'lazy'}
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="max-w-full max-h-full w-auto h-auto object-contain object-center block transition-transform duration-700 ease-out motion-safe:group-hover:scale-[1.015]"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-neutral-900 text-neutral-200">
              <Feather
                className="w-6 h-6 text-[#F26A21] mb-3"
                aria-hidden="true"
              />
              <span className="font-display text-2xl tracking-wide text-white">
                {item.title}
              </span>
            </div>
          )}
        </motion.div>

        {/* Discreet Hover / Focus Expansion Affordance */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-[#101010]/85 text-[#F5F2EA] text-[11px] font-semibold uppercase tracking-[0.14em] border border-white/15 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-200 z-20"
        >
          <Maximize2 className="w-3 h-3 text-[#F26A21]" />
          <span>Expand</span>
        </span>
      </button>
    </div>
  );
});

/**
 * Shared Metadata Header Bar (used on Mobile for all sheets, and Desktop for top-header sheets).
 */
function SheetMetadataStrip({ item, className = '' }) {
  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-x-3 gap-y-1 pb-2.5 sm:pb-3 border-b border-neutral-900/12 dark:border-white/12 ${className}`}
    >
      <div className="flex items-center gap-2 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.18em]">
        <span className="font-mono text-[#F26A21] tabular-nums">
          {item.refNumber}
        </span>
        <span aria-hidden="true" className="text-neutral-400 dark:text-neutral-600">
          ·
        </span>
        <span className="text-neutral-800 dark:text-neutral-200">
          {item.category}
        </span>
      </div>

      <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.16em] text-neutral-500 dark:text-neutral-400">
        <span>{item.archiveCode}</span>
        <span aria-hidden="true" className="hidden sm:inline">·</span>
        <span className="hidden sm:inline">Karasuno Archive</span>
        <Feather
          className="w-3 h-3 text-[#F26A21]/80 ml-0.5"
          aria-hidden="true"
        />
      </div>
    </div>
  );
}

/**
 * Side-column Editorial Block for Desktop 2-column Spreads (Sheets 01, 02, 04, 06).
 */
function SheetEditorialBlock({
  item,
  show,
  prefersReducedMotion,
  onInspect,
  structuredRules = false,
  closingColophon = false,
  className = '',
}) {
  return (
    <div className={`flex flex-col ${className}`}>
      {/* Desktop Reference Number, Category & Archival Identifier */}
      <motion.div
        initial={false}
        animate={show ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
        transition={{
          duration: prefersReducedMotion ? 0 : 0.48,
          delay: !prefersReducedMotion && show ? 0.1 : 0,
          ease: PRINT_EASE,
        }}
        className="hidden lg:block"
      >
        <SheetMetadataStrip item={item} />
      </motion.div>

      {/* Primary Title & Description */}
      <div className="flex flex-col justify-center">
        <motion.h3
          id={`memory-title-${item.id}`}
          initial={false}
          animate={show ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
          transition={{
            duration: prefersReducedMotion ? 0 : 0.52,
            delay: !prefersReducedMotion && show ? 0.16 : 0,
            ease: PRINT_EASE,
          }}
          className="font-display text-2xl sm:text-3xl lg:text-[2.6rem] uppercase leading-[0.98] tracking-wide text-neutral-900 dark:text-neutral-50 lg:mt-5 mb-2 lg:mb-3.5 text-balance"
        >
          {item.title}
        </motion.h3>

        <motion.div
          initial={false}
          animate={show ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
          transition={{
            duration: prefersReducedMotion ? 0 : 0.52,
            delay: !prefersReducedMotion && show ? 0.22 : 0,
            ease: PRINT_EASE,
          }}
          className={
            structuredRules
              ? 'lg:pt-4 lg:border-t lg:border-neutral-900/10 lg:dark:border-white/10'
              : ''
          }
        >
          <p className="text-neutral-700 dark:text-neutral-300 text-xs sm:text-sm lg:text-base leading-relaxed font-normal max-w-[42ch]">
            {item.description}
          </p>

          <div className="mt-3 sm:mt-4 lg:mt-6 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={(e) => onInspect(item, e.currentTarget)}
              className="inline-flex items-center gap-2 px-3.5 py-2 sm:px-4 sm:py-2.5 min-h-[40px] sm:min-h-[44px] text-[11px] sm:text-xs font-bold uppercase tracking-[0.16em] text-neutral-900 dark:text-neutral-100 border border-neutral-900/20 dark:border-white/20 hover:border-[#F26A21] dark:hover:border-[#F26A21] hover:text-[#F26A21] dark:hover:text-[#F26A21] active:scale-[0.98] transition-colors duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F26A21]"
            >
              <Maximize2 className="w-3.5 h-3.5 text-[#F26A21]" aria-hidden="true" />
              <span>Inspect Print</span>
            </button>

            {closingColophon && (
              <div className="flex items-center gap-2 text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.16em] text-neutral-500 dark:text-neutral-400">
                <span className="w-5 h-px bg-[#F26A21]/70" aria-hidden="true" />
                <span>End of Archive</span>
                <Feather className="w-3 h-3 text-[#F26A21]" aria-hidden="true" />
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}

/**
 * Individual Sticky Printed Memory Sheet.
 * - Outer <article> uses native CSS position: sticky with consistent top offset and
 *   progressively increasing z-index so each incoming sheet completely covers the previous one.
 * - No transforms or opacity < 1 on the sticky container itself (prevents sticky containing-block
 *   breakage and guarantees zero bleed-through from covered sheets).
 */
function MemorySheet({
  item,
  index,
  isActive,
  prefersReducedMotion,
  registerSheetNode,
  onInspect,
}) {
  const { ref: inViewRef, isVisible } = useRepeatableInView({
    entryThreshold: MOTION_TOKENS.observer.entryThreshold,
    disabled: prefersReducedMotion,
  });

  const setCombinedRef = useCallback(
    (node) => {
      inViewRef.current = node;
      registerSheetNode(index, node);
    },
    [inViewRef, registerSheetNode, index]
  );

  const show = prefersReducedMotion || isVisible || isActive;

  // Desktop layout modes:
  // 0: Opening Broadsheet (Artwork Left 7 / Editorial Right 5)
  // 1: Reversed Ascent Spread (Editorial Left 5 / Artwork Right 7)
  // 2: Centered Exhibition Plate (Centered Artwork ABOVE Split Colophon Footer)
  // 3: Analytical Grid Spread (Artwork Left 7 / Structured Editorial Right 5)
  // 4: Memory 05 — Team Friendship (Metadata top -> Artwork ABOVE Title & Description)
  // 5: Closing Finale Spread (Bottom-Anchored Editorial Left 5 / Artwork Right 7)
  const layoutMode = index;

  return (
    <article
      ref={setCombinedRef}
      id={`memory-plate-${item.id}`}
      data-memory-index={index}
      aria-labelledby={`memory-title-${item.id}`}
      style={{ zIndex: 10 + index }}
      className="sticky top-[var(--memory-stack-top)] w-full h-[calc(100dvh-var(--memory-stack-top)-14px)] min-h-[430px] max-h-[630px] lg:h-[calc(100dvh-var(--memory-stack-top)-24px)] lg:min-h-[540px] lg:max-h-[670px] bg-[#F8F5EC] dark:bg-[#1A1918] border border-neutral-900/15 dark:border-white/12 rounded-[2px] shadow-[0_20px_50px_-18px_rgba(20,16,10,0.22)] dark:shadow-[0_24px_60px_-18px_rgba(0,0,0,0.85)] overflow-hidden flex flex-col"
    >
      {/* Subtle Paper Halftone Micro-Texture */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-halftone opacity-[0.045] dark:opacity-[0.06] pointer-events-none"
      />

      {/* Printer Feed Hairline Accent at Top Edge of Sheet */}
      <motion.div
        aria-hidden="true"
        initial={false}
        animate={show ? { scaleX: 1, opacity: 1 } : { scaleX: 0, opacity: 0 }}
        transition={{
          duration: prefersReducedMotion ? 0 : 0.64,
          delay: !prefersReducedMotion && show ? 0.04 : 0,
          ease: PRINT_EASE,
        }}
        style={{ transformOrigin: 'left' }}
        className="relative z-10 h-[2px] w-full shrink-0 bg-gradient-to-r from-[#F26A21] via-[#F26A21]/60 to-transparent"
      />

      <div className="relative z-10 flex-1 min-h-0 p-4 sm:p-6 lg:p-9 xl:p-10 flex flex-col">
        {/* Mobile Metadata Header (all 6 sheets follow Metadata -> Artwork -> Title -> Description) */}
        <div className="lg:hidden shrink-0 mb-3">
          <SheetMetadataStrip item={item} />
        </div>

        {/* Variants 0 & 3: Desktop Artwork Left (7 cols) + Editorial Right (5 cols) */}
        {(layoutMode === 0 || layoutMode === 3) && (
          <div className="flex-1 min-h-0 flex flex-col lg:grid lg:grid-cols-12 gap-3.5 sm:gap-5 lg:gap-10">
            <div className="flex-1 min-h-0 lg:col-span-7 flex items-center justify-center">
              <PrintedArtworkFrame
                item={item}
                index={index}
                show={show}
                prefersReducedMotion={prefersReducedMotion}
                onInspect={onInspect}
              />
            </div>

            <div
              className={`shrink-0 lg:shrink lg:h-full lg:col-span-5 flex flex-col ${
                layoutMode === 0 ? 'lg:justify-between lg:py-1' : 'lg:justify-start lg:pt-1'
              }`}
            >
              <SheetEditorialBlock
                item={item}
                show={show}
                prefersReducedMotion={prefersReducedMotion}
                onInspect={onInspect}
                structuredRules={layoutMode === 3}
                className="lg:h-full lg:justify-between"
              />
            </div>
          </div>
        )}

        {/* Variants 1 & 5: Desktop Editorial Left (5 cols) + Artwork Right (7 cols); Mobile keeps Artwork ABOVE Title & Description */}
        {(layoutMode === 1 || layoutMode === 5) && (
          <div className="flex-1 min-h-0 flex flex-col lg:grid lg:grid-cols-12 gap-3.5 sm:gap-5 lg:gap-10">
            <div
              className={`order-2 lg:order-1 shrink-0 lg:shrink lg:h-full lg:col-span-5 flex flex-col ${
                layoutMode === 5 ? 'lg:justify-between lg:pb-1' : 'lg:justify-between lg:pt-1'
              }`}
            >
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
                index={index}
                show={show}
                prefersReducedMotion={prefersReducedMotion}
                onInspect={onInspect}
              />
            </div>
          </div>
        )}

        {/* Variants 2 & 4 (Memory 03 Guardian Angel & Memory 05 Team Friendship):
            1. Metadata strip at top
            2. Large Artwork positioned ABOVE Title & Description
            3. Title + Description + Inspect Print colophon below */}
        {(layoutMode === 2 || layoutMode === 4) && (
          <div className="flex-1 min-h-0 flex flex-col gap-3.5 sm:gap-4 lg:gap-5">
            {/* Desktop Metadata Strip above Artwork for Sheet 05 (and Sheet 03 uses bottom colophon or top strip cleanly) */}
            {layoutMode === 4 && (
              <motion.div
                initial={false}
                animate={show ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.45,
                  delay: !prefersReducedMotion && show ? 0.08 : 0,
                  ease: PRINT_EASE,
                }}
                className="hidden lg:block shrink-0"
              >
                <SheetMetadataStrip item={item} />
              </motion.div>
            )}

            {/* Large Artwork ABOVE Title & Description */}
            <div className="flex-1 min-h-0 flex items-center justify-center">
              <PrintedArtworkFrame
                item={item}
                index={index}
                show={show}
                prefersReducedMotion={prefersReducedMotion}
                onInspect={onInspect}
                className="max-w-[540px]"
              />
            </div>

            {/* Bottom Colophon: Title & Description below Artwork */}
            <div className="shrink-0 pt-2.5 sm:pt-3.5 border-t border-neutral-900/12 dark:border-white/12 grid grid-cols-1 lg:grid-cols-12 gap-2.5 sm:gap-4 lg:gap-8 items-end">
              <motion.div
                initial={false}
                animate={show ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.5,
                  delay: !prefersReducedMotion && show ? 0.14 : 0,
                  ease: PRINT_EASE,
                }}
                className="lg:col-span-6"
              >
                {layoutMode === 2 && (
                  <div className="hidden lg:flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.18em] mb-2">
                    <span className="font-mono text-[#F26A21] tabular-nums">
                      {item.refNumber}
                    </span>
                    <span aria-hidden="true" className="text-neutral-400 dark:text-neutral-600">
                      ·
                    </span>
                    <span className="text-neutral-800 dark:text-neutral-200">
                      {item.category}
                    </span>
                    <span aria-hidden="true" className="text-neutral-400 dark:text-neutral-600">
                      ·
                    </span>
                    <span className="text-neutral-500 dark:text-neutral-400">
                      {item.archiveCode}
                    </span>
                  </div>
                )}
                <h3
                  id={`memory-title-${item.id}`}
                  className="font-display text-2xl sm:text-3xl lg:text-[2.45rem] uppercase leading-[0.98] tracking-wide text-neutral-900 dark:text-neutral-50 text-balance"
                >
                  {item.title}
                </h3>
              </motion.div>

              <motion.div
                initial={false}
                animate={show ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.52,
                  delay: !prefersReducedMotion && show ? 0.2 : 0,
                  ease: PRINT_EASE,
                }}
                className="lg:col-span-6 flex flex-col sm:flex-row lg:flex-col xl:flex-row sm:items-center lg:items-start xl:items-center justify-between gap-3"
              >
                <p className="text-neutral-700 dark:text-neutral-300 text-xs sm:text-sm leading-relaxed font-normal max-w-[40ch]">
                  {item.description}
                </p>
                <button
                  type="button"
                  onClick={(e) => onInspect(item, e.currentTarget)}
                  className="inline-flex items-center gap-2 px-3.5 py-2 sm:px-4 sm:py-2.5 min-h-[40px] sm:min-h-[44px] text-[11px] sm:text-xs font-bold uppercase tracking-[0.16em] text-neutral-900 dark:text-neutral-100 border border-neutral-900/20 dark:border-white/20 hover:border-[#F26A21] dark:hover:border-[#F26A21] hover:text-[#F26A21] dark:hover:text-[#F26A21] active:scale-[0.98] transition-colors duration-200 cursor-pointer shrink-0 self-start focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F26A21]"
                >
                  <Maximize2
                    className="w-3.5 h-3.5 text-[#F26A21]"
                    aria-hidden="true"
                  />
                  <span>Inspect Print</span>
                </button>
              </motion.div>
            </div>
          </div>
        )}
      </div>
    </article>
  );
}

export default function Gallery() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [activeImage, setActiveImage] = useState(null);

  const prefersReducedMotion = usePrefersReducedMotion();
  const stackRef = useRef(null);
  const sheetNodesRef = useRef([]);
  const closeButtonRef = useRef(null);
  const lastTriggerRef = useRef(null);
  const touchStartXRef = useRef(null);
  const touchStartYRef = useRef(null);

  const totalItems = GALLERY_ITEMS.length;

  const registerSheetNode = useCallback((idx, node) => {
    sheetNodesRef.current[idx] = node;
  }, []);

  /**
   * Read the resolved CSS --memory-stack-top offset and stack geometry
   * so both scroll tracking and Archive Index click jumps remain accurate
   * even while cards are overlapping via position: sticky.
   */
  const getStackGeometry = useCallback(() => {
    const stackEl = stackRef.current;
    const firstSheet = sheetNodesRef.current[0];
    if (!stackEl || !firstSheet) return null;

    const stackRect = stackEl.getBoundingClientRect();
    const stackTopInDoc = stackRect.top + window.scrollY;
    const sheetHeight = firstSheet.offsetHeight || firstSheet.getBoundingClientRect().height;
    const computedStack = getComputedStyle(stackEl);
    const rowGap = Number.parseFloat(computedStack.rowGap || '0') || 0;
    const computedSheetTop = Number.parseFloat(getComputedStyle(firstSheet).top || '0');
    const stickyTop = Number.isFinite(computedSheetTop) ? computedSheetTop : 92;

    return {
      stackTopInDoc,
      sheetHeight,
      rowGap,
      step: sheetHeight + rowGap,
      stickyTop,
    };
  }, []);

  // Deterministic scroll-position tracker for the sticky card stack
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    let rafId = null;

    const updateActiveFromScroll = () => {
      const geom = getStackGeometry();
      if (!geom || geom.step <= 0) return;

      const progressPx = window.scrollY + geom.stickyTop - geom.stackTopInDoc;
      const rawIdx = Math.floor((progressPx + geom.step * 0.55) / geom.step);
      const clampedIdx = Math.max(0, Math.min(totalItems - 1, rawIdx));

      setActiveIndex((prev) => (prev !== clampedIdx ? clampedIdx : prev));
    };

    const onScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        updateActiveFromScroll();
        rafId = null;
      });
    };

    updateActiveFromScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [getStackGeometry, totalItems]);

  const scrollToMemory = useCallback(
    (idx) => {
      const geom = getStackGeometry();
      if (!geom) return;

      const targetScrollY = geom.stackTopInDoc + idx * geom.step - geom.stickyTop;

      window.scrollTo({
        top: Math.max(0, targetScrollY),
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
      setActiveIndex(idx);
    },
    [getStackGeometry, prefersReducedMotion]
  );

  const openViewer = useCallback((item, triggerEl) => {
    lastTriggerRef.current = triggerEl || document.activeElement;
    setActiveImage(item);
  }, []);

  const closeViewer = useCallback(() => {
    setActiveImage(null);
    requestAnimationFrame(() => {
      if (lastTriggerRef.current && typeof lastTriggerRef.current.focus === 'function') {
        lastTriggerRef.current.focus();
      }
    });
  }, []);

  // Keyboard accessibility & focus management for fullscreen artwork viewer
  useEffect(() => {
    if (!activeImage) return undefined;

    const focusFrame = requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeViewer();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        const currIdx = GALLERY_ITEMS.findIndex((i) => i.id === activeImage.id);
        const nextIdx = (currIdx + 1) % totalItems;
        setActiveImage(GALLERY_ITEMS[nextIdx]);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        const currIdx = GALLERY_ITEMS.findIndex((i) => i.id === activeImage.id);
        const prevIdx = (currIdx - 1 + totalItems) % totalItems;
        setActiveImage(GALLERY_ITEMS[prevIdx]);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      cancelAnimationFrame(focusFrame);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeImage, totalItems, closeViewer]);

  const activeViewerIdx = activeImage
    ? GALLERY_ITEMS.findIndex((i) => i.id === activeImage.id)
    : -1;

  return (
    <section
      id="gallery"
      className="[--memory-stack-top:calc(var(--nav-height,72px)+42px)] lg:[--memory-stack-top:calc(var(--nav-height,72px)+20px)] pt-24 sm:pt-32 pb-16 sm:pb-24 px-4 sm:px-6 lg:px-10 bg-[#EAE5D9] dark:bg-[#141414] relative transition-colors border-b border-neutral-300 dark:border-neutral-800 overflow-x-clip"
    >
      {/* Subtle Manga Halftone Paper Texture */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-halftone opacity-10 pointer-events-none"
      />

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-16 px-2">
          <ScrollReveal
            variant="eyebrow"
            className="flex flex-wrap items-center justify-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#F26A21] mb-4"
          >
            <span>The Karasuno Memory Archive</span>
            <span aria-hidden="true">·</span>
            <span>Six Printed Memories</span>
          </ScrollReveal>

          <HeadingReveal
            as="h2"
            primaryText="FRAMES THAT LIVE"
            accentText="FOREVER"
            className="font-display text-5xl sm:text-7xl tracking-tight text-neutral-900 dark:text-neutral-50 mb-6 text-balance"
          />

          <LeadTextReveal
            text="Six unforgettable moments. Six individual printed memories. One continuous visual experience."
            className="text-neutral-700 dark:text-neutral-300 text-base sm:text-lg font-normal"
          />
        </div>

        {/* Mobile Compact Horizontal Archive Progress Indicator */}
        <div className="lg:hidden sticky top-[var(--nav-height,72px)] z-30 -mx-4 sm:-mx-6 px-4 sm:px-6 mb-5 bg-[#EAE5D9]/95 dark:bg-[#141414]/95 backdrop-blur-md border-y border-neutral-900/10 dark:border-white/10">
          <nav
            aria-label="Archive memory progress"
            className="relative flex items-center justify-between h-8"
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
                  className={`relative flex-1 h-full flex items-center justify-center gap-1 font-mono text-[11px] tabular-nums transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F26A21] ${
                    isActive
                      ? 'text-[#F26A21] font-bold'
                      : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200'
                  }`}
                >
                  <span>{num}</span>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0 inset-x-2 h-[2px] bg-[#F26A21]"
                    />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Archive Layout: Sticky Desktop Side Progress Rail + Overlapping Sticky Memory Stack */}
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-10 xl:gap-14 items-start">
          {/* Desktop Slim Vertical Archive Progress Indicator */}
          <aside
            aria-label="Archive progress index"
            className="hidden lg:block lg:w-40 xl:w-44 shrink-0 sticky top-[var(--memory-stack-top)] self-start pt-2"
          >
            <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-neutral-500 dark:text-neutral-400 mb-5">
              <Feather className="w-3.5 h-3.5 text-[#F26A21]" aria-hidden="true" />
              <span>Archive Index</span>
            </div>

            <div className="relative pl-4">
              {/* Vertical Track Line */}
              <div
                aria-hidden="true"
                className="absolute left-0 top-1.5 bottom-1.5 w-px bg-neutral-900/14 dark:bg-white/14"
              >
                <motion.div
                  initial={false}
                  animate={{ scaleY: (activeIndex + 1) / totalItems }}
                  transition={{
                    duration: prefersReducedMotion ? 0 : 0.35,
                    ease: PRINT_EASE,
                  }}
                  style={{ transformOrigin: 'top' }}
                  className="w-[1.5px] -ml-[0.25px] h-full bg-[#F26A21]"
                />
              </div>

              <ol className="flex flex-col gap-3.5">
                {GALLERY_ITEMS.map((item, idx) => {
                  const isActive = idx === activeIndex;
                  const num = String(idx + 1).padStart(2, '0');
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => scrollToMemory(idx)}
                        aria-current={isActive ? 'step' : undefined}
                        className="group relative w-full text-left flex items-center gap-2.5 py-1 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F26A21]"
                      >
                        <span
                          aria-hidden="true"
                          className={`absolute -left-4 h-px transition-all duration-200 ${
                            isActive
                              ? 'w-3 bg-[#F26A21]'
                              : 'w-1.5 bg-neutral-900/25 dark:bg-white/25 group-hover:w-2.5'
                          }`}
                        />
                        <span
                          className={`font-mono text-xs tabular-nums transition-colors duration-200 ${
                            isActive
                              ? 'text-[#F26A21] font-bold'
                              : 'text-neutral-500 dark:text-neutral-400 group-hover:text-neutral-900 dark:group-hover:text-neutral-200'
                          }`}
                        >
                          {num}
                        </span>
                        <span
                          className={`text-[11px] font-semibold uppercase tracking-[0.14em] truncate transition-colors duration-200 ${
                            isActive
                              ? 'text-neutral-900 dark:text-neutral-100'
                              : 'text-neutral-500 dark:text-neutral-500 group-hover:text-neutral-800 dark:group-hover:text-neutral-300'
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

            <div className="mt-7 pt-4 border-t border-neutral-900/10 dark:border-white/10 font-mono text-[11px] tabular-nums text-neutral-500 dark:text-neutral-400">
              <span className="text-[#F26A21] font-bold">
                {String(activeIndex + 1).padStart(2, '0')}
              </span>{' '}
              / {String(totalItems).padStart(2, '0')} Printed
            </div>
          </aside>

          {/* Overlapping Sticky-Card Memory Stack (All 6 sheets are direct siblings so each sticks and completely covers the previous) */}
          <div
            ref={stackRef}
            className="relative flex-1 w-full min-w-0 flex flex-col gap-10 sm:gap-14 lg:gap-20 pb-24 sm:pb-32 lg:pb-44"
          >
            {GALLERY_ITEMS.map((item, idx) => (
              <MemorySheet
                key={item.id}
                item={item}
                index={idx}
                isActive={idx === activeIndex}
                prefersReducedMotion={prefersReducedMotion}
                registerSheetNode={registerSheetNode}
                onInspect={openViewer}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Fullscreen Artwork Expansion Viewer */}
      <AnimatePresence>
        {activeImage && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="lightbox-title"
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.22 }}
            onClick={closeViewer}
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/92 backdrop-blur-md"
          >
            <motion.div
              initial={
                prefersReducedMotion
                  ? false
                  : { opacity: 0, scale: 0.97, y: 10 }
              }
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.97, y: 10 }
              }
              transition={{
                duration: prefersReducedMotion ? 0 : 0.24,
                ease: PRINT_EASE,
              }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-4xl max-h-[94dvh] bg-[#141413] border border-white/12 rounded-[2px] overflow-hidden shadow-[0_28px_80px_rgba(0,0,0,0.88)] flex flex-col"
            >
              {/* Top-Right Close Control */}
              <button
                ref={closeButtonRef}
                type="button"
                onClick={closeViewer}
                aria-label="Close fullscreen print view"
                className="absolute top-3 right-3 z-30 w-11 h-11 flex items-center justify-center bg-black/80 text-white border border-white/15 hover:bg-[#F26A21] hover:border-[#F26A21] active:scale-95 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F26A21]"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Uncropped Original Artwork Container */}
              <div
                onTouchStart={(e) => {
                  if (!e.touches || e.touches.length === 0) return;
                  touchStartXRef.current = e.touches[0].clientX;
                  touchStartYRef.current = e.touches[0].clientY;
                }}
                onTouchEnd={(e) => {
                  if (
                    touchStartXRef.current === null ||
                    touchStartYRef.current === null ||
                    !e.changedTouches ||
                    e.changedTouches.length === 0
                  ) {
                    return;
                  }
                  const dx = e.changedTouches[0].clientX - touchStartXRef.current;
                  const dy = e.changedTouches[0].clientY - touchStartYRef.current;
                  touchStartXRef.current = null;
                  touchStartYRef.current = null;
                  if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) {
                    const nextIdx =
                      dx < 0
                        ? (activeViewerIdx + 1) % totalItems
                        : (activeViewerIdx - 1 + totalItems) % totalItems;
                    setActiveImage(GALLERY_ITEMS[nextIdx]);
                  }
                }}
                className="relative w-full flex-1 min-h-0 bg-[#0D0D0C] flex items-center justify-center p-2 sm:p-5 overflow-hidden"
              >
                <img
                  src={activeImage.image}
                  alt={`${activeImage.title} — ${activeImage.category}`}
                  width={activeImage.width}
                  height={activeImage.height}
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="max-w-full max-h-[68dvh] sm:max-h-[72dvh] w-auto h-auto object-contain object-center select-none"
                />
              </div>

              {/* Archival Caption & Navigation Bar */}
              <div className="px-4 py-3.5 sm:px-6 sm:py-4 bg-[#191817] border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] mb-1">
                    <span className="font-mono text-[#F26A21] tabular-nums">
                      {activeImage.refNumber}
                    </span>
                    <span aria-hidden="true" className="text-neutral-600">
                      ·
                    </span>
                    <span className="text-neutral-300">
                      {activeImage.category}
                    </span>
                  </div>
                  <h3
                    id="lightbox-title"
                    className="font-display text-2xl sm:text-3xl text-white tracking-wide leading-tight"
                  >
                    {activeImage.title}
                  </h3>
                  <p className="text-neutral-300 text-xs sm:text-sm mt-1 max-w-[60ch]">
                    {activeImage.description}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  <button
                    type="button"
                    onClick={() => {
                      const prevIdx =
                        (activeViewerIdx - 1 + totalItems) % totalItems;
                      setActiveImage(GALLERY_ITEMS[prevIdx]);
                    }}
                    aria-label="Previous print"
                    className="w-11 h-11 flex items-center justify-center border border-white/15 text-neutral-200 hover:border-[#F26A21] hover:text-[#F26A21] transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F26A21]"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const nextIdx = (activeViewerIdx + 1) % totalItems;
                      setActiveImage(GALLERY_ITEMS[nextIdx]);
                    }}
                    aria-label="Next print"
                    className="w-11 h-11 flex items-center justify-center border border-white/15 text-neutral-200 hover:border-[#F26A21] hover:text-[#F26A21] transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F26A21]"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={closeViewer}
                    className="px-4 h-11 bg-[#F26A21] hover:bg-[#d55512] active:scale-95 text-white text-xs font-bold uppercase tracking-wider transition-colors whitespace-nowrap cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F26A21]"
                  >
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
