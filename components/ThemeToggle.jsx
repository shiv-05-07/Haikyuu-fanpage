'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';
import { Sun, Moon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { usePrefersReducedMotion } from './MotionSystem';

function subscribeTheme(callback) {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener('haikyuu-theme-change', callback);
  window.addEventListener('storage', callback);
  return () => {
    window.removeEventListener('haikyuu-theme-change', callback);
    window.removeEventListener('storage', callback);
  };
}

function getThemeSnapshot() {
  if (typeof window === 'undefined') return true;
  try {
    const stored = localStorage.getItem('haikyuu_theme');
    if (stored === 'light' || stored === 'dark') {
      return stored === 'dark';
    }
  } catch {}
  return true; // Default: Warm Obsidian (dark mode)
}

function getThemeServerSnapshot() {
  return true;
}

function applyTheme(isDark) {
  const root = document.documentElement;
  if (isDark) {
    root.classList.add('dark');
    root.setAttribute('data-theme', 'dark');
  } else {
    root.classList.remove('dark');
    root.setAttribute('data-theme', 'light');
  }
}

export default function ThemeToggle({ className = '', iconClassName = '' }) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const transitionTimerRef = useRef(0);

  const isDark = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getThemeServerSnapshot
  );

  useEffect(() => {
    applyTheme(isDark);
  }, [isDark]);

  useEffect(() => {
    return () => {
      if (transitionTimerRef.current) {
        window.clearTimeout(transitionTimerRef.current);
        transitionTimerRef.current = 0;
      }
      if (typeof document !== 'undefined') {
        document.documentElement.classList.remove('theme-switching');
      }
    };
  }, []);

  const toggleTheme = () => {
    const nextDark = !isDark;
    const root = document.documentElement;

    if (!prefersReducedMotion) {
      root.classList.add('theme-switching');
      if (transitionTimerRef.current) {
        window.clearTimeout(transitionTimerRef.current);
      }
      transitionTimerRef.current = window.setTimeout(() => {
        root.classList.remove('theme-switching');
        transitionTimerRef.current = 0;
      }, 340);
    }

    try {
      localStorage.setItem('haikyuu_theme', nextDark ? 'dark' : 'light');
    } catch {}
    applyTheme(nextDark);
    window.dispatchEvent(new Event('haikyuu-theme-change'));
  };

  const resolvedIconClass =
    iconClassName || 'w-[17px] h-[17px] text-[var(--accent-primary)]';

  const iconTransition = prefersReducedMotion
    ? { duration: 0.01 }
    : { duration: 0.28, ease: [0.22, 1, 0.36, 1] };

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className={
        className ||
        'w-10 h-10 rounded-full theme-control inline-flex items-center justify-center active:scale-95 cursor-pointer shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]'
      }
    >
      <span className="relative w-[18px] h-[18px] inline-flex items-center justify-center">
        <AnimatePresence initial={false}>
          {isDark ? (
            <motion.span
              key="sun"
              initial={
                prefersReducedMotion
                  ? false
                  : { rotate: -65, scale: 0.55, opacity: 0 }
              }
              animate={{ rotate: 0, scale: 1, opacity: 1 }}
              exit={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { rotate: 65, scale: 0.55, opacity: 0 }
              }
              transition={iconTransition}
              className="absolute inset-0 inline-flex items-center justify-center"
            >
              <Sun className={resolvedIconClass} aria-hidden="true" />
            </motion.span>
          ) : (
            <motion.span
              key="moon"
              initial={
                prefersReducedMotion
                  ? false
                  : { rotate: 65, scale: 0.55, opacity: 0 }
              }
              animate={{ rotate: 0, scale: 1, opacity: 1 }}
              exit={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { rotate: -65, scale: 0.55, opacity: 0 }
              }
              transition={iconTransition}
              className="absolute inset-0 inline-flex items-center justify-center"
            >
              <Moon className={resolvedIconClass} aria-hidden="true" />
            </motion.span>
          )}
        </AnimatePresence>
      </span>
    </button>
  );
}
