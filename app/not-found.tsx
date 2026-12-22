import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <main className="min-h-screen paper-canvas text-[var(--text-primary)] flex items-center justify-center px-6 py-20">
      <div className="max-w-lg w-full text-center surface-card rounded-2xl p-8 sm:p-12 shadow-[var(--shadow-card)]">
        <div className="font-mono text-xs tracking-[0.16em] uppercase text-[var(--accent-primary)] mb-4">
          404 · Out of Bounds
        </div>
        <h1 className="font-display text-4xl sm:text-5xl leading-[1.02] text-[var(--text-primary)] mb-4">
          Page not <span className="font-serif-accent text-[var(--accent-primary)]">found</span>
        </h1>
        <p className="text-[var(--text-secondary)] text-sm sm:text-base leading-relaxed mb-8">
          That rally went past the end line. Head back to the court to keep exploring the archive.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 min-h-[44px] px-6 py-2.5 rounded-full bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[var(--accent-on-primary)] text-sm font-semibold active:scale-[0.97] transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Home</span>
        </Link>
      </div>
    </main>
  );
}
