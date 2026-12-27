'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { Sun, Moon } from 'lucide-react';

import { motion, AnimatePresence } from 'motion/react';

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
  const isDark = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getThemeServerSnapshot
  );

  useEffect(() => {
    applyTheme(isDark);
  }, [isDark]);

  const toggleTheme = () => {
    const nextDark = !isDark;
    try {
      localStorage.setItem('haikyuu_theme', nextDark ? 'dark' : 'light');
    } catch {}
    applyTheme(nextDark);
    window.dispatchEvent(new Event('haikyuu-theme-change'));
  };

  const resolvedIconClass =
    iconClassName || 'w-[17px] h-[17px] text-[var(--accent-primary)]';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className={
        className ||
        'w-9 h-9 sm:w-10 sm:h-10 rounded-full theme-control inline-flex items-center justify-center active:scale-95 cursor-pointer shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]'
      }
    >
      <AnimatePresence mode="wait" initial={false}>
        {isDark ? (
          <motion.span
            key="sun"
            initial={{ rotate: -45, scale: 0.65, opacity: 0 }}
            animate={{ rotate: 0, scale: 1, opacity: 1 }}
            exit={{ rotate: 45, scale: 0.65, opacity: 0 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="inline-flex items-center justify-center"
          >
            <Sun className={resolvedIconClass} />
          </motion.span>
        ) : (
          <motion.span
            key="moon"
            initial={{ rotate: 45, scale: 0.65, opacity: 0 }}
            animate={{ rotate: 0, scale: 1, opacity: 1 }}
            exit={{ rotate: -45, scale: 0.65, opacity: 0 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="inline-flex items-center justify-center"
          >
            <Moon className={resolvedIconClass} />
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
}
