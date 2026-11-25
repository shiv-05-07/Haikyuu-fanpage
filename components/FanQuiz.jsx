'use client';

import { useState } from 'react';
import { QUIZ_QUESTIONS } from '@/data/haikyuuData';
import { Trophy, CheckCircle, XCircle, RotateCcw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ScrollReveal,
  HeadingReveal,
  LeadTextReveal,
} from './MotionSystem';

export default function FanQuiz() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [score, setScore] = useState(0);
  const [showExplanation, setShowExplanation] = useState(false);
  const [isFinished, setIsFinished] = useState(false);

  const question = QUIZ_QUESTIONS[currentIndex];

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
      className="py-28 px-6 bg-[#F5F2EA] dark:bg-[#101010] relative transition-colors"
    >
      <div className="absolute inset-0 bg-halftone opacity-10 pointer-events-none" />

      <div className="max-w-4xl mx-auto relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <ScrollReveal
            variant="eyebrow"
            className="flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#F26A21] mb-4"
          >
            <span>Knowledge</span>
            <span aria-hidden="true">·</span>
            <span>Interactive Trivia</span>
          </ScrollReveal>

          <HeadingReveal
            as="h2"
            primaryText="HOW WELL DO YOU KNOW"
            accentText="HAIKYUU!!"
            className="font-display text-5xl sm:text-7xl tracking-tight text-neutral-900 dark:text-neutral-50 mb-4"
          />

          <LeadTextReveal
            text="Test your knowledge across 10 challenging questions covering characters, matches, schools, and iconic moments."
            className="text-neutral-700 dark:text-neutral-300 text-base sm:text-lg font-normal"
          />
        </div>

        {/* Quiz Container — Animates via opacity/transform without unmounting or resetting quiz state */}
        <ScrollReveal
          variant="scale-up"
          delay={0.08}
          className="rounded-lg bg-white dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-800 shadow-xl p-8 sm:p-12 relative overflow-hidden"
        >
          <AnimatePresence mode="wait">
            {!isFinished ? (
              <motion.div
                key={`question-${currentIndex}`}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              >
                {/* Progress Bar */}
                <div className="flex items-center justify-between mb-6 text-xs font-bold uppercase tracking-wider text-neutral-500">
                  <span>
                    Question {currentIndex + 1} of {QUIZ_QUESTIONS.length}
                  </span>
                  <span className="text-[#F26A21] tabular-nums">
                    Score: {score}
                  </span>
                </div>
                <div className="w-full bg-neutral-200 dark:bg-neutral-800 h-1.5 rounded-full mb-8 overflow-hidden">
                  <motion.div
                    initial={false}
                    animate={{
                      width: `${((currentIndex + 1) / QUIZ_QUESTIONS.length) * 100}%`,
                    }}
                    transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                    className="bg-[#F26A21] h-full"
                  />
                </div>

                {/* Question Text */}
                <h3 className="font-display text-3xl sm:text-4xl text-neutral-900 dark:text-neutral-50 mb-8 leading-snug">
                  {question.question}
                </h3>

                {/* Options */}
                <div className="grid grid-cols-1 gap-4 mb-8">
                  {question.options.map((option, idx) => {
                    const isCorrect = idx === question.correct;
                    const isSelected = idx === selectedOption;
                    const isWrongSelection =
                      selectedOption !== null && isSelected && !isCorrect;

                    let btnStyle =
                      'bg-neutral-50 dark:bg-neutral-800/60 text-neutral-800 dark:text-neutral-200 border-neutral-300 dark:border-neutral-700 hover:border-[#F26A21] hover:bg-[#F26A21]/5';
                    if (selectedOption !== null) {
                      if (isCorrect) {
                        btnStyle =
                          'bg-emerald-500/15 border-emerald-500 text-emerald-900 dark:text-emerald-200 font-bold';
                      } else if (isSelected) {
                        btnStyle =
                          'bg-red-500/15 border-red-500 text-red-900 dark:text-red-200';
                      } else {
                        btnStyle =
                          'bg-neutral-50/60 dark:bg-neutral-800/30 text-neutral-400 dark:text-neutral-500 border-neutral-200 dark:border-neutral-800';
                      }
                    }

                    return (
                      <motion.button
                        key={idx}
                        type="button"
                        onClick={() => handleSelect(idx)}
                        disabled={selectedOption !== null}
                        animate={
                          isWrongSelection
                            ? { x: [0, -6, 6, -4, 4, 0] }
                            : selectedOption !== null && isCorrect
                            ? { scale: [1, 1.015, 1] }
                            : { x: 0, scale: 1 }
                        }
                        transition={{ duration: 0.32 }}
                        className={`w-full text-left p-4 sm:p-5 rounded border transition-all duration-200 text-base sm:text-lg flex items-center justify-between cursor-pointer disabled:cursor-default focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F26A21] ${btnStyle}`}
                      >
                        <span>{option}</span>
                        {selectedOption !== null && isCorrect && (
                          <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
                        )}
                        {isWrongSelection && (
                          <XCircle className="w-5 h-5 text-red-600 shrink-0" />
                        )}
                      </motion.button>
                    );
                  })}
                </div>

                {/* Explanation & Next */}
                <AnimatePresence>
                  {showExplanation && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 6 }}
                      transition={{ duration: 0.25 }}
                      className="p-6 rounded-lg glass-control border-[#F26A21]/40 mb-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                    >
                      <p className="text-sm text-neutral-800 dark:text-neutral-200 font-medium">
                        {question.explanation}
                      </p>
                      <button
                        type="button"
                        onClick={handleNext}
                        className="px-6 py-2.5 bg-[#F26A21] hover:bg-[#d55512] active:scale-95 text-white text-xs font-bold uppercase tracking-wider rounded transition-all whitespace-nowrap shadow-sm cursor-pointer"
                      >
                        {currentIndex + 1 < QUIZ_QUESTIONS.length
                          ? 'Next Question'
                          : 'View Results'}
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ) : (
              /* Results Screen */
              <motion.div
                key="quiz-results"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="text-center py-8"
              >
                <div className="w-16 h-16 bg-[#F26A21]/20 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Trophy className="w-8 h-8 text-[#F26A21]" />
                </div>
                <h3 className="font-display text-4xl sm:text-5xl text-neutral-900 dark:text-neutral-50 mb-2">
                  CHALLENGE COMPLETED
                </h3>
                <p className="text-neutral-600 dark:text-neutral-400 text-lg mb-6 font-normal">
                  You scored{' '}
                  <span className="font-display text-3xl text-[#F26A21] tabular-nums">
                    {score}
                  </span>{' '}
                  out of {QUIZ_QUESTIONS.length}
                </p>

                <div className="p-6 rounded-lg glass-control max-w-lg mx-auto mb-8">
                  <p className="text-sm sm:text-base font-semibold text-neutral-800 dark:text-neutral-200">
                    {score === 10
                      ? 'Absolute Grand Champion! You know Haikyuu!! inside and out. The court is yours!'
                      : score >= 7
                      ? 'Amazing dedication! You truly bleed Karasuno orange.'
                      : 'A great start! Re-read the manga or watch the anime matches to sharpen your skills and soar higher!'}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleRestart}
                  className="px-8 py-3 bg-[#F26A21] hover:bg-[#d55512] active:scale-95 text-white text-xs font-bold uppercase tracking-wider rounded shadow transition-all inline-flex items-center gap-2 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Restart Challenge</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </ScrollReveal>
      </div>
    </section>
  );
}
