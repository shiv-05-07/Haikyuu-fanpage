'use client';

import { useState } from 'react';
import { CHARACTERS } from '@/data/haikyuuData';
import { Sparkles, Shield, Zap, X, ChevronRight, User } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function CharacterArchive() {
  const [selectedCharacter, setSelectedCharacter] = useState(null);
  const [loadedImages, setLoadedImages] = useState({});

  const handleImageLoad = (id) => {
    setLoadedImages((prev) => ({ ...prev, [id]: true }));
  };

  return (
    <section id="characters" className="py-28 px-6 bg-[#F5F2EA] dark:bg-[#101010] relative transition-colors overflow-hidden">
      <div className="absolute inset-0 bg-halftone opacity-10 pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10">
        
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-3xl mx-auto mb-20"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F26A21]/10 border border-[#F26A21]/30 text-[#F26A21] text-xs font-bold uppercase tracking-widest mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Character Archive</span>
          </div>
          <h2 className="font-display text-5xl sm:text-7xl tracking-tight text-neutral-900 dark:text-neutral-50 mb-6">
            MEET THE <span className="text-[#F26A21]">CROWS</span>
          </h2>
          <p className="text-neutral-700 dark:text-neutral-300 text-lg sm:text-xl font-medium">
            Explore the legendary roster of Karasuno High and beyond. Click any card to inspect detailed stats and signature abilities.
          </p>
        </motion.div>

        {/* Character Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {CHARACTERS.map((char, idx) => (
            <motion.div
              key={char.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.06 }}
              whileHover={{ y: -8, scale: 1.01 }}
              onClick={() => setSelectedCharacter(char)}
              className="group cursor-pointer rounded-2xl bg-white dark:bg-neutral-900 border-2 border-neutral-900 dark:border-neutral-800 shadow-[6px_6px_0px_0px_#101010] dark:shadow-[6px_6px_0px_0px_#F26A21] overflow-hidden flex flex-col justify-between"
            >
              <div className="relative h-64 overflow-hidden bg-neutral-900 flex items-center justify-center">
                {char.image ? (
                  <>
                    {!loadedImages[char.id] && (
                      <div className="absolute inset-0 bg-neutral-300 dark:bg-neutral-800 animate-pulse flex items-center justify-center">
                        <span className="text-xs uppercase tracking-widest text-neutral-500 font-bold">Loading...</span>
                      </div>
                    )}
                    <img
                      src={char.image}
                      alt={char.name}
                      onLoad={() => handleImageLoad(char.id)}
                      className={`w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ${loadedImages[char.id] ? 'opacity-100' : 'opacity-0'}`}
                      referrerPolicy="no-referrer"
                    />
                  </>
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-neutral-800 to-neutral-900 flex flex-col items-center justify-center p-6 text-center group-hover:scale-105 transition-transform duration-500">
                    <div className="w-16 h-16 rounded-full bg-[#F26A21]/20 border-2 border-[#F26A21] flex items-center justify-center mb-3 text-[#F26A21] font-display text-2xl shadow-lg">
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
                <div className="absolute top-4 right-4 bg-[#F26A21] text-white font-display text-xl px-3 py-1 rounded-lg shadow-lg">
                  #{char.number}
                </div>
                {char.image && (
                  <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 to-transparent p-4">
                    <div className="text-xs uppercase tracking-widest text-[#F26A21] font-bold font-jp">
                      {char.japaneseName}
                    </div>
                    <h3 className="font-display text-2xl text-white tracking-wide">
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
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </motion.div>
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
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white dark:bg-neutral-900 border-2 border-neutral-900 dark:border-neutral-700 rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl relative"
            >
              <button
                onClick={() => setSelectedCharacter(null)}
                aria-label="Close modal"
                className="absolute top-4 right-4 z-10 p-2 rounded-full bg-neutral-900/80 text-white hover:bg-[#F26A21] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="grid grid-cols-1 md:grid-cols-2">
                <div className="relative h-72 md:h-full bg-neutral-900 flex items-center justify-center">
                  {selectedCharacter.image ? (
                    <img
                      src={selectedCharacter.image}
                      alt={selectedCharacter.name}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-neutral-800 to-neutral-900 flex flex-col items-center justify-center p-8 text-center">
                      <div className="w-20 h-20 rounded-full bg-[#F26A21]/20 border-2 border-[#F26A21] flex items-center justify-center mb-4 text-[#F26A21] font-display text-3xl shadow-lg">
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
                  <div className="absolute top-4 left-4 bg-[#F26A21] text-white font-display text-2xl px-4 py-1.5 rounded-xl shadow-lg">
                    #{selectedCharacter.number}
                  </div>
                </div>

                <div className="p-8 flex flex-col justify-between">
                  <div>
                    <div className="text-xs uppercase tracking-widest text-[#F26A21] font-bold font-jp mb-1">
                      {selectedCharacter.japaneseName}
                    </div>
                    <h3 className="font-display text-4xl text-neutral-900 dark:text-neutral-50 mb-2">
                      {selectedCharacter.name}
                    </h3>
                    <div className="text-xs text-neutral-500 dark:text-neutral-400 font-semibold mb-4">
                      {selectedCharacter.school} · {selectedCharacter.position}
                    </div>

                    <p className="text-neutral-700 dark:text-neutral-300 text-sm leading-relaxed mb-6">
                      {selectedCharacter.description}
                    </p>

                    <div className="mb-6 p-4 rounded-xl bg-neutral-100 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700">
                      <div className="text-xs font-bold uppercase tracking-wider text-[#F26A21] mb-1">Signature Ability</div>
                      <div className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">{selectedCharacter.ability}</div>
                    </div>

                    <blockquote className="italic text-xs text-neutral-600 dark:text-neutral-400 border-l-2 border-[#F26A21] pl-3">
                      &ldquo;{selectedCharacter.quote}&rdquo;
                    </blockquote>
                  </div>

                  <div className="mt-8 pt-4 border-t border-neutral-200 dark:border-neutral-800 flex justify-end">
                    <button
                      onClick={() => setSelectedCharacter(null)}
                      className="px-6 py-2.5 bg-[#F26A21] hover:bg-[#d55512] text-white text-xs font-bold uppercase tracking-wider rounded-lg transition-colors"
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
