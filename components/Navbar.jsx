'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { Menu, X, Trophy } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import ThemeToggle from './ThemeToggle';
import { usePrefersReducedMotion } from './MotionSystem';

const NAV_ITEMS = [
  { id: 'story', label: 'Story' },
  { id: 'characters', label: 'Characters' },
  { id: 'rivalries', label: 'Rivalries' },
  { id: 'timeline', label: 'Timeline' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'quiz', label: 'Quiz', icon: true },
];

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('');
  const [isScrolled, setIsScrolled] = useState(false);
  const headerRef = useRef(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  // Dynamically measure navbar height and sync --nav-height CSS custom property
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
      resizeObserver = new ResizeObserver(() => {
        updateNavbarHeightVar();
      });
      resizeObserver.observe(headerRef.current);
    }

    window.addEventListener('resize', updateNavbarHeightVar, { passive: true });
    return () => {
      if (resizeObserver) resizeObserver.disconnect();
      window.removeEventListener('resize', updateNavbarHeightVar);
    };
  }, [updateNavbarHeightVar, mobileMenuOpen]);

  // Active-section tracking & scroll surface elevation (flicker-free in both directions)
  useEffect(() => {
    let rafId = null;

    const evaluateScroll = () => {
      const scrollY = window.scrollY || window.pageYOffset;
      setIsScrolled(scrollY > 16);

      const navHeight = headerRef.current
        ? headerRef.current.getBoundingClientRect().height
        : 80;
      const anchorTriggerLine = navHeight + Math.min(window.innerHeight * 0.26, 200);

      // If near the very top of the page (Hero section), clear active section
      const firstSection = document.getElementById(NAV_ITEMS[0].id);
      if (firstSection) {
        const firstRect = firstSection.getBoundingClientRect();
        if (firstRect.top > anchorTriggerLine + 60) {
          setActiveSection('');
          return;
        }
      }

      let currentId = '';
      for (const item of NAV_ITEMS) {
        const el = document.getElementById(item.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= anchorTriggerLine && rect.bottom > navHeight + 24) {
          currentId = item.id;
        }
      }

      // If scrolled to the very bottom of the page, activate the last visible section
      if (
        !currentId &&
        window.innerHeight + scrollY >= document.documentElement.scrollHeight - 40
      ) {
        currentId = NAV_ITEMS[NAV_ITEMS.length - 1].id;
      }

      if (currentId) {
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

  // Lock body scroll & handle Escape key when mobile drawer is open
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  // Smooth anchor navigation using dynamic navbar height offset
  const handleAnchorClick = (e, targetId) => {
    e.preventDefault();
    const wasMobileMenuOpen = mobileMenuOpen;
    if (wasMobileMenuOpen) {
      setMobileMenuOpen(false);
    }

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
      const sectionEl = document.getElementById(cleanId);
      if (!sectionEl) return;

      const navHeight = headerRef.current
        ? headerRef.current.getBoundingClientRect().height
        : 80;
      updateNavbarHeightVar();

      const elementTop = sectionEl.getBoundingClientRect().top + window.scrollY;
      const offsetPosition = Math.max(0, elementTop - navHeight - 12);

      window.scrollTo({
        top: offsetPosition,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });

      setActiveSection(cleanId);
      if (window.history?.pushState) {
        window.history.pushState(null, '', `#${cleanId}`);
      }
    };

    if (wasMobileMenuOpen) {
      // Allow drawer closing layout frame to settle before measuring navbar height
      requestAnimationFrame(() => {
        scrollToTarget();
      });
    } else {
      scrollToTarget();
    }
  };

  return (
    <>
      <header
        ref={headerRef}
        className={`fixed top-0 inset-x-0 z-50 w-full border-b transition-all duration-300 ${
          isScrolled
            ? 'glass-surface-elevated h-[72px]'
            : 'glass-surface h-20'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-full flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Brand Wordmark */}
          <a
            href="#"
            onClick={(e) => handleAnchorClick(e, '#')}
            className="flex items-center gap-3 group shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F26A21] rounded-md"
          >
            <div className="w-9 h-9 bg-[#101010] dark:bg-[#F5F2EA] text-[#F5F2EA] dark:text-[#101010] rounded flex items-center justify-center font-display text-xl font-bold shadow-sm transition-transform duration-200 group-hover:scale-105 group-active:scale-95">
              烏
            </div>
            <div className="flex flex-col">
              <span className="font-display text-xl tracking-wider text-neutral-900 dark:text-neutral-100 leading-none">
                HAIKYUU!!
              </span>
              <span className="text-[10px] tracking-widest text-[#F26A21] font-semibold uppercase font-jp mt-0.5">
                ハイキュー!!
              </span>
            </div>
          </a>

          {/* Zone 2: Navigation Links with Smooth Active Section Indicator */}
          <nav
            aria-label="Primary site navigation"
            className="hidden lg:flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-neutral-600 dark:text-neutral-300"
          >
            {NAV_ITEMS.map((item, idx) => {
              const isActive = activeSection === item.id;
              return (
                <div key={item.id} className="flex items-center">
                  <a
                    href={`#${item.id}`}
                    onClick={(e) => handleAnchorClick(e, item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`relative px-3 py-2 rounded-md transition-colors duration-200 whitespace-nowrap shrink-0 flex items-center gap-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F26A21] ${
                      isActive
                        ? 'text-[#F26A21] dark:text-[#F26A21]'
                        : 'hover:text-[#F26A21] dark:hover:text-[#F26A21]'
                    }`}
                  >
                    {item.icon && (
                      <Trophy className="w-3.5 h-3.5 text-[#F26A21]" />
                    )}
                    <span className="relative z-10">{item.label}</span>

                    {/* Animated Active Section Indicator Pill & Underline */}
                    {isActive && (
                      <motion.span
                        layoutId="navbar-active-indicator"
                        transition={{
                          type: 'spring',
                          stiffness: 380,
                          damping: 32,
                        }}
                        className="absolute inset-0 rounded-md bg-[#F26A21]/10 dark:bg-[#F26A21]/15 border border-[#F26A21]/30 pointer-events-none"
                      >
                        <span className="absolute bottom-0 left-2.5 right-2.5 h-0.5 bg-[#F26A21] rounded-full" />
                      </motion.span>
                    )}
                  </a>
                  {idx < NAV_ITEMS.length - 1 && (
                    <span
                      aria-hidden="true"
                      className="text-neutral-300 dark:text-neutral-700 mx-1 select-none"
                    >
                      ·
                    </span>
                  )}
                </div>
              );
            })}
          </nav>

          {/* Zone 3: Primary Action & Theme Toggle */}
          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            <ThemeToggle />

            <a
              href="#quiz"
              onClick={(e) => handleAnchorClick(e, 'quiz')}
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-bold uppercase tracking-wider text-white bg-[#F26A21] hover:bg-[#d55512] active:scale-[0.97] rounded transition-all duration-200 whitespace-nowrap shrink-0 shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F26A21] focus-visible:ring-offset-2"
            >
              Play Challenge
            </a>

            {/* Mobile Menu Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="lg:hidden p-2 rounded-lg glass-control text-neutral-800 dark:text-neutral-200 hover:text-[#F26A21] dark:hover:text-[#F26A21] active:scale-95 transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F26A21]"
              aria-label={mobileMenuOpen ? 'Close mobile menu' : 'Open mobile menu'}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation-drawer"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Glass Navigation Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.nav
              id="mobile-navigation-drawer"
              aria-label="Mobile navigation"
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="lg:hidden absolute top-full left-0 w-full glass-surface-elevated border-b p-5 flex flex-col gap-2 shadow-2xl"
            >
              {NAV_ITEMS.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    onClick={(e) => handleAnchorClick(e, item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`px-4 py-2.5 rounded-lg text-base font-semibold transition-all flex items-center justify-between ${
                      isActive
                        ? 'bg-[#F26A21]/15 text-[#F26A21] border border-[#F26A21]/30'
                        : 'text-neutral-800 dark:text-neutral-200 hover:bg-neutral-900/5 dark:hover:bg-white/5 hover:text-[#F26A21]'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      {item.icon && <Trophy className="w-4 h-4 text-[#F26A21]" />}
                      {item.id === 'quiz' ? 'Fan Quiz Challenge' : item.label}
                    </span>
                    {isActive && (
                      <span className="w-2 h-2 rounded-full bg-[#F26A21]" />
                    )}
                  </a>
                );
              })}
            </motion.nav>
          )}
        </AnimatePresence>
      </header>

      {/* Backdrop overlay when mobile menu is open to prevent accidental background taps */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
            className="lg:hidden fixed inset-0 z-40 bg-black/30 backdrop-blur-[2px]"
          />
        )}
      </AnimatePresence>

      {/* Spacer matching dynamic navbar height so initial Hero layout is never covered */}
      <div
        aria-hidden="true"
        className="w-full shrink-0"
        style={{ height: 'var(--nav-height, 80px)' }}
      />
    </>
  );
}
