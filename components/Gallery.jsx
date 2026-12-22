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

const PrintedArtworkFrame = memo(function PrintedArtworkFrame({
  item,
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
        className="group relative w-full h-full flex items-center justify-center bg-[var(--bg-canvas-alt)] rounded-xl theme-border p-2 sm:p-3 overflow-hidden cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-card)]"
      >
        <motion.div
          initial={false}
          animate={
            show
              ? { y: 0, opacity: 1 }
              : { y: 8, opacity: 0.35 }
          }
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
            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[var(--bg-media)] text-[#F4F1EA]">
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
          className="font-display text-2xl sm:text-3xl lg:text-[2.4rem] leading-[1.02] text-[var(--text-primary)] lg:mt-5 mb-2 lg:mb-3 text-balance"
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
          <p className="text-[var(--text-secondary)] text-[13px] sm:text-sm lg:text-[15px] leading-[1.62] max-w-[44ch]">
            {item.description}
          </p>

          <div className="mt-3 sm:mt-4 lg:mt-6 flex flex-wrap items-center justify-between gap-3">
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
                <Feather className="w-3.5 h-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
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
  const layoutMode = index;

  return (
    <article
      ref={setCombinedRef}
      id={`memory-plate-${item.id}`}
      data-memory-index={index}
      aria-labelledby={`memory-title-${item.id}`}
      style={{ zIndex: 10 + index }}
      className="sticky top-[var(--memory-stack-top)] w-full h-[calc(100dvh-var(--memory-stack-top)-14px)] min-h-[420px] max-h-[600px] lg:h-[calc(100dvh-var(--memory-stack-top)-24px)] lg:min-h-[500px] lg:max-h-[640px] surface-card rounded-2xl shadow-[var(--shadow-card)] overflow-hidden flex flex-col"
    >
      {/* Crisp Top Hairline Accent */}
      <motion.div
        aria-hidden="true"
        initial={false}
        animate={show ? { scaleX: 1, opacity: 1 } : { scaleX: 0, opacity: 0 }}
        transition={{
          duration: prefersReducedMotion ? 0 : 0.48,
          ease: PRINT_EASE,
        }}
        style={{ transformOrigin: 'left' }}
        className="relative z-10 h-[2px] w-full shrink-0 bg-gradient-to-r from-[var(--accent-primary)] via-[var(--accent-primary)]/40 to-transparent"
      />

      <div className="relative z-10 flex-1 min-h-0 p-4 sm:p-6 lg:p-8 xl:p-10 flex flex-col">
        <div className="lg:hidden shrink-0 mb-3">
          <SheetMetadataStrip item={item} />
        </div>

        {(layoutMode === 0 || layoutMode === 3) && (
          <div className="flex-1 min-h-0 flex flex-col lg:grid lg:grid-cols-12 gap-3.5 sm:gap-5 lg:gap-10">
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
          <div className="flex-1 min-h-0 flex flex-col lg:grid lg:grid-cols-12 gap-3.5 sm:gap-5 lg:gap-10">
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
          <div className="flex-1 min-h-0 flex flex-col gap-3 sm:gap-4 lg:gap-5">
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

            <div className="shrink-0 pt-2.5 sm:pt-3.5 theme-border-t grid grid-cols-1 lg:grid-cols-12 gap-2.5 sm:gap-4 lg:gap-8 items-end">
              <div className="lg:col-span-6">
                {layoutMode === 2 && (
                  <div className="hidden lg:flex items-center gap-2 text-xs font-medium mb-1.5">
                    <span className="font-mono text-[var(--accent-primary)] tabular-nums">
                      {item.refNumber}
                    </span>
                    <span aria-hidden="true" className="text-[var(--text-muted)]">
                      ·
                    </span>
                    <span className="text-[var(--text-primary)]">
                      {item.category}
                    </span>
                    <span aria-hidden="true" className="text-[var(--text-muted)]">
                      ·
                    </span>
                    <span className="font-mono text-[var(--text-muted)]">
                      {item.archiveCode}
                    </span>
                  </div>
                )}
                <h3
                  id={`memory-title-${item.id}`}
                  className="font-display text-2xl sm:text-3xl lg:text-[2.25rem] leading-[1.02] text-[var(--text-primary)] text-balance"
                >
                  {item.title}
                </h3>
              </div>

              <div className="lg:col-span-6 flex flex-col sm:flex-row lg:flex-col xl:flex-row sm:items-center lg:items-start xl:items-center justify-between gap-3">
                <p className="text-[var(--text-secondary)] text-[13px] sm:text-sm leading-[1.6] max-w-[40ch]">
                  {item.description}
                </p>
                <button
                  type="button"
                  onClick={(e) => onInspect(item, e.currentTarget)}
                  className="inline-flex items-center gap-2 min-h-[40px] sm:min-h-[44px] px-4 py-2 rounded-full theme-control text-xs font-semibold active:scale-[0.97] cursor-pointer shrink-0 self-start focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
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
    const stickyTop = Number.isFinite(computedSheetTop) ? computedSheetTop : 84;

    return {
      stackTopInDoc,
      sheetHeight,
      rowGap,
      step: sheetHeight + rowGap,
      stickyTop,
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    let rafId = null;

    const updateActive = () => {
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
        updateActive();
        rafId = null;
      });
    };

    updateActive();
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
        setActiveImage(GALLERY_ITEMS[(currIdx + 1) % totalItems]);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        const currIdx = GALLERY_ITEMS.findIndex((i) => i.id === activeImage.id);
        setActiveImage(GALLERY_ITEMS[(currIdx - 1 + totalItems) % totalItems]);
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
      className="[--memory-stack-top:calc(var(--nav-height,64px)+46px)] lg:[--memory-stack-top:calc(var(--nav-height,68px)+20px)] pt-20 sm:pt-28 pb-16 sm:pb-24 px-4 sm:px-6 lg:px-8 paper-canvas-alt relative theme-border-b overflow-x-clip"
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

        {/* Mobile Compact Progress Strip */}
        <div className="lg:hidden sticky top-[var(--nav-height,60px)] z-30 -mx-4 sm:-mx-6 px-4 sm:px-6 mb-5 bg-[var(--bg-canvas-alt)]/95 theme-border-y">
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

        {/* Sticky Desktop Index Rail + Overlapping Sheets */}
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-10 xl:gap-14 items-start">
          <aside
            aria-label="Archive progress index"
            className="hidden lg:block lg:w-44 shrink-0 sticky top-[var(--memory-stack-top)] self-start pt-2"
          >
            <div className="flex items-center gap-2 text-xs font-medium text-[var(--text-muted)] mb-5">
              <Feather className="w-3.5 h-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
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

          {/* Overlapping Sticky Stack */}
          <div
            ref={stackRef}
            className="relative flex-1 w-full min-w-0 flex flex-col gap-10 sm:gap-14 lg:gap-20 pb-20 sm:pb-28 lg:pb-36"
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

      {/* Fullscreen Lightbox */}
      <AnimatePresence>
        {activeImage && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="lightbox-title"
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
            onClick={closeViewer}
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/92 backdrop-blur-md"
          >
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.97, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 10 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.22, ease: PRINT_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-4xl modal-viewport-panel bg-[#121210] border border-white/12 rounded-2xl overflow-hidden shadow-[0_28px_80px_rgba(0,0,0,0.88)] flex flex-col"
            >
              <button
                ref={closeButtonRef}
                type="button"
                onClick={closeViewer}
                aria-label="Close fullscreen print view"
                className="absolute top-3 right-3 z-30 w-11 h-11 rounded-full flex items-center justify-center bg-black/75 text-white border border-white/15 hover:bg-[var(--accent-primary)] hover:border-[var(--accent-primary)] active:scale-95 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
              >
                <X className="w-5 h-5" />
              </button>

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
                    const nextIdx =
                      dx < 0
                        ? (activeViewerIdx + 1) % totalItems
                        : (activeViewerIdx - 1 + totalItems) % totalItems;
                    setActiveImage(GALLERY_ITEMS[nextIdx]);
                  }
                }}
                className="relative w-full flex-1 min-h-0 bg-[#080807] flex items-center justify-center p-2 sm:p-5 overflow-hidden"
              >
                <DecodedImage
                  src={activeImage.image}
                  alt={`${activeImage.title} — ${activeImage.category}`}
                  width={activeImage.width}
                  height={activeImage.height}
                  className="max-w-full max-h-[65dvh] sm:max-h-[70dvh] w-auto h-auto object-contain object-center select-none"
                />
              </div>

              <div className="px-4 py-3.5 sm:px-6 sm:py-4 bg-[#161614] border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs mb-1">
                    <span className="font-mono text-[#FF8861] tabular-nums">
                      {activeImage.refNumber}
                    </span>
                    <span aria-hidden="true" className="text-neutral-500">
                      ·
                    </span>
                    <span className="text-neutral-300">{activeImage.category}</span>
                  </div>
                  <h3
                    id="lightbox-title"
                    className="font-display text-2xl sm:text-3xl text-[#F4F1EA] leading-tight"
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
                    onClick={() =>
                      setActiveImage(
                        GALLERY_ITEMS[(activeViewerIdx - 1 + totalItems) % totalItems]
                      )
                    }
                    aria-label="Previous print"
                    className="w-11 h-11 rounded-full flex items-center justify-center border border-white/15 text-[#F4F1EA] hover:border-[#FF8861] hover:text-[#FF8861] transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8861]"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveImage(GALLERY_ITEMS[(activeViewerIdx + 1) % totalItems])
                    }
                    aria-label="Next print"
                    className="w-11 h-11 rounded-full flex items-center justify-center border border-white/15 text-[#F4F1EA] hover:border-[#FF8861] hover:text-[#FF8861] transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8861]"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={closeViewer}
                    className="px-5 h-11 rounded-full bg-[#FF6E40] hover:bg-[#FF8861] active:scale-95 text-[#0B0B0A] text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8861]"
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
