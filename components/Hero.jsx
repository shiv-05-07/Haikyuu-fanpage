'use client';

import { useEffect } from 'react';
import { motion } from 'motion/react';
import { ArrowDown, Flame, Sparkles, ChevronRight } from 'lucide-react';

export default function Hero() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden bg-[#F5F2EA] dark:bg-[#101010] py-20 px-6 border-b border-neutral-300 dark:border-neutral-800 transition-colors">
      {/* Background Manga Speed Lines & Halftone */}
      <div className="absolute inset-0 bg-speed-lines opacity-20 pointer-events-none" />
      <div className="absolute inset-0 bg-halftone opacity-10 dark:opacity-5 pointer-events-none" />

      <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-16 items-center relative z-10">
        
        {/* Left Column: Typographic Editorial Impact */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
          className="lg:col-span-7 flex flex-col items-start text-left"
        >
          {/* Unboxed Metadata */}
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#F26A21] mb-6">
            <span>Karasuno High School</span>
            <span aria-hidden="true">·</span>
            <span>Volleyball Club</span>
            <span aria-hidden="true">·</span>
            <span>Est. Spring High</span>
          </div>

          {/* Main Headline */}
          <div className="overflow-hidden mb-4">
            <motion.h1
              initial={{ y: 80, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
              className="font-display text-7xl sm:text-8xl lg:text-9xl tracking-tight text-neutral-900 dark:text-neutral-50 leading-none"
            >
              FLY <span className="text-[#F26A21]">HIGH.</span>
            </motion.h1>
          </div>

          {/* Japanese Accent */}
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="font-jp text-lg sm:text-2xl font-bold text-neutral-500 dark:text-neutral-400 mb-6 tracking-wider"
          >
            「 飛べ — 限界のその先へ 」
          </motion.div>

          {/* Supporting Text */}
          <motion.p
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="text-base sm:text-lg text-neutral-700 dark:text-neutral-300 max-w-xl mb-10 leading-relaxed font-normal"
          >
            The court is ours. The limit is the sky. Witness the thrilling ascent of the fallen crows as they fight for every single bounce of the ball in Haruichi Furudate’s legendary masterpiece.
          </motion.p>

          {/* CTA Buttons with liquid-glass */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
            className="flex flex-wrap items-center gap-4"
          >
            <a
              href="#story"
              glass=""
              className="px-6 py-3 bg-[#F26A21] hover:bg-[#d55512] text-white font-bold text-xs uppercase tracking-widest rounded transition-all flex items-center gap-2 group shadow-sm"
            >
              <span>Explore the Story</span>
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </a>

            <a
              href="#characters"
              glass=""
              className="px-6 py-3 bg-transparent hover:bg-neutral-200 dark:hover:bg-neutral-800 text-neutral-900 dark:text-neutral-100 font-bold text-xs uppercase tracking-widest rounded border border-neutral-300 dark:border-neutral-700 transition-all"
            >
              Meet the Team
            </a>
          </motion.div>

          {/* Quick Metrics Strip */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.7 }}
            className="grid grid-cols-3 gap-6 mt-16 pt-8 border-t border-neutral-300 dark:border-neutral-800 w-full"
          >
            <div>
              <div className="font-display text-3xl sm:text-4xl text-neutral-900 dark:text-neutral-100 tabular-nums">04</div>
              <div className="text-[11px] text-neutral-500 font-semibold uppercase tracking-wider mt-1">Powerhouses</div>
            </div>
            <div>
              <div className="font-display text-3xl sm:text-4xl text-neutral-900 dark:text-neutral-100 tabular-nums">10+</div>
              <div className="text-[11px] text-neutral-500 font-semibold uppercase tracking-wider mt-1">Karasuno Crows</div>
            </div>
            <div>
              <div className="font-display text-3xl sm:text-4xl text-[#F26A21] tabular-nums">100%</div>
              <div className="text-[11px] text-neutral-500 font-semibold uppercase tracking-wider mt-1">Dedication</div>
            </div>
          </motion.div>
        </motion.div>

        {/* Right Column: Reliable local hero image */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="lg:col-span-5 relative"
        >
          <div className="relative w-full h-[360px] sm:h-[500px] rounded-2xl overflow-hidden border border-neutral-300 dark:border-neutral-700 shadow-2xl bg-neutral-900">
            <img
              src="/images/haikyuu/hero/hero-hero-hinata-spike.jpg"
              alt="Shoyo Hinata leaping for a powerful volleyball spike"
              className="absolute inset-0 w-full h-full object-cover object-center"
              fetchPriority="high"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent flex flex-col justify-end p-6">
              <div className="text-xs uppercase tracking-widest text-[#F26A21] font-bold mb-1">
                Chapter 01 · The Spring High
              </div>
              <p className="text-white text-sm font-medium italic">
                &ldquo;Talent is something you make bloom. Instinct is something you polish.&rdquo;
              </p>
              <a href="#story" className="mt-4 px-4 py-2 bg-white/20 hover:bg-[#F26A21] text-white font-bold text-xs uppercase rounded w-max transition-colors">
                View Monograph
              </a>
            </div>
          </div>
        </motion.div>

      </div>
    </section>
  );
}
