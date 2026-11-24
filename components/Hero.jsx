'use client';

import { useEffect } from 'react';
import { motion } from 'motion/react';
import { ArrowDown, Flame, Sparkles, ChevronRight } from 'lucide-react';

export default function Hero() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden bg-gradient-to-b from-[#F5F2EA] via-[#EAE5D9] to-[#F5F2EA] dark:from-[#101010] dark:via-[#181818] dark:to-[#101010] py-20 px-6">
      {/* Background Manga Speed Lines & Halftone */}
      <div className="absolute inset-0 bg-speed-lines opacity-40 pointer-events-none" />
      <div className="absolute inset-0 bg-halftone opacity-20 dark:opacity-10 pointer-events-none" />
      
      {/* Ambient Orange Glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#F26A21]/15 rounded-full blur-[120px] pointer-events-none animate-pulse" />

      <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10">
        
        {/* Left Column: Typographic Line Reveal */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
          className="lg:col-span-7 flex flex-col items-start text-left"
        >
          {/* Top Label */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F26A21]/10 border border-[#F26A21]/30 text-[#F26A21] text-xs font-bold uppercase tracking-widest mb-6 relative overflow-hidden"
          >
            <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-white/20 to-transparent" />
            <Flame className="w-3.5 h-3.5 animate-pulse" />
            <span>Karasuno High School Volleyball Club</span>
          </motion.div>

          {/* Main Headline Line Reveal */}
          <div className="overflow-hidden mb-4">
            <motion.h1
              initial={{ y: 100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
              className="font-display text-7xl sm:text-8xl lg:text-9xl tracking-tight text-neutral-900 dark:text-neutral-50 leading-none"
            >
              FLY <span className="text-[#F26A21] underline decoration-[#F26A21]/40 decoration-wavy">HIGH.</span>
            </motion.h1>
          </div>

          {/* Japanese Accent Line Reveal */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="font-jp text-lg sm:text-2xl font-bold text-neutral-500 dark:text-neutral-400 mb-6 tracking-wider"
          >
            「 飛べ — 限界のその先へ 」
          </motion.div>

          {/* Supporting Text */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="text-lg sm:text-xl text-neutral-700 dark:text-neutral-300 max-w-xl mb-10 leading-relaxed font-medium"
          >
            The court is ours. The limit is the sky. Witness the thrilling ascent of the fallen crows as they fight for every single bounce of the ball.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
            className="flex flex-wrap items-center gap-4"
          >
            <a
              href="#story"
              className="px-8 py-4 bg-[#F26A21] hover:bg-[#d55512] text-white font-bold rounded-xl shadow-xl shadow-[#F26A21]/30 transition-all flex items-center gap-2 group text-sm uppercase tracking-wider relative overflow-hidden"
            >
              <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-white/30 to-transparent" />
              <span>Explore the Story</span>
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </a>

            <a
              href="#characters"
              className="px-8 py-4 bg-transparent hover:bg-neutral-200 dark:hover:bg-neutral-800 text-neutral-900 dark:text-neutral-100 font-bold rounded-xl border border-neutral-300 dark:border-neutral-700 transition-all text-sm uppercase tracking-wider"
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
              <div className="font-display text-3xl sm:text-4xl text-[#F26A21] tabular-nums">04</div>
              <div className="text-xs text-neutral-500 font-semibold uppercase tracking-wider">National Powerhouses</div>
            </div>
            <div>
              <div className="font-display text-3xl sm:text-4xl text-[#F26A21] tabular-nums">10+</div>
              <div className="text-xs text-neutral-500 font-semibold uppercase tracking-wider">Legendary Crows</div>
            </div>
            <div>
              <div className="font-display text-3xl sm:text-4xl text-[#F26A21] tabular-nums">100%</div>
              <div className="text-xs text-neutral-500 font-semibold uppercase tracking-wider">Passionate Heart</div>
            </div>
          </motion.div>
        </motion.div>

        {/* Right Column: Cinematic Manga Image Showcase */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9, rotate: 1 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ duration: 0.9, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-5 relative"
        >
          <div className="relative rounded-3xl overflow-hidden border-4 border-neutral-900 dark:border-neutral-100 shadow-2xl bg-neutral-900 group">
            <img
              src="/images/haikyuu/hero-volleyball.jpg"
              alt="Haikyuu Volleyball Action"
              className="w-full h-[480px] sm:h-[540px] object-cover group-hover:scale-105 transition-transform duration-700"
              referrerPolicy="no-referrer"
            />
            {/* Manga Frame Accent */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex flex-col justify-end p-8">
              <div className="inline-block bg-[#F26A21] text-white px-3 py-1 text-xs font-bold rounded mb-2 w-max">
                SPIKE MATCH POINT
              </div>
              <p className="text-white text-sm font-medium italic">
                &ldquo;Talent is something you make bloom. Instinct is something you polish.&rdquo;
              </p>
            </div>
          </div>

          {/* Floating Japanese Badge */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.6 }}
            className="absolute -bottom-6 -left-6 bg-white dark:bg-neutral-900 border-2 border-neutral-900 dark:border-neutral-100 p-4 rounded-2xl shadow-xl hidden sm:block"
          >
            <div className="font-display text-xl text-[#F26A21]">青春・情熱・勝利</div>
            <div className="text-xs text-neutral-500 font-bold uppercase tracking-wider">Youth, Passion, Victory</div>
          </motion.div>
        </motion.div>

      </div>
    </section>
  );
}
