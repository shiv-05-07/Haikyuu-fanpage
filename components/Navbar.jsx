'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import ThemeToggle from './ThemeToggle';
import {
  usePrefersReducedMotion,
  ScrollProgressBar,
  MOTION_TOKENS,
} from './MotionSystem';

const NAV_ITEMS = [
  { id: 'story', label: 'Story' },
  { id: 'characters', label: 'Characters' },
  { id: 'rivalries', label: 'Rivalries' },
  { id: 'timeline', label: 'Timeline' },
  { id: 'gallery', label: 'Gallery' },
];

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('');
  const [isScrolled, setIsScrolled] = useState(false);
  const headerRef = useRef(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  const updateNavbarHeightVar = useCallback(() => {
    if (!headerRef.current || typeof document === 'undefined') return;
    const height = Math.ceil(headerRef.current.getBoundingClientRect().height);
    if (height > 0) {
      document.documentElement.style.setProperty('--nav-height', `${height}px`);
    }
  }, []);

  useEffect(() => {
    updateNavbarHeightVar();
    let resizeObserver;
    if (typeof ResizeObserver !== 'undefined' && headerRef.current) {
      resizeObserver = new ResizeObserver(updateNavbarHeightVar);
      resizeObserver.observe(headerRef.current);
    }
    window.addEventListener('resize', updateNavbarHeightVar, { passive: true });
    return () => {
      if (resizeObserver) resizeObserver.disconnect();
      window.removeEventListener('resize', updateNavbarHeightVar);
    };
  }, [updateNavbarHeightVar, mobileMenuOpen]);

  useEffect(() => {
    let rafId = null;

    const evaluateScroll = () => {
      const scrollY = window.scrollY || window.pageYOffset;
      setIsScrolled(scrollY > 12);

      const navHeight = headerRef.current
        ? headerRef.current.getBoundingClientRect().height
        : 68;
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

      if (currentId !== undefined) {
        setActiveSection((prev) => (prev !== currentId ? currentId : prev));
      }
    };

    const onScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        evaluateScroll();
        rafId = null;
      });
    };

    evaluateScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  const handleAnchorClick = (e, targetId) => {
    e.preventDefault();
    const wasOpen = mobileMenuOpen;
    if (wasOpen) setMobileMenuOpen(false);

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
      const navHeight = headerRef.current
        ? headerRef.current.getBoundingClientRect().height
        : 68;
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
      requestAnimationFrame(scrollToTarget);
    } else {
      scrollToTarget();
    }
  };

  return (
    <>
      <header
        ref={headerRef}
        className={`fixed top-0 inset-x-0 z-50 w-full transition-[background-color,height] duration-200 ${
          isScrolled ? 'nav-glass-scrolled h-[60px]' : 'nav-glass h-[68px]'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center justify-between gap-4 lg:gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="#"
            onClick={(e) => handleAnchorClick(e, '#')}
            className="inline-flex items-center gap-2.5 group whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] rounded-md"
          >
            <span
              aria-hidden="true"
              className="w-8 h-8 rounded-md bg-[var(--text-primary)] text-[var(--bg-canvas)] flex items-center justify-center font-jp text-sm font-bold transition-transform duration-150 group-hover:scale-105 group-active:scale-95"
            >
              烏
            </span>
            <span className="font-display text-lg sm:text-xl tracking-[-0.03em] text-[var(--text-primary)] whitespace-nowrap shrink-0">
              Haikyuu!!
            </span>
          </a>

          {/* Zone 2: Clean Single-Line Typography Nav Links */}
          <nav
            aria-label="Primary site navigation"
            className="hidden md:flex items-center gap-5 lg:gap-7"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => handleAnchorClick(e, item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative py-2 text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] rounded-sm ${
                    isActive
                      ? 'text-[var(--text-primary)]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-underline"
                      transition={{
                        type: 'spring',
                        stiffness: 420,
                        damping: 34,
                      }}
                      className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[var(--accent-primary)] pointer-events-none"
                    />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Theme Toggle + Single Primary Action */}
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <ThemeToggle />

            <a
              href="#quiz"
              onClick={(e) => handleAnchorClick(e, 'quiz')}
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 text-[13px] font-semibold bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[var(--accent-on-primary)] rounded-full active:scale-[0.97] transition-all duration-150 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-canvas)]"
            >
              <span>Take Quiz</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation-drawer"
              className="md:hidden w-10 h-10 rounded-full theme-control inline-flex items-center justify-center active:scale-95 cursor-pointer shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Continuous Scroll Progress Rail */}
        <ScrollProgressBar />

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.nav
              id="mobile-navigation-drawer"
              aria-label="Mobile navigation"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2, ease: MOTION_TOKENS.ease.editorial }}
              className="md:hidden absolute top-full left-0 w-full bg-[var(--bg-card)] theme-border-b px-4 py-4 flex flex-col gap-1 shadow-[var(--shadow-card)]"
            >
              {NAV_ITEMS.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    onClick={(e) => handleAnchorClick(e, item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`min-h-[44px] px-3.5 rounded-lg text-[15px] font-medium flex items-center justify-between transition-colors ${
                      isActive
                        ? 'bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                        : 'text-[var(--text-primary)] hover:bg-[var(--bg-canvas-alt)]'
                    }`}
                  >
                    <span>{item.label}</span>
                    {isActive && (
                      <span className="text-xs font-mono text-[var(--accent-primary)]">
                        Current
                      </span>
                    )}
                  </a>
                );
              })}

              <div className="pt-2 mt-2 theme-border-t">
                <a
                  href="#quiz"
                  onClick={(e) => handleAnchorClick(e, 'quiz')}
                  className="min-h-[44px] px-4 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-on-primary)] text-[14px] font-semibold flex items-center justify-center gap-2 active:scale-[0.98] transition-transform"
                >
                  <span>Take the Fan Quiz</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </a>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>

      {/* Mobile Backdrop */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
            className="md:hidden fixed inset-0 z-40 bg-black/45"
          />
        )}
      </AnimatePresence>

      {/* Navbar Spacer */}
      <div
        aria-hidden="true"
        className="w-full shrink-0"
        style={{ height: 'var(--nav-height, 68px)' }}
      />
    </>
  );
}
