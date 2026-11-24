'use client';

import { TIMELINE } from '@/data/haikyuuData';
import { Sparkles, Trophy, Calendar } from 'lucide-react';
import { motion } from 'motion/react';

export default function Timeline() {
  return (
    <section id="timeline" className="py-28 px-6 bg-[#F5F2EA] dark:bg-[#101010] relative transition-colors">
      <div className="absolute inset-0 bg-halftone opacity-10 pointer-events-none" />

      <div className="max-w-6xl mx-auto relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-20">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F26A21]/10 border border-[#F26A21]/30 text-[#F26A21] text-xs font-bold uppercase tracking-widest mb-4">
            <Calendar className="w-3.5 h-3.5" />
            <span>Chronological Ascent</span>
          </div>
          <h2 className="font-display text-5xl sm:text-7xl tracking-tight text-neutral-900 dark:text-neutral-50 mb-6">
            THE <span className="text-[#F26A21]">JOURNEY</span>
          </h2>
          <p className="text-neutral-700 dark:text-neutral-300 text-lg sm:text-xl font-medium">
            From an empty junior high club room to the roaring floors of the Spring High Nationals.
          </p>
        </div>

        {/* Timeline Container */}
        <div className="relative border-l-2 border-[#F26A21] ml-4 sm:ml-32 pl-8 sm:pl-12 space-y-16">
          {TIMELINE.map((item, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.08 }}
              className="relative group"
            >
              {/* Timeline Marker Dot */}
              <div className="absolute -left-[41px] sm:-left-[57px] top-1.5 w-6 h-6 rounded-full bg-[#F26A21] border-4 border-[#F5F2EA] dark:border-[#101010] shadow-lg group-hover:scale-125 transition-transform" />

              {/* Date Badge on Left (Desktop) */}
              <div className="hidden sm:block absolute -left-32 top-1 w-24 text-right font-display text-sm text-[#F26A21] uppercase tracking-wider">
                {item.date}
              </div>

              {/* Card Content */}
              <div className="rounded-2xl bg-white dark:bg-neutral-900 border-2 border-neutral-900 dark:border-neutral-800 p-6 sm:p-8 shadow-[4px_4px_0px_0px_#101010] dark:shadow-[4px_4px_0px_0px_#F26A21] grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                <div className="md:col-span-8">
                  <span className="inline-block px-3 py-1 bg-[#F26A21]/10 text-[#F26A21] text-xs font-bold uppercase rounded-lg mb-2">
                    {item.phase} · {item.date}
                  </span>
                  <h3 className="font-display text-3xl sm:text-4xl text-neutral-900 dark:text-neutral-50 mb-3">
                    {item.title}
                  </h3>
                  <p className="text-neutral-700 dark:text-neutral-300 text-sm sm:text-base leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="md:col-span-4 rounded-xl overflow-hidden border border-neutral-300 dark:border-neutral-700 h-40 bg-neutral-900">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                </div>
              </div>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
}
