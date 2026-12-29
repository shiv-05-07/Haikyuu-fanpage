'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import ThemeToggle from './ThemeToggle';
import BlobButton from './BlobButton';
import {
  usePrefersReducedMotion,
  ScrollProgressBar,
  MOTION_TOKENS,
} from './MotionSystem';

const NAV_ITEMS = [
  { id: 'story', label: 'Story', index: '01' },
  { id: 'characters', label: 'Characters', index: '02' },
  { id: 'rivalries', label: 'Rivalries', index: '03' },
  { id: 'timeline', label: 'Timeline', index: '04' },
  { id: 'gallery', label: 'Gallery', index: '05' },
];

// Tuned slightly under-damped on open for organic Apple-style settling,
// and cleanly damped on close so the capsule retracts with zero snap or bounce.
const ISLAND_OPEN_SPRING = {
  type: 'spring',
  stiffness: 320,
  damping: 30,
  mass: 0.86,
};

const ISLAND_CLOSE_SPRING = {
  type: 'spring',
  stiffness: 340,
  damping: 33,
  mass: 0.84,
};

const MENU_LIST_VARIANTS = {
  open: {
    opacity: 1,
    transition: {
      delayChildren: 0.08,
      staggerChildren: 0.035,
      staggerDirection: 1,
    },
  },
  closed: {
    opacity: 0,
    transition: {
      staggerChildren: 0.018,
      staggerDirection: -1,
      duration: 0.16,
      ease: MOTION_TOKENS.ease.editorial,
    },
  },
};

const MENU_ITEM_VARIANTS = {
  open: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.34,
      ease: [0.22, 1, 0.36, 1],
    },
  },
  closed: {
    opacity: 0,
    y: -8,
    scale: 0.975,
    transition: {
      duration: 0.16,
      ease: [0.4, 0, 1, 1],
    },
  },
};

const FOOTER_CTA_VARIANTS = {
  open: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.36,
      delay: 0.18,
      ease: [0.22, 1, 0.36, 1],
    },
  },
  closed: {
    opacity: 0,
    y: -10,
    scale: 0.97,
    transition: {
      duration: 0.14,
      ease: [0.4, 0, 1, 1],
    },
  },
};

