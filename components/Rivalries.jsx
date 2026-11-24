'use client';

import { RIVALRIES } from '@/data/haikyuuData';
import { Swords, Sparkles, Trophy } from 'lucide-react';
import { motion } from 'motion/react';

export default function Rivalries() {
  return (
    <section id="rivalries" className="py-28 px-6 bg-[#EAE5D9] dark:bg-[#141414] relative transition-colors">
      <div className="absolute inset-0 bg-halftone opacity-15 pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-20">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F26A21]/10 border border-[#F26A21]/30 text-[#F26A21] text-xs font-bold uppercase tracking-widest mb-4">
            <Swords className="w-3.5 h-3.5" />
            <span>The Court Never Forgets</span>
          </div>
          <h2 className="font-display text-5xl sm:text-7xl tracking-tight text-neutral-900 dark:text-neutral-50 mb-6">
            EPIC <span className="text-[#F26A21]">RIVALRIES</span>
          </h2>
          <p className="text-neutral-700 dark:text-neutral-300 text-lg sm:text-xl font-medium">
            Volleyball is a sport where you fight across the net. Discover the legendary school rivalries that defined Karasuno’s journey to Nationals.
          </p>
        </div>

        {/* Rivalry Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {RIVALRIES.map((rivalry, idx) => (
            <motion.div
              key={rivalry.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
              className="rounded-3xl bg-white dark:bg-neutral-900 border-2 border-neutral-900 dark:border-neutral-800 shadow-[6px_6px_0px_0px_#101010] dark:shadow-[6px_6px_0px_0px_#F26A21] overflow-hidden flex flex-col justify-between"
            >
              <div className="relative h-72 bg-neutral-900 overflow-hidden">
                <img
                  src={rivalry.image}
                  alt={rivalry.title}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent flex flex-col justify-end p-6">
                  <div className="text-xs uppercase tracking-widest text-[#F26A21] font-bold mb-1">
                    {rivalry.schools}
                  </div>
                  <h3 className="font-display text-3xl sm:text-4xl text-white tracking-wide">
                    {rivalry.title}
                  </h3>
                </div>
              </div>

              <div className="p-8 flex flex-col justify-between flex-grow">
                <div>
                  <div className="font-display text-lg text-[#F26A21] mb-2">
                    {rivalry.subtitle}
                  </div>
                  <p className="text-neutral-700 dark:text-neutral-300 text-base leading-relaxed mb-6">
                    {rivalry.description}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-neutral-100 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#F26A21] mb-1">
                    Key Match Moment
                  </div>
                  <p className="text-xs sm:text-sm text-neutral-800 dark:text-neutral-200 font-medium">
                    {rivalry.keyMoment}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
}
