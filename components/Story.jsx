'use client';

import { motion } from 'motion/react';
import { Sparkles, Trophy, Flame, Heart } from 'lucide-react';

export default function Story() {
  return (
    <section id="story" className="py-28 px-6 bg-[#EAE5D9] dark:bg-[#141414] relative overflow-hidden transition-colors">
      {/* Halftone texture background */}
      <div className="absolute inset-0 bg-halftone opacity-15 pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-20">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F26A21]/10 border border-[#F26A21]/30 text-[#F26A21] text-xs font-bold uppercase tracking-widest mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            <span>The Narrative Journey</span>
          </div>
          <h2 className="font-display text-5xl sm:text-7xl tracking-tight text-neutral-900 dark:text-neutral-50 mb-6">
            A TEAM THAT LEARNED TO <span className="text-[#F26A21]">FLY</span>
          </h2>
          <p className="text-neutral-700 dark:text-neutral-300 text-lg sm:text-xl font-medium leading-relaxed">
            Created by Haruichi Furudate, Haikyuu!! is more than a sports story—it is an emotional symphony of grit, soaring leaps, and unbreakable bonds forged on the volleyball court.
          </p>
        </div>

        {/* Featured Quote Banner */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mb-24 p-8 sm:p-12 rounded-3xl bg-neutral-900 text-white border-2 border-[#F26A21]/40 shadow-2xl relative overflow-hidden text-center"
        >
          <div className="absolute -right-10 -bottom-10 opacity-10 font-display text-9xl text-[#F26A21] pointer-events-none">
            飛べ
          </div>
          <p className="font-display text-2xl sm:text-4xl text-[#F26A21] mb-4 tracking-wide">
            &ldquo;Talent is something you make bloom. Instinct is something you polish.&rdquo;
          </p>
          <span className="text-xs uppercase tracking-widest text-neutral-400 font-bold">
            — Coach Toru Oikawa / Haikyuu Philosophy
          </span>
        </motion.div>

        {/* Editorial Narrative Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center mb-20">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#F26A21] mb-2 block">
              01. The Little Giant & The Height Deficit
            </span>
            <h3 className="font-display text-4xl sm:text-5xl text-neutral-900 dark:text-neutral-100 mb-6">
              HEAVENLY LEAP FROM THE SHADOWS
            </h3>
            <p className="text-neutral-700 dark:text-neutral-300 text-base sm:text-lg leading-relaxed mb-6">
              Fascinated by a diminutive player nicknamed the &ldquo;Little Giant&rdquo; dominating national television, Shoyo Hinata defied his lack of height with explosive vertical leaps, boundless energy, and unyielding refusal to stay grounded.
            </p>
            <div className="flex items-center gap-6 text-sm font-semibold text-neutral-800 dark:text-neutral-200">
              <div className="flex items-center gap-2">
                <Flame className="w-4 h-4 text-[#F26A21]" />
                <span>Explosive Vertical</span>
              </div>
              <div className="flex items-center gap-2">
                <Heart className="w-4 h-4 text-[#F26A21]" />
                <span>Fierce Determination</span>
              </div>
            </div>
          </div>
          <div className="rounded-2xl overflow-hidden border-2 border-neutral-900 dark:border-neutral-100 shadow-xl bg-neutral-900 group">
            <img
              src="/images/haikyuu/hinata-jump.jpg"
              alt="Hinata Jump"
              className="w-full h-[380px] object-cover group-hover:scale-105 transition-transform duration-500"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>

        {/* Editorial Narrative Grid 2 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div className="order-2 md:order-1 rounded-2xl overflow-hidden border-2 border-neutral-900 dark:border-neutral-100 shadow-xl bg-neutral-900 group">
            <img
              src="/images/haikyuu/karasuno-team.jpg"
              alt="Karasuno Team"
              className="w-full h-[380px] object-cover group-hover:scale-105 transition-transform duration-500"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="order-1 md:order-2">
            <span className="text-xs font-bold uppercase tracking-widest text-[#F26A21] mb-2 block">
              02. From Rivals to Unstoppable Duo
            </span>
            <h3 className="font-display text-4xl sm:text-5xl text-neutral-900 dark:text-neutral-100 mb-6">
              THE FREAK QUICK PARTNERSHIP
            </h3>
            <p className="text-neutral-700 dark:text-neutral-300 text-base sm:text-lg leading-relaxed mb-6">
              After clashing in junior high, Hinata and Kageyama found themselves in the same Karasuno High gym. Fusing Kageyama’s genius tosses with Hinata’s eyes-closed speed, they unlocked the legendary Freak Quick attack.
            </p>
            <div className="flex items-center gap-6 text-sm font-semibold text-neutral-800 dark:text-neutral-200">
              <div className="flex items-center gap-2">
                <Trophy className="w-4 h-4 text-[#F26A21]" />
                <span>Symbiotic Trust</span>
              </div>
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#F26A21]" />
                <span>National Ambition</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
