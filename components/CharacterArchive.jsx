'use client';

import { useState, useEffect } from 'react';
import { CHARACTERS } from '@/data/haikyuuData';
import { X, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ScrollReveal,
  HeadingReveal,
  LeadTextReveal,
} from './MotionSystem';

export default function CharacterArchive() {
  const [selectedCharacter, setSelectedCharacter] = useState(null);

  useEffect(() => {
    if (!selectedCharacter) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setSelectedCharacter(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedCharacter]);

  return (
    <section
      id="characters"
      className="py-28 px-6 bg-[#F5F2EA] dark:bg-[#101010] relative transition-colors border-b border-neutral-300 dark:border-neutral-800"
    >
      <div className="absolute inset-0 bg-halftone opacity-10 pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-20">
          <ScrollReveal
            variant="eyebrow"
            className="flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#F26A21] mb-4"
          >
            <span>Roster</span>
            <span aria-hidden="true">·</span>
            <span>Karasuno & Rivals</span>
          </ScrollReveal>

          <HeadingReveal
            as="h2"
            primaryText="MEET THE"
            accentText="CROWS"
            className="font-display text-5xl sm:text-7xl tracking-tight text-neutral-900 dark:text-neutral-50 mb-6"
          />

          <LeadTextReveal
            text="Explore the legendary roster of Karasuno High and beyond. Click any card to inspect detailed stats and signature abilities."
            className="text-neutral-700 dark:text-neutral-300 text-base sm:text-lg font-normal"
          />
        </div>

        {/* Character Grid — Each card has an independent repeatable ScrollReveal trigger */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {CHARACTERS.map((char, idx) => (
            <ScrollReveal
              key={char.id}
              variant="fade-up"
              delay={(idx % 3) * 0.07}
              onClick={() => setSelectedCharacter(char)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setSelectedCharacter(char);
                }
              }}
              aria-label={`Inspect ${char.name} profile`}
              className="group cursor-pointer rounded-lg bg-white dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-800 shadow-sm hover:shadow-xl hover:-translate-y-1 hover:border-[#F26A21] dark:hover:border-[#F26A21] transition-all duration-300 overflow-hidden flex flex-col justify-between focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F26A21]"
            >
              <div className="relative aspect-video w-full overflow-hidden bg-neutral-900 flex items-center justify-center">
                {char.image ? (
                  <>
                    {/* Background Layer: Same character image, object-fit: cover, slight blur, reduced brightness */}
                    <img
                      src={char.image}
                      alt=""
                      aria-hidden="true"
                      loading="lazy"
                      className="absolute inset-0 w-full h-full object-cover object-center scale-110 blur-md brightness-[0.42] saturate-125 pointer-events-none select-none transition-transform duration-700 group-hover:scale-125"
                    />
                    {/* Subtle radial vignette for depth */}
                    <div className="absolute inset-0 bg-black/20 pointer-events-none" />
                    {/* Foreground Layer: Sharp original character portrait, centered horizontally and vertically with object-fit: contain */}
                    <img
                      src={char.image}
                      alt={char.name}
                      loading="lazy"
                      className="relative z-10 w-full h-full object-contain object-center group-hover:scale-105 transition-transform duration-500 drop-shadow-[0_8px_20px_rgba(0,0,0,0.6)]"
                    />
                  </>
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-neutral-800 to-neutral-900 flex flex-col items-center justify-center p-6 text-center">
                    <div className="w-14 h-14 rounded bg-[#F26A21]/20 border border-[#F26A21] flex items-center justify-center mb-3 text-[#F26A21] font-display text-2xl">
                      #{char.number}
                    </div>
                    <div className="font-display text-xl text-white tracking-wide">
                      {char.name}
                    </div>
                    <div className="text-xs text-neutral-400 mt-1 uppercase tracking-wider font-semibold">
                      {char.school}
                    </div>
                  </div>
                )}
                <div className="absolute top-3 right-3 bg-[#101010]/85 backdrop-blur-md text-white font-display text-lg px-2.5 py-0.5 rounded shadow z-20 border border-white/15 group-hover:border-[#F26A21]/60 group-hover:text-[#F26A21] transition-colors">
                  #{char.number}
                </div>
                {char.image && (
                  <div className="absolute bottom-0 inset-x-0 z-20 bg-gradient-to-t from-black/90 via-black/45 to-transparent p-4 pt-10 pointer-events-none">
                    <div className="text-[10px] uppercase tracking-widest text-[#F26A21] font-bold font-jp drop-shadow">
                      {char.japaneseName}
                    </div>
                    <h3 className="font-display text-2xl text-white tracking-wide drop-shadow group-hover:text-[#F26A21] transition-colors">
                      {char.name}
                    </h3>
                  </div>
                )}
              </div>

              <div className="p-6 flex flex-col flex-grow justify-between">
                <div>
                  <div className="flex items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400 font-semibold mb-3">
                    <span>{char.school}</span>
                    <span aria-hidden="true">·</span>
                    <span>{char.position}</span>
                  </div>
                  <p className="text-neutral-700 dark:text-neutral-300 text-sm line-clamp-2 mb-4">
                    {char.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-neutral-200 dark:border-neutral-800 flex items-center justify-between text-xs font-bold text-[#F26A21]">
                  <span>{char.role}</span>
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform duration-200" />
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>

      {/* Character Detail Modal */}
      <AnimatePresence>
        {selectedCharacter && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedCharacter(null)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="glass-surface-elevated border rounded-xl max-w-2xl w-full overflow-hidden shadow-2xl relative"
            >
              <button
                type="button"
                onClick={() => setSelectedCharacter(null)}
                aria-label="Close modal"
                className="absolute top-4 right-4 z-30 p-2 rounded-full glass-control text-neutral-900 dark:text-white hover:bg-[#F26A21] hover:text-white dark:hover:bg-[#F26A21] active:scale-95 transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="grid grid-cols-1 md:grid-cols-2">
                <div className="relative aspect-video md:aspect-auto md:min-h-[380px] md:h-full overflow-hidden bg-neutral-900 flex items-center justify-center">
                  {selectedCharacter.image ? (
                    <>
                      {/* Modal Background Layer: Blurred & dimmed cover image */}
                      <img
                        src={selectedCharacter.image}
                        alt=""
                        aria-hidden="true"
                        className="absolute inset-0 w-full h-full object-cover object-center scale-110 blur-md brightness-[0.4] saturate-125 pointer-events-none select-none"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-black/20 pointer-events-none" />
                      {/* Modal Foreground Layer: Sharp centered portrait */}
                      <img
                        src={selectedCharacter.image}
                        alt={selectedCharacter.name}
                        className="relative z-10 w-full h-full object-contain object-center p-3 drop-shadow-[0_10px_24px_rgba(0,0,0,0.65)]"
                        referrerPolicy="no-referrer"
                      />
                      {/* Bottom Gradient Scrim for Portrait Polish */}
                      <div className="absolute bottom-0 inset-x-0 h-20 bg-gradient-to-t from-black/75 to-transparent z-10 pointer-events-none" />
                    </>
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-neutral-800 to-neutral-900 flex flex-col items-center justify-center p-8 text-center">
                      <div className="w-16 h-16 rounded bg-[#F26A21]/20 border border-[#F26A21] flex items-center justify-center mb-4 text-[#F26A21] font-display text-3xl">
                        #{selectedCharacter.number}
                      </div>
                      <div className="font-display text-2xl text-white tracking-wide">
                        {selectedCharacter.name}
                      </div>
                      <div className="text-xs text-[#F26A21] mt-1 font-bold uppercase tracking-widest font-jp">
                        {selectedCharacter.japaneseName}
                      </div>
                    </div>
                  )}
                  <div className="absolute top-3 left-3 bg-[#101010]/85 backdrop-blur-md text-white font-display text-xl px-3 py-0.5 rounded shadow z-20 border border-white/15">
                    #{selectedCharacter.number}
                  </div>
                </div>

                <div className="p-8 flex flex-col justify-between">
                  <div>
                    <div className="text-[11px] uppercase tracking-widest text-[#F26A21] font-bold font-jp mb-1">
                      {selectedCharacter.japaneseName}
                    </div>
                    <h3 className="font-display text-4xl text-neutral-900 dark:text-neutral-50 mb-2">
                      {selectedCharacter.name}
                    </h3>
                    <div className="text-xs text-neutral-500 dark:text-neutral-400 font-semibold mb-4">
                      {selectedCharacter.school} <span aria-hidden="true">·</span> {selectedCharacter.position}
                    </div>

                    <p className="text-neutral-700 dark:text-neutral-300 text-sm leading-relaxed mb-6">
                      {selectedCharacter.description}
                    </p>

                    <div className="mb-6 p-4 rounded-lg glass-control">
                      <div className="text-xs font-bold uppercase tracking-wider text-[#F26A21] mb-1">
                        Signature Ability
                      </div>
                      <div className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                        {selectedCharacter.ability}
                      </div>
                    </div>

                    <blockquote className="italic text-xs text-neutral-600 dark:text-neutral-400 border-l-2 border-[#F26A21] pl-3">
                      &ldquo;{selectedCharacter.quote}&rdquo;
                    </blockquote>
                  </div>

                  <div className="mt-8 pt-4 border-t border-neutral-200/80 dark:border-neutral-800 flex justify-end">
                    <button
                      type="button"
                      onClick={() => setSelectedCharacter(null)}
                      className="px-5 py-2 bg-[#F26A21] hover:bg-[#d55512] active:scale-95 text-white text-xs font-bold uppercase tracking-wider rounded transition-all cursor-pointer"
                    >
                      Close Profile
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
