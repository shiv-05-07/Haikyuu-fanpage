'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';
import { Sun, Moon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { usePrefersReducedMotion } from './MotionSystem';

const INK_DURATION_MS = 800;

// Dual-layer asymmetric manga sumi-ink SVG alpha masks (viewBox 0..1000, centered at 500,500).
// Every interior angle guarantees >= 300/1000 solid opaque radius so full-viewport coverage
// completes cleanly without edge gaps, while outer irregular lobes, rounded branching fingers,
// and discrete ink droplets advance at slightly varied speeds during expansion.
const INK_MAIN_SVG = encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000">` +
    `<path fill="#000" fill-opacity="0.22" d="M500 145 C565 135 612 178 668 158 C734 134 785 202 798 265 C812 332 872 342 868 418 C864 484 824 524 855 592 C882 652 818 726 756 758 C706 784 684 858 614 862 C554 865 530 822 465 846 C398 870 332 822 308 758 C286 698 214 704 184 636 C152 564 192 508 166 446 C142 388 186 306 248 278 C306 252 318 176 392 162 C436 153 466 150 500 145 Z"/>` +
    `<path fill="#000" d="M500 164 C558 156 604 198 656 180 C716 160 762 224 776 282 C790 342 846 354 842 422 C838 482 802 518 830 582 C854 636 798 702 742 732 C694 758 674 828 610 834 C554 838 528 798 468 820 C406 844 348 800 326 740 C306 686 240 688 212 626 C182 560 218 508 194 448 C172 394 214 322 270 296 C322 272 334 198 400 184 C442 175 470 168 500 164 Z"/>` +
    `<circle cx="712" cy="144" r="12" fill="#000"/>` +
    `<ellipse cx="878" cy="368" rx="13" ry="9" transform="rotate(-18 878 368)" fill="#000"/>` +
    `<circle cx="842" cy="686" r="10" fill="#000"/>` +
    `<circle cx="322" cy="842" r="11" fill="#000"/>` +
    `<ellipse cx="148" cy="492" rx="11" ry="8" transform="rotate(24 148 492)" fill="#000"/>` +
    `<circle cx="238" cy="236" r="9" fill="#000"/>` +
    `<circle cx="602" cy="884" r="8" fill="#000"/>` +
    `</svg>`
);

const INK_TENDRILS_SVG = encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000">` +
    `<path fill="#000" fill-opacity="0.2" d="M518 162 C592 114 654 170 698 214 C750 264 838 248 864 330 C886 396 828 462 868 536 C904 602 872 680 796 710 C730 736 744 824 664 844 C598 860 546 806 482 836 C416 866 356 854 320 782 C286 714 206 738 180 656 C156 584 214 532 182 462 C152 392 168 314 236 276 C304 238 316 164 394 166 C452 168 482 188 518 162 Z"/>` +
    `<path fill="#000" d="M518 178 C584 132 642 184 686 226 C734 272 820 258 846 334 C866 394 812 458 852 528 C886 588 856 664 786 692 C724 716 738 806 662 826 C598 844 548 790 486 818 C422 848 368 836 334 768 C302 702 222 726 196 650 C172 582 228 534 198 468 C168 402 184 328 248 292 C312 256 322 184 396 184 C452 184 480 204 518 178 Z"/>` +
    `<ellipse cx="604" cy="144" rx="18" ry="12" transform="rotate(-24 604 144)" fill="#000"/>` +
    `<ellipse cx="862" cy="456" rx="20" ry="11" transform="rotate(8 862 456)" fill="#000"/>` +
    `<ellipse cx="732" cy="804" rx="16" ry="10" transform="rotate(36 732 804)" fill="#000"/>` +
    `<ellipse cx="236" cy="722" rx="15" ry="10" transform="rotate(-32 236 722)" fill="#000"/>` +
    `<ellipse cx="204" cy="298" rx="16" ry="11" transform="rotate(28 204 298)" fill="#000"/>` +
    `<circle cx="672" cy="122" r="7" fill="#000"/>` +
    `<circle cx="894" cy="502" r="8" fill="#000"/>` +
    `<circle cx="784" cy="788" r="8" fill="#000"/>` +
    `<circle cx="446" cy="868" r="9" fill="#000"/>` +
    `<circle cx="174" cy="684" r="7" fill="#000"/>` +
    `<circle cx="162" cy="368" r="8" fill="#000"/>` +
    `<circle cx="332" cy="172" r="7" fill="#000"/>` +
    `<circle cx="476" cy="120" r="6" fill="#000"/>` +
    `</svg>`
);

let maskVarsInitialized = false;

