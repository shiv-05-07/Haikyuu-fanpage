'use client';

import { useState, useEffect, useRef } from 'react';
import { CHARACTERS } from '@/data/haikyuuData';
import { X, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ScrollReveal,
  HeadingReveal,
  LeadTextReveal,
  usePrefersReducedMotion,
} from './MotionSystem';

export default function CharacterArchive() {
  const [selectedCharacter, setSelectedCharacter] = useState(null);
  const closeButtonRef = useRef(null);
  const previousFocusRef = useRef(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  const openCharacterModal = (char) => {
    previousFocusRef.current = document.activeElement;
    setSelectedCharacter(char);
  };

  const closeCharacterModal = () => {
    setSelectedCharacter(null);
  };

  // Lock background page scroll and restore original body scrolling behavior on close
  useEffect(() => {
    if (!selectedCharacter) return;

    const previousBodyOverflow = document.body.style.overflow;
    const previousHtmlOverflow = document.documentElement.style.overflow;
    const previousBodyPaddingRight = document.body.style.paddingRight;
    const scrollbarWidth =
      window.innerWidth - document.documentElement.clientWidth;

    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    // Move focus to the accessible close button when modal opens
    const focusTimer = requestAnimationFrame(() => {
      if (closeButtonRef.current) {
        closeButtonRef.current.focus({ preventScroll: true });
      }
    });

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setSelectedCharacter(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      cancelAnimationFrame(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousHtmlOverflow;
      document.body.style.paddingRight = previousBodyPaddingRight;

      if (
        previousFocusRef.current &&
        typeof previousFocusRef.current.focus === 'function'
      ) {
        previousFocusRef.current.focus({ preventScroll: true });
      }
    };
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
              onClick={() => openCharacterModal(char)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  openCharacterModal(char);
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
            transition={{ duration: prefersReducedMotion ? 0.01 : 0.2 }}
            onClick={closeCharacterModal}
            style={{
              paddingTop: 'max(0.75rem, env(safe-area-inset-top))',
              paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))',
              paddingLeft: 'max(0.75rem, env(safe-area-inset-left))',
              paddingRight: 'max(0.75rem, env(safe-area-inset-right))',
            }}
            className="fixed inset-0 z-50 flex items-center justify-center sm:p-4 bg-black/75 backdrop-blur-md"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="character-modal-title"
              initial={
                prefersReducedMotion
                  ? { opacity: 1 }
                  : { opacity: 0, scale: 0.95, y: 15 }
              }
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.95, y: 15 }
              }
              transition={{
                duration: prefersReducedMotion ? 0.01 : 0.25,
                ease: [0.16, 1, 0.3, 1],
              }}
              onClick={(e) => e.stopPropagation()}
              className="modal-viewport-panel glass-surface-elevated border rounded-xl w-full max-w-[430px] md:max-w-2xl md:max-h-[90vh] flex flex-col md:block overflow-hidden shadow-2xl relative"
            >
              {/* Always-Accessible Close Button (pinned to modal frame above scrollable region) */}
              <button
                ref={closeButtonRef}
                type="button"
                onClick={closeCharacterModal}
                aria-label="Close modal"
                className="absolute top-3 right-3 md:top-4 md:right-4 z-30 min-w-[40px] min-h-[40px] flex items-center justify-center p-2 rounded-full glass-control text-neutral-900 dark:text-white hover:bg-[#F26A21] hover:text-white dark:hover:bg-[#F26A21] active:scale-95 transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F26A21]"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Scrollable Body on Mobile; Preserved 2-Column Layout on Desktop */}
              <div className="modal-scroll-region overflow-y-auto md:overflow-visible flex-1 min-h-0">
                <div className="grid grid-cols-1 md:grid-cols-2">
                  {/* Character Image Stage */}
                  <div className="relative h-[clamp(185px,30dvh,245px)] sm:h-[260px] md:h-full md:min-h-[380px] overflow-hidden bg-neutral-900 flex items-center justify-center shrink-0">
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
                        {/* Modal Foreground Layer: Sharp centered portrait, completely uncropped */}
                        <img
                          src={selectedCharacter.image}
                          alt={selectedCharacter.name}
                          className="relative z-10 w-full h-full object-contain object-center p-3 drop-shadow-[0_10px_24px_rgba(0,0,0,0.65)]"
                          referrerPolicy="no-referrer"
                        />
                        {/* Bottom Gradient Scrim for Portrait Polish */}
                        <div className="absolute bottom-0 inset-x-0 h-16 md:h-20 bg-gradient-to-t from-black/75 to-transparent z-10 pointer-events-none" />
                      </>
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-neutral-800 to-neutral-900 flex flex-col items-center justify-center p-6 md:p-8 text-center">
                        <div className="w-14 h-14 md:w-16 md:h-16 rounded bg-[#F26A21]/20 border border-[#F26A21] flex items-center justify-center mb-3 md:mb-4 text-[#F26A21] font-display text-2xl md:text-3xl">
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
                    <div className="absolute top-3 left-3 bg-[#101010]/85 backdrop-blur-md text-white font-display text-lg md:text-xl px-2.5 md:px-3 py-0.5 rounded shadow z-20 border border-white/15">
                      #{selectedCharacter.number}
                    </div>
                  </div>

                  {/* Profile Information Hierarchy */}
                  <div className="p-5 sm:p-6 md:p-8 flex flex-col justify-between">
                    <div>
                      <div className="text-[11px] uppercase tracking-widest text-[#F26A21] font-bold font-jp mb-0.5 md:mb-1">
                        {selectedCharacter.japaneseName}
                      </div>
                      <h3
                        id="character-modal-title"
                        className="font-display text-3xl sm:text-4xl text-neutral-900 dark:text-neutral-50 mb-1.5 md:mb-2 leading-none"
                      >
                        {selectedCharacter.name}
                      </h3>
                      <div className="text-xs text-neutral-500 dark:text-neutral-400 font-semibold mb-3.5 md:mb-4">
                        {selectedCharacter.school}{' '}
                        <span aria-hidden="true">·</span>{' '}
                        {selectedCharacter.position}
                      </div>

                      <p className="text-neutral-700 dark:text-neutral-300 text-sm leading-relaxed mb-4 md:mb-6">
                        {selectedCharacter.description}
                      </p>

                      <div className="mb-4 md:mb-6 p-3.5 md:p-4 rounded-lg glass-control">
                        <div className="text-[11px] md:text-xs font-bold uppercase tracking-wider text-[#F26A21] mb-1">
                          Signature Ability
                        </div>
                        <div className="text-sm font-semibold text-neutral-900 dark:text-neutral-100 leading-snug">
                          {selectedCharacter.ability}
                        </div>
                      </div>

                      <blockquote className="italic text-xs text-neutral-600 dark:text-neutral-400 border-l-2 border-[#F26A21] pl-3">
                        &ldquo;{selectedCharacter.quote}&rdquo;
                      </blockquote>
                    </div>

                    <div className="mt-5 md:mt-8 pt-3.5 md:pt-4 border-t border-neutral-200/80 dark:border-neutral-800 flex justify-end">
                      <button
                        type="button"
                        onClick={closeCharacterModal}
                        className="w-full sm:w-auto px-5 py-2.5 md:py-2 bg-[#F26A21] hover:bg-[#d55512] active:scale-95 text-white text-xs font-bold uppercase tracking-wider rounded transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F26A21]"
                      >
                        Close Profile
                      </button>
                    </div>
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
