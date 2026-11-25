'use client';

import { ScrollReveal } from './MotionSystem';

const FOOTER_LINKS = [
  { id: 'story', label: 'Story' },
  { id: 'characters', label: 'Characters' },
  { id: 'rivalries', label: 'Rivalries' },
  { id: 'timeline', label: 'Timeline' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'quiz', label: 'Fan Quiz' },
];

export default function Footer() {
  const handleSmoothNav = (e, targetId) => {
    e.preventDefault();
    const el = document.getElementById(targetId);
    if (!el) return;
    const navHeight =
      parseFloat(
        getComputedStyle(document.documentElement).getPropertyValue('--nav-height')
      ) || 80;
    const top = el.getBoundingClientRect().top + window.scrollY - navHeight - 12;
    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#101010] text-neutral-400 py-16 px-6 border-t border-neutral-800">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
        {/* Brand */}
        <ScrollReveal
          variant="fade-up"
          delay={0}
          className="flex items-center gap-3"
        >
          <div className="w-10 h-10 bg-[#F26A21] rounded-lg flex items-center justify-center font-display text-2xl text-white shadow-lg">
            烏
          </div>
          <div className="flex flex-col">
            <span className="font-display text-2xl tracking-wider text-white">
              HAIKYUU!!
            </span>
            <span className="text-[10px] tracking-widest text-[#F26A21] font-semibold font-jp">
              ハイキュー!! — 飛べ
            </span>
          </div>
        </ScrollReveal>

        {/* Links */}
        <ScrollReveal
          variant="fade-up"
          delay={0.08}
          className="flex flex-wrap items-center justify-center gap-6 text-sm font-semibold text-neutral-300"
        >
          {FOOTER_LINKS.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              onClick={(e) => handleSmoothNav(e, link.id)}
              className="relative py-1 hover:text-[#F26A21] transition-colors after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-full after:h-0.5 after:bg-[#F26A21] after:scale-x-0 hover:after:scale-x-100 after:origin-left after:transition-transform after:duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F26A21] rounded"
            >
              {link.label}
            </a>
          ))}
        </ScrollReveal>

        {/* Copyright */}
        <ScrollReveal
          variant="fade-up"
          delay={0.16}
          className="text-xs text-neutral-500 text-center md:text-right"
        >
          <p>© {new Date().getFullYear()} Haikyuu!! Fan Experience.</p>
          <p className="mt-1">
            Created with passion for Haruichi Furudate’s legendary masterpiece.
          </p>
        </ScrollReveal>
      </div>
    </footer>
  );
}