function ensureInkMaskVars(root) {
  if (maskVarsInitialized || !root) return;
  maskVarsInitialized = true;
  root.style.setProperty('--ink-mask-main', `url("data:image/svg+xml,${INK_MAIN_SVG}")`);
  root.style.setProperty(
    '--ink-mask-tendrils',
    `url("data:image/svg+xml,${INK_TENDRILS_SVG}")`
  );
}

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
  const activeTransitionRef = useRef(null);
  const activeAnimRef = useRef(null);
  const transitionSeqRef = useRef(0);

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
      try {
        activeAnimRef.current?.cancel?.();
      } catch {}
      try {
        activeTransitionRef.current?.skipTransition?.();
      } catch {}
      activeAnimRef.current = null;
      activeTransitionRef.current = null;
      if (typeof document !== 'undefined') {
        const root = document.documentElement;
        root.classList.remove('theme-switching', 'theme-ink-transition');
        delete root.dataset.inkDirection;
      }
    };
  }, []);

  const commitThemeSync = (nextDark) => {
    try {
      localStorage.setItem('haikyuu_theme', nextDark ? 'dark' : 'light');
    } catch {}
    applyTheme(nextDark);
    window.dispatchEvent(new Event('haikyuu-theme-change'));
  };

  const runFallbackTransition = (nextDark) => {
    const root = document.documentElement;
    if (transitionTimerRef.current) {
      window.clearTimeout(transitionTimerRef.current);
    }
    root.classList.add('theme-switching');
    commitThemeSync(nextDark);
    transitionTimerRef.current = window.setTimeout(() => {
      root.classList.remove('theme-switching');
      transitionTimerRef.current = 0;
    }, 340);
  };

  const toggleTheme = (e) => {
    const nextDark = !isDark;
    const root = document.documentElement;
    const seq = ++transitionSeqRef.current;

    // Cancel any running fallback timer or previous View Transition before starting
    if (transitionTimerRef.current) {
      window.clearTimeout(transitionTimerRef.current);
      transitionTimerRef.current = 0;
    }
    root.classList.remove('theme-switching');
    try {
      activeAnimRef.current?.cancel?.();
    } catch {}
    try {
      activeTransitionRef.current?.skipTransition?.();
    } catch {}
    activeAnimRef.current = null;
    activeTransitionRef.current = null;

    if (prefersReducedMotion) {
      root.classList.remove('theme-ink-transition');
      delete root.dataset.inkDirection;
      commitThemeSync(nextDark);
      return;
    }

    const canUseViewTransition =
      typeof document.startViewTransition === 'function' &&
      typeof root.animate === 'function';

    if (!canUseViewTransition) {
      runFallbackTransition(nextDark);
      return;
    }

    const rect = e?.currentTarget?.getBoundingClientRect?.();
    const vw = window.innerWidth || 1024;
    const vh = window.innerHeight || 768;
    const originX = rect ? rect.left + rect.width / 2 : vw / 2;
    const originY = rect ? rect.top + rect.height / 2 : 34;

    // Max distance from click point to farthest viewport corner, scaled over minimum
    // solid SVG core radius (~0.295 of box) so every pixel of the viewport closes cleanly.
    const maxCornerDist = Math.hypot(
      Math.max(originX, vw - originX),
      Math.max(originY, vh - originY)
    );
    const finalSize1 = Math.ceil((maxCornerDist / 0.295) * 1.08);
    const finalSize2 = Math.ceil((maxCornerDist / 0.295) * 1.18);

    const sizeAt = (f1, f2) =>
      `${Math.max(12, Math.round(finalSize1 * f1))}px ${Math.max(12, Math.round(finalSize1 * f1))}px, ${Math.max(16, Math.round(finalSize2 * f2))}px ${Math.max(16, Math.round(finalSize2 * f2))}px`;
    const posAt = (f1, f2) => {
      const s1 = Math.max(12, Math.round(finalSize1 * f1));
      const s2 = Math.max(16, Math.round(finalSize2 * f2));
      return `${(originX - s1 / 2).toFixed(1)}px ${(originY - s1 / 2).toFixed(1)}px, ${(originX - s2 / 2).toFixed(1)}px ${(originY - s2 / 2).toFixed(1)}px`;
    };

    try {
      ensureInkMaskVars(root);
      root.classList.add('theme-ink-transition');
      root.dataset.inkDirection = nextDark ? 'to-dark' : 'to-light';

      const transition = document.startViewTransition(() => {
        flushSync(() => {
          commitThemeSync(nextDark);
        });
      });

      activeTransitionRef.current = transition;

      transition.ready
        .then(() => {
          if (seq !== transitionSeqRef.current) return;
          // Vary intermediate expansion ratios between primary ink body & outward tendrils
          const anim = root.animate(
            [
              {
                offset: 0,
                maskSize: sizeAt(0, 0),
                maskPosition: posAt(0, 0),
              },
              {
                offset: 0.24,
                maskSize: sizeAt(0.14, 0.21),
                maskPosition: posAt(0.14, 0.21),
              },
              {
                offset: 0.55,
                maskSize: sizeAt(0.42, 0.54),
                maskPosition: posAt(0.42, 0.54),
              },
              {
                offset: 0.82,
                maskSize: sizeAt(0.76, 0.86),
                maskPosition: posAt(0.76, 0.86),
              },
              {
                offset: 1,
                maskSize: sizeAt(1, 1),
                maskPosition: posAt(1, 1),
              },
            ],
            {
              duration: INK_DURATION_MS,
              easing: 'cubic-bezier(0.32, 0.04, 0.22, 1)',
              fill: 'forwards',
              pseudoElement: '::view-transition-new(root)',
            }
          );
          activeAnimRef.current = anim;
        })
        .catch(() => {
          // Safe fallback if View Transition animation fails to start
        });

      transition.finished
        .catch(() => {})
        .finally(() => {
          if (seq !== transitionSeqRef.current) return;
          activeTransitionRef.current = null;
          activeAnimRef.current = null;
          root.classList.remove('theme-ink-transition');
          delete root.dataset.inkDirection;
        });
    } catch {
      root.classList.remove('theme-ink-transition');
      delete root.dataset.inkDirection;
      runFallbackTransition(nextDark);
    }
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