function DynamicMenuGlyph({ isOpen, reducedMotion }) {
  const transition = reducedMotion
    ? { duration: 0.1 }
    : { type: 'spring', stiffness: 460, damping: 32, mass: 0.7 };

  return (
    <span
      aria-hidden="true"
      className="relative w-[18px] h-[14px] inline-flex items-center justify-center"
    >
      <motion.span
        initial={false}
        animate={
          isOpen
            ? { y: 0, rotate: 45, width: 16 }
            : { y: -4.2, rotate: 0, width: 17 }
        }
        transition={transition}
        className="absolute h-[1.75px] rounded-full bg-current origin-center"
      />
      <motion.span
        initial={false}
        animate={
          isOpen
            ? { opacity: 0, scaleX: 0.2 }
            : { opacity: 1, scaleX: 1 }
        }
        transition={reducedMotion ? { duration: 0.08 } : { duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
        className="absolute w-[11px] h-[1.75px] rounded-full bg-current origin-center translate-x-[3px]"
      />
      <motion.span
        initial={false}
        animate={
          isOpen
            ? { y: 0, rotate: -45, width: 16 }
            : { y: 4.2, rotate: 0, width: 17 }
        }
        transition={transition}
        className="absolute h-[1.75px] rounded-full bg-current origin-center"
      />
    </span>
  );
}

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('');
  const [isScrolled, setIsScrolled] = useState(false);

  const islandRef = useRef(null);
  const brandRef = useRef(null);
  const controlsRef = useRef(null);
  const topBarRef = useRef(null);
  const panelRef = useRef(null);
  const menuButtonRef = useRef(null);
  const firstLinkRef = useRef(null);

  const [metrics, setMetrics] = useState({
    collapsedWidth: 288,
    collapsedHeight: 56,
    expandedWidth: 400,
    panelHeight: 344,
    maxPanelHeight: 420,
    measured: false,
  });

  const prefersReducedMotion = usePrefersReducedMotion();

  const measureIsland = useCallback(() => {
    if (typeof window === 'undefined') return;
    const vw = window.innerWidth || 390;
    const vh = window.visualViewport?.height || window.innerHeight || 800;
    const isSm = vw >= 640;

    // Horizontal padding + deliberate breathing space between Haikyuu!! brand and control cluster
    const horizontalPadding = isSm ? 22 : 18;
    const middleGap = isSm ? 44 : 28;

    const brandW = brandRef.current
      ? Math.ceil(brandRef.current.getBoundingClientRect().width)
      : 128;
    const controlsW = controlsRef.current
      ? Math.ceil(controlsRef.current.getBoundingClientRect().width)
      : 94;
    const barH = topBarRef.current
      ? Math.ceil(topBarRef.current.getBoundingClientRect().height)
      : isSm
        ? 60
        : 56;
    const rawPanelH = panelRef.current
      ? Math.ceil(panelRef.current.scrollHeight)
      : 344;

    const topOffset = isSm ? 16 : 12;
    const bottomMargin = isSm ? 16 : 12;
    const maxPanelH = Math.max(120, Math.floor(vh - topOffset - bottomMargin - barH));
    const panelH = Math.min(rawPanelH, maxPanelH);

    const collapsedW = Math.min(vw - 24, brandW + controlsW + middleGap + horizontalPadding);
    const expandedW = Math.min(vw - 24, isSm ? 444 : 400);

    // Keep --nav-height pinned to the collapsed pill footprint so expanding
    // the Dynamic Island never pushes sticky gallery stacks or scroll targets.
    const navFootprint = topOffset + barH;
    document.documentElement.style.setProperty('--nav-height', `${navFootprint}px`);

    setMetrics((prev) => {
      if (
        prev.measured &&
        prev.collapsedWidth === collapsedW &&
        prev.collapsedHeight === barH &&
        prev.expandedWidth === expandedW &&
        prev.panelHeight === panelH &&
        prev.maxPanelHeight === maxPanelH
      ) {
        return prev;
      }
      return {
        collapsedWidth: collapsedW,
        collapsedHeight: barH,
        expandedWidth: expandedW,
        panelHeight: panelH,
        maxPanelHeight: maxPanelH,
        measured: true,
      };
    });
  }, []);

  useEffect(() => {
    const rafId = window.requestAnimationFrame(measureIsland);
    let ro;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(measureIsland);
      if (brandRef.current) ro.observe(brandRef.current);
      if (controlsRef.current) ro.observe(controlsRef.current);
      if (topBarRef.current) ro.observe(topBarRef.current);
      if (panelRef.current) ro.observe(panelRef.current);
    }
    window.addEventListener('resize', measureIsland, { passive: true });
    window.visualViewport?.addEventListener('resize', measureIsland, { passive: true });
    return () => {
      window.cancelAnimationFrame(rafId);
      if (ro) ro.disconnect();
      window.removeEventListener('resize', measureIsland);
      window.visualViewport?.removeEventListener('resize', measureIsland);
    };
  }, [measureIsland]);

  useEffect(() => {
    let rafId = null;

    const evaluateScroll = () => {
      const scrollY = window.scrollY || window.pageYOffset;
      setIsScrolled(scrollY > 18);

      const navHeight =
        Number.parseFloat(
          getComputedStyle(document.documentElement).getPropertyValue('--nav-height')
        ) || 70;
      const triggerLine = navHeight + Math.min(window.innerHeight * 0.28, 220);

      const firstSection = document.getElementById(NAV_ITEMS[0].id);
      if (firstSection && firstSection.getBoundingClientRect().top > triggerLine + 48) {
        setActiveSection('');
        return;
      }

      let currentId = '';
      for (const item of NAV_ITEMS) {
        const el = document.getElementById(item.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= triggerLine && rect.bottom > navHeight + 24) {
          currentId = item.id;
        }
      }

      const quizEl = document.getElementById('quiz');
      if (quizEl) {
        const qRect = quizEl.getBoundingClientRect();
        if (qRect.top <= triggerLine && qRect.bottom > navHeight + 24) {
          currentId = 'quiz';
        }
      }

      setActiveSection((prev) => (prev !== currentId ? currentId : prev));
    };

    const onScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        evaluateScroll();
        rafId = null;
      });
    };

    const initialRaf = window.requestAnimationFrame(evaluateScroll);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.cancelAnimationFrame(initialRaf);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    if (panelRef.current) {
      panelRef.current.scrollTop = 0;
    }

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setMenuOpen(false);
        menuButtonRef.current?.focus();
        return;
      }

      if (e.key === 'Tab' && islandRef.current) {
        const focusable = Array.from(
          islandRef.current.querySelectorAll(
            'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => el.getAttribute('tabindex') !== '-1');
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    const focusTimer = window.setTimeout(() => {
      firstLinkRef.current?.focus({ preventScroll: true });
    }, prefersReducedMotion ? 20 : 180);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.clearTimeout(focusTimer);
    };
  }, [menuOpen, prefersReducedMotion]);

  const handleAnchorClick = (e, targetId) => {
    e.preventDefault();
    const wasOpen = menuOpen;
    if (wasOpen) setMenuOpen(false);

    const scrollToTarget = () => {
      if (!targetId || targetId === '#') {
        window.scrollTo({
          top: 0,
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
        });
        setActiveSection('');
        if (window.history?.pushState) {
          window.history.pushState(null, '', window.location.pathname);
        }
        return;
      }

      const cleanId = targetId.replace(/^#/, '');
      const el = document.getElementById(cleanId);
      if (!el) return;
      const navHeight =
        Number.parseFloat(
          getComputedStyle(document.documentElement).getPropertyValue('--nav-height')
        ) || 70;
      const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - navHeight - 10);
      window.scrollTo({
        top,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
      setActiveSection(cleanId);
      if (window.history?.pushState) {
        window.history.pushState(null, '', `#${cleanId}`);
      }
    };

    if (wasOpen) {
      // Wait just a beat so the reverse morph starts smoothly alongside scroll
      window.setTimeout(scrollToTarget, prefersReducedMotion ? 0 : 90);
    } else {
      scrollToTarget();
    }
  };

  const expandedHeight = metrics.collapsedHeight + metrics.panelHeight;
  const collapsedRadius = Math.round(metrics.collapsedHeight / 2);

  const shellTransition = prefersReducedMotion
    ? { duration: 0.14, ease: [0.22, 1, 0.36, 1] }
    : menuOpen
      ? ISLAND_OPEN_SPRING
      : { ...ISLAND_CLOSE_SPRING, delay: 0.045 };

  const surfaceClass = menuOpen
    ? 'dynamic-island-surface dynamic-island-surface-open'
    : isScrolled
      ? 'dynamic-island-surface dynamic-island-surface-scrolled'
      : 'dynamic-island-surface';

  return (
    <>
      <header className="fixed top-3 sm:top-4 inset-x-0 z-50 flex justify-center px-3 pointer-events-none">
        <motion.div
          ref={islandRef}
          initial={false}
          animate={
            metrics.measured
              ? {
                  width: menuOpen ? metrics.expandedWidth : metrics.collapsedWidth,
                  height: menuOpen ? expandedHeight : metrics.collapsedHeight,
                  borderRadius: menuOpen ? 28 : collapsedRadius,
                }
              : {
                  height: metrics.collapsedHeight,
                  borderRadius: collapsedRadius,
                }
          }
          transition={shellTransition}
          style={{
            minHeight: metrics.collapsedHeight,
            transformOrigin: '50% 0%',
            willChange: prefersReducedMotion ? 'auto' : 'width, height, border-radius',
          }}
          className={`pointer-events-auto relative overflow-hidden max-w-[calc(100vw-24px)] ${surfaceClass}`}
        >
          {/* Persistent Top Pill Bar */}
          <div
            ref={topBarRef}
            className="relative z-20 flex items-center justify-between gap-7 sm:gap-11 h-[56px] sm:h-[60px] pl-2 sm:pl-2.5 pr-1.5 sm:pr-2"
          >
            {/* Brand: Haikyuu emblem + wordmark */}
            <a
              ref={brandRef}
              href="#"
              onClick={(e) => handleAnchorClick(e, '#')}
              className="inline-flex items-center gap-2.5 min-h-[44px] group whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--island-accent)] rounded-full pr-1.5"
            >
              <motion.span
                aria-hidden="true"
                initial={false}
                animate={
                  prefersReducedMotion
                    ? undefined
                    : { scale: menuOpen ? 1.04 : 1 }
                }
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="w-10 h-10 sm:w-10 sm:h-10 rounded-full bg-[var(--island-emblem-bg)] text-[var(--island-emblem-fg)] flex items-center justify-center font-jp text-sm font-bold shadow-[inset_0_1px_0_rgba(255,255,255,0.16)] transition-transform duration-150 group-hover:scale-105 group-active:scale-95 shrink-0"
              >
                烏
              </motion.span>
              <span className="font-display text-[17px] sm:text-[18px] tracking-[-0.03em] text-[var(--island-text)] whitespace-nowrap shrink-0">
                Haikyuu!!
              </span>
            </a>

            {/* Right Controls: Theme Toggle + Animated Menu Trigger (44x44px touch targets) */}
            <div
              ref={controlsRef}
              className="flex items-center gap-1.5 sm:gap-2 shrink-0"
            >
              <ThemeToggle
                className="w-11 h-11 rounded-full island-theme-toggle inline-flex items-center justify-center active:scale-92 cursor-pointer shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--island-accent)]"
                iconClassName="w-[18px] h-[18px] text-[var(--island-switch-fg)]"
              />

              <button
                ref={menuButtonRef}
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={menuOpen}
                aria-controls="dynamic-island-menu"
                className={`w-11 h-11 rounded-full island-icon-btn inline-flex items-center justify-center active:scale-92 cursor-pointer shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--island-accent)] ${
                  menuOpen
                    ? '!bg-[var(--island-accent-soft)] !border-[var(--island-accent-border)] !text-[var(--island-accent-text)]'
                    : ''
                }`}
              >
                <DynamicMenuGlyph
                  isOpen={menuOpen}
                  reducedMotion={prefersReducedMotion}
                />
              </button>
            </div>

            {/* Subtle scroll reading hairline clipped inside bottom of resting pill */}
            <motion.div
              aria-hidden="true"
              initial={false}
              animate={{ opacity: menuOpen ? 0 : 1 }}
              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-none absolute inset-x-5 bottom-[1px] h-[3px] overflow-hidden rounded-full"
            >
              <ScrollProgressBar />
            </motion.div>
          </div>

          {/* Expandable Navigation Body (scrollable on short viewports & landscape phones) */}
          <motion.nav
            ref={panelRef}
            id="dynamic-island-menu"
            aria-label="Primary site navigation"
            aria-hidden={!menuOpen}
            inert={!menuOpen}
            initial={false}
            animate={menuOpen ? 'open' : 'closed'}
            style={{
              width: metrics.measured ? metrics.expandedWidth : '100%',
              maxHeight: metrics.maxPanelHeight,
            }}
            className={`absolute left-1/2 -translate-x-1/2 top-[56px] sm:top-[60px] z-10 px-3 pb-3 pt-0.5 overflow-y-auto overflow-x-hidden overscroll-contain ${
              menuOpen ? 'pointer-events-auto' : 'pointer-events-none'
            }`}
          >
            {/* Subtle separator */}
            <motion.div
              aria-hidden="true"
              initial={false}
              animate={
                menuOpen
                  ? { opacity: 1, scaleX: 1 }
                  : { opacity: 0, scaleX: 0.72 }
              }
              transition={
                prefersReducedMotion
                  ? { duration: 0.1 }
                  : {
                      duration: menuOpen ? 0.28 : 0.16,
                      delay: menuOpen ? 0.04 : 0,
                      ease: [0.22, 1, 0.36, 1],
                    }
              }
              className="h-px w-full bg-[var(--island-divider)] origin-center mb-2"
            />

            <motion.ul
              variants={MENU_LIST_VARIANTS}
              className="flex flex-col gap-1"
            >
              {NAV_ITEMS.map((item, idx) => {
                const isActive = activeSection === item.id;
                return (
                  <motion.li key={item.id} variants={MENU_ITEM_VARIANTS}>
                    <a
                      ref={idx === 0 ? firstLinkRef : undefined}
                      href={`#${item.id}`}
                      onClick={(e) => handleAnchorClick(e, item.id)}
                      aria-current={isActive ? 'page' : undefined}
                      tabIndex={menuOpen ? 0 : -1}
                      className={`group relative min-h-[44px] px-3.5 rounded-[14px] border flex items-center justify-between transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--island-accent)] ${
                        isActive
                          ? 'text-[var(--island-accent-text)] bg-[var(--island-accent-soft)] border-[var(--island-accent-border)]'
                          : 'border-transparent text-[var(--island-text)] hover:bg-[var(--island-hover)]'
                      }`}
                    >
                      <span className="inline-flex items-center gap-3 min-w-0">
                        <span
                          className={`font-mono text-[11px] tabular-nums tracking-[0.04em] transition-colors duration-150 ${
                            isActive
                              ? 'text-[var(--island-accent-text)] font-semibold'
                              : 'text-[var(--island-text-muted)] group-hover:text-[var(--island-text-secondary)]'
                          }`}
                        >
                          {item.index}
                        </span>
                        <span className="text-[15px] font-medium whitespace-nowrap">
                          {item.label}
                        </span>
                      </span>

                      <span className="inline-flex items-center gap-2 shrink-0">
                        {isActive && (
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-[var(--island-accent-text)] tracking-[0.02em]">
                            <span
                              aria-hidden="true"
                              className="w-1.5 h-1.5 rounded-full bg-[var(--island-accent)]"
                            />
                            <span>Current</span>
                          </span>
                        )}
                        <ArrowUpRight
                          aria-hidden="true"
                          className={`w-4 h-4 transition-transform duration-200 ${
                            isActive
                              ? 'text-[var(--island-accent-text)]'
                              : 'text-[var(--island-text-muted)] opacity-70 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5'
                          }`}
                        />
                      </span>
                    </a>
                  </motion.li>
                );
              })}
            </motion.ul>

            <motion.div
              variants={FOOTER_CTA_VARIANTS}
              className="mt-2.5 pt-2.5 border-t border-[var(--island-divider)]"
            >
              <BlobButton
                href="#quiz"
                variant="island-primary"
                radius="16px"
                onClick={(e) => handleAnchorClick(e, 'quiz')}
                tabIndex={menuOpen ? 0 : -1}
                className="w-full min-h-[46px] px-4 text-[14px] font-semibold whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--island-accent)]"
              >
                <span>Take the Fan Quiz</span>
                <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </BlobButton>
            </motion.div>
          </motion.nav>
        </motion.div>
      </header>

      {/* Smooth Frosted Backdrop */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            key="dynamic-island-backdrop"
            initial={{ opacity: 0 }}
            animate={{
              opacity: 1,
              transition: {
                duration: prefersReducedMotion ? 0.1 : 0.28,
                ease: [0.22, 1, 0.36, 1],
              },
            }}
            exit={{
              opacity: 0,
              transition: {
                duration: prefersReducedMotion ? 0.1 : 0.22,
                ease: [0.22, 1, 0.36, 1],
              },
            }}
            onClick={() => setMenuOpen(false)}
            aria-hidden="true"
            className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[4px]"
          />
        )}
      </AnimatePresence>

      {/* Spacer pinned to collapsed floating pill footprint */}
      <div
        aria-hidden="true"
        className="w-full shrink-0"
        style={{ height: 'var(--nav-height, 72px)' }}
      />
    </>
  );
}
