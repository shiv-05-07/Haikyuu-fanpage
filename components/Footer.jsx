'use client';

import { ArrowUp } from 'lucide-react';
import { usePrefersReducedMotion } from './MotionSystem';
import BlobButton from './BlobButton';

const FOOTER_LINKS = [
  { id: 'story', label: 'Story' },
  { id: 'characters', label: 'Characters' },
  { id: 'rivalries', label: 'Rivalries' },
  { id: 'timeline', label: 'Timeline' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'quiz', label: 'Quiz' },
];

export default function Footer() {
  const prefersReducedMotion = usePrefersReducedMotion();

  const handleSmoothNav = (e, targetId) => {
    e.preventDefault();
    const el = document.getElementById(targetId);
    if (!el) return;
    const navHeight =
      parseFloat(
        getComputedStyle(document.documentElement).getPropertyValue('--nav-height')
      ) || 68;
    const top = el.getBoundingClientRect().top + window.scrollY - navHeight - 10;
    window.scrollTo({
      top: Math.max(0, top),
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  return (
    <footer className="paper-canvas-alt text-[var(--text-muted)] py-14 sm:py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 pb-10 theme-border-b">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="w-9 h-9 rounded-md bg-[var(--text-primary)] text-[var(--bg-canvas)] flex items-center justify-center font-jp text-base font-bold"
            >
              烏
            </span>
            <div>
              <div className="font-display text-xl text-[var(--text-primary)] leading-none">
                Haikyuu!!
              </div>
              <div className="font-jp text-xs text-[var(--text-muted)] mt-1">
                ハイキュー!! — 飛べ
              </div>
            </div>
          </div>

          {/* Nav Links */}
          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-x-6 gap-y-2.5 text-sm font-medium"
          >
            {FOOTER_LINKS.map((link) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={(e) => handleSmoothNav(e, link.id)}
                className="text-[var(--text-secondary)] hover:text-[var(--accent-primary)] transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] rounded-sm"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Back to Top */}
          <BlobButton
            type="button"
            variant="secondary"
            onClick={scrollToTop}
            aria-label="Back to top"
            className="min-h-[42px] px-5 py-2 text-xs font-medium shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
          >
            <span>Back to top</span>
            <ArrowUp className="w-3.5 h-3.5 text-[var(--accent-primary)] blob-icon-accent" aria-hidden="true" />
          </BlobButton>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
          <p>© {new Date().getFullYear()} Haikyuu!! Fan Monograph.</p>
          <p>Dedicated to Haruichi Furudate&apos;s masterpiece.</p>
        </div>
      </div>
    </footer>
  );
}
