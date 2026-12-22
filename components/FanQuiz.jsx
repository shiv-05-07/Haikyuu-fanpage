'use client';

import { useState } from 'react';
import { QUIZ_QUESTIONS } from '@/data/haikyuuData';
import { Trophy, CheckCircle2, XCircle, RotateCcw, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ScrollReveal,
  HeadingReveal,
  LeadTextReveal,
  MOTION_TOKENS,
  usePrefersReducedMotion,
} from './MotionSystem';

export default function FanQuiz() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [score, setScore] = useState(0);
  const [showExplanation, setShowExplanation] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const prefersReducedMotion = usePrefersReducedMotion();

  const question = QUIZ_QUESTIONS[currentIndex];
  const progress = (currentIndex + 1) / QUIZ_QUESTIONS.length;

  const handleSelect = (idx) => {
    if (selectedOption !== null) return;
    setSelectedOption(idx);
    setShowExplanation(true);
    if (idx === question.correct) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNext = () => {
    setSelectedOption(null);
    setShowExplanation(false);
    if (currentIndex + 1 < QUIZ_QUESTIONS.length) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      setIsFinished(true);
    }
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setSelectedOption(null);
    setScore(0);
    setShowExplanation(false);
    setIsFinished(false);
  };

  return (
    <section
      id="quiz"
      className="py-20 sm:py-28 px-4 sm:px-6 lg:px-8 paper-canvas relative theme-border-b"
    >
      <div className="max-w-3xl mx-auto relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-14">
          <ScrollReveal
            variant="eyebrow"
            className="flex items-center justify-center gap-2 text-xs font-medium text-[var(--text-muted)] mb-4"
          >
            <span className="font-mono text-[var(--accent-primary)]">06</span>
            <span aria-hidden="true">·</span>
            <span>Interactive Trivia</span>
          </ScrollReveal>

          <HeadingReveal
            as="h2"
            primaryText="How well do you know"
            accentText="Haikyuu!!"
            className="font-display text-[clamp(2.25rem,5vw,3.9rem)] leading-[1.02] text-[var(--text-primary)] mb-4"
          />

          <LeadTextReveal
            text="Ten questions across iconic matches, players, schools, and decisive rallies."
            className="text-[var(--text-secondary)] text-base sm:text-lg leading-[1.65]"
          />
        </div>

        {/* Quiz Card */}
        <ScrollReveal
          variant="scale-up"
          delay={0.05}
          className="rounded-2xl surface-card shadow-[var(--shadow-card)] p-6 sm:p-10 relative overflow-hidden"
        >
          <AnimatePresence mode="wait">
            {!isFinished ? (
              <motion.div
                key={`question-${currentIndex}`}
                initial={prefersReducedMotion ? false : { opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.24, ease: MOTION_TOKENS.ease.editorial }}
              >
                {/* Progress Header */}
                <div className="flex items-center justify-between mb-3 text-xs font-mono tabular-nums text-[var(--text-muted)]">
                  <span>
                    Question {String(currentIndex + 1).padStart(2, '0')} /{' '}
                    {String(QUIZ_QUESTIONS.length).padStart(2, '0')}
                  </span>
                  <span className="text-[var(--accent-primary)] font-semibold">
                    Score {score}
                  </span>
                </div>

                {/* GPU-Only Progress Track */}
                <div className="w-full bg-[var(--border-subtle)] h-1 rounded-full mb-8 overflow-hidden">
                  <motion.div
                    initial={false}
                    animate={{ scaleX: progress }}
                    transition={{ duration: 0.35, ease: MOTION_TOKENS.ease.editorial }}
                    style={{ transformOrigin: 'left' }}
                    className="bg-[var(--accent-primary)] h-full w-full"
                  />
                </div>

                {/* Question */}
                <h3 className="font-display text-xl sm:text-2xl lg:text-[1.75rem] leading-[1.28] text-[var(--text-primary)] mb-7 text-balance">
                  {question.question}
                </h3>

                {/* Options */}
                <div className="grid grid-cols-1 gap-3 mb-6">
                  {question.options.map((option, idx) => {
                    const isCorrect = idx === question.correct;
                    const isSelected = idx === selectedOption;
                    const isWrong = selectedOption !== null && isSelected && !isCorrect;

                    let stateClass =
                      'bg-[var(--bg-canvas-alt)]/60 text-[var(--text-primary)] border-[var(--border-subtle)] hover:border-[var(--accent-primary)] hover:bg-[var(--accent-soft)]';
                    if (selectedOption !== null) {
                      if (isCorrect) {
                        stateClass =
                          'bg-[var(--accent-success-soft)] border-[var(--accent-success)] text-[var(--text-primary)] font-semibold';
                      } else if (isSelected) {
                        stateClass =
                          'bg-[var(--accent-error-soft)] border-[var(--accent-error)] text-[var(--text-primary)]';
                      } else {
                        stateClass =
                          'bg-transparent text-[var(--text-muted)] border-[var(--border-subtle)] opacity-65';
                      }
                    }

                    return (
                      <motion.button
                        key={idx}
                        type="button"
                        onClick={() => handleSelect(idx)}
                        disabled={selectedOption !== null}
                        animate={
                          prefersReducedMotion
                            ? {}
                            : isWrong
                            ? { x: [0, -5, 5, -3, 3, 0] }
                            : selectedOption !== null && isCorrect
                            ? { scale: [1, 1.012, 1] }
                            : { x: 0, scale: 1 }
                        }
                        transition={{ duration: 0.28 }}
                        className={`w-full min-h-[52px] text-left px-4 sm:px-5 py-3.5 rounded-xl border transition-colors duration-150 text-[15px] sm:text-base flex items-center justify-between gap-3 cursor-pointer disabled:cursor-default focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] ${stateClass}`}
                      >
                        <span>{option}</span>
                        {selectedOption !== null && isCorrect && (
                          <span className="inline-flex items-center gap-1 text-xs font-mono text-[var(--accent-success)] shrink-0">
                            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                            <span>Correct</span>
                          </span>
                        )}
                        {isWrong && (
                          <span className="inline-flex items-center gap-1 text-xs font-mono text-[var(--accent-error)] shrink-0">
                            <XCircle className="w-4 h-4" aria-hidden="true" />
                            <span>Incorrect</span>
                          </span>
                        )}
                      </motion.button>
                    );
                  })}
                </div>

                {/* Explanation & Next */}
                <AnimatePresence>
                  {showExplanation && (
                    <motion.div
                      initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 4 }}
                      transition={{ duration: 0.22 }}
                      className="pt-5 theme-border-t flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                    >
                      <p className="text-sm text-[var(--text-secondary)] leading-relaxed max-w-[52ch]">
                        {question.explanation}
                      </p>
                      <button
                        type="button"
                        onClick={handleNext}
                        className="group inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[var(--accent-on-primary)] text-xs font-semibold active:scale-[0.97] transition-all whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                      >
                        <span>
                          {currentIndex + 1 < QUIZ_QUESTIONS.length
                            ? 'Next Question'
                            : 'View Results'}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ) : (
              <motion.div
                key="quiz-results"
                initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.3, ease: MOTION_TOKENS.ease.editorial }}
                className="text-center py-6 sm:py-8"
              >
                <div className="w-14 h-14 rounded-full bg-[var(--accent-soft)] flex items-center justify-center mx-auto mb-5">
                  <Trophy className="w-7 h-7 text-[var(--accent-primary)]" aria-hidden="true" />
                </div>

                <h3 className="font-display text-3xl sm:text-4xl text-[var(--text-primary)] mb-2">
                  Challenge Complete
                </h3>

                <p className="text-[var(--text-secondary)] text-base sm:text-lg mb-6">
                  You scored{' '}
                  <span className="font-mono font-semibold text-2xl text-[var(--accent-primary)] tabular-nums">
                    {score}
                  </span>{' '}
                  out of {QUIZ_QUESTIONS.length}
                </p>

                <p className="text-sm sm:text-[15px] text-[var(--text-secondary)] leading-relaxed max-w-md mx-auto mb-8">
                  {score === 10
                    ? 'A flawless set! You know Karasuno and its rivals inside and out.'
                    : score >= 7
                    ? 'Sharp court vision — you truly know the spirit of the crows.'
                    : 'Great warm-up! Revisit the archive and rivalries, then take another shot at the summit.'}
                </p>

                <button
                  type="button"
                  onClick={handleRestart}
                  className="inline-flex items-center gap-2 min-h-[44px] px-6 py-2.5 rounded-full bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[var(--accent-on-primary)] text-sm font-semibold active:scale-[0.97] transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>Restart Quiz</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </ScrollReveal>
      </div>
    </section>
  );
}
