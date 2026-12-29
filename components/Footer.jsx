'use client';

import { ArrowUp } from 'lucide-react';
import BlobButton from './BlobButton';
import {
  ScrollReveal,
  HeadingReveal,
  DepthLayer,
  usePrefersReducedMotion,
  useIsCompactViewport,
} from './MotionSystem';

const FOOTER_LINKS = [
  { id: 'story', label: 'Story' },
  { id: 'characters', label: 'Characters' },
  { id: 'rivalries', label: 'Rivalries' },
  { id: 'timeline', label: 'Timeline' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'quiz', label: 'Challenge' },
];

export default function Footer() {
  const prefersReducedMotion = usePrefersReducedMotion();
  const isCompact = useIsCompactViewport();

  const handleSmoothNav = (e, id) => {
    e.preventDefault();
    const target = document.getElementById(id);
    if (!target) return;
    const navHeight =
      parseFloat(
        getComputedStyle(document.documentElement).getPropertyValue('--nav-height')
      ) || 68;
    const top = target.getBoundingClientRect().top + window.scrollY - navHeight - 10;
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
    <footer className="paper-canvas-alt text-[var(--text-muted)] pt-20 pb-14 sm:pt-28 sm:pb-16 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Subtle top hairline & restrained background watermark connecting back to Hero */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 inset-x-10 sm:inset-x-24 h-px bg-gradient-to-r from-transparent via-[var(--accent-primary)]/45 to-transparent"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-8 sm:top-6 z-0 flex justify-center overflow-hidden select-none"
      >
        <DepthLayer offset={isCompact ? 6 : 22}>
          <span className="story-watermark font-jp font-bold whitespace-nowrap text-[clamp(6.5rem,22vw,16rem)] leading-none tracking-[0.06em]">
            「飛べ」
          </span>
        </DepthLayer>
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Emotional Finale Block */}
        <div className="text-center max-w-2xl mx-auto pb-14 sm:pb-16 mb-10 sm:mb-12 theme-border-b">
          <ScrollReveal
            variant="eyebrow"
            className="flex items-center justify-center gap-2 text-xs font-mono uppercase tracking-[0.14em] text-[var(--text-muted)] mb-5"
          >
            <span aria-hidden="true" className="w-6 h-px bg-[var(--border-strong)]" />
            <span className="font-jp text-[var(--accent-primary)] font-semibold">飛べ</span>
            <span aria-hidden="true">·</span>
            <span>End of Exhibition</span>
            <span aria-hidden="true" className="w-6 h-px bg-[var(--border-strong)]" />
          </ScrollReveal>

          <HeadingReveal
            as="h2"
            primaryText="The next point is"
            accentText="yours."
            className="font-display text-[clamp(2.5rem,6vw,4.5rem)] leading-[0.98] text-[var(--text-primary)] mb-5"
          />

          <ScrollReveal
            as="p"
            variant="fade-up"
            delay={0.08}
            className="text-[var(--text-secondary)] text-base sm:text-lg leading-[1.7] max-w-[50ch] mx-auto mb-8"
          >
            As long as the ball has not touched the floor, the rally is never truly over. Thank you for stepping across the court with Karasuno High—keep looking up at the net.
          </ScrollReveal>

          <ScrollReveal variant="scale-up" delay={0.12}>
            <BlobButton
              type="button"
              variant="secondary"
              onClick={scrollToTop}
              aria-label="Back to top"
              className="min-h-[44px] px-6 py-2.5 text-sm font-medium inline-flex items-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
            >
              <span>Back to top</span>
              <ArrowUp className="w-4 h-4 text-[var(--accent-primary)] blob-icon-accent" aria-hidden="true" />
            </BlobButton>
          </ScrollReveal>
        </div>

        {/* Utility & Navigation Bar */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 pb-8 theme-border-b">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="w-9 h-9 rounded-md bg-[var(--text-primary)] text-[var(--bg-canvas)] flex items-center justify-center font-jp text-base font-bold shrink-0"
            >
              烏
            </span>
            <div>
              <div className="font-display text-xl text-[var(--text-primary)] leading-none">
                Haikyuu!!
              </div>
              <div className="font-jp text-xs text-[var(--text-muted)] mt-1">
                ハイキュー!! — 飛べ · The Flight of the Crows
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
                className="min-h-[44px] inline-flex items-center text-[var(--text-secondary)] hover:text-[var(--accent-primary)] transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] rounded-sm"
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>

        {/* Attribution & Unofficial Fan Disclaimer */}
        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[var(--text-muted)] leading-relaxed">
          <p>
            © {new Date().getFullYear()} Haikyuu!! Fan Monograph · Dedicated to Haruichi Furudate&apos;s masterpiece.
          </p>
          <p>
            Unofficial fan exhibition created for the Embarko Student Challenge. Not officially affiliated with Haikyuu!! or Shueisha.
          </p>
        </div>
      </div>
    </footer>
  );
}
