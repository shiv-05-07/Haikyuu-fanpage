'use client';

import { useState } from 'react';
import { QUIZ_QUESTIONS } from '@/data/haikyuuData';
import { Trophy, CheckCircle, XCircle, RotateCcw, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

export default function FanQuiz() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [score, setScore] = useState(0);
  const [showExplanation, setShowExplanation] = useState(false);
  const [isFinished, setIsFinished] = useState(false);

  const question = QUIZ_QUESTIONS[currentIndex];

  const handleSelect = (idx) => {
    if (selectedOption !== null) return; // already answered
    setSelectedOption(idx);
    setShowExplanation(true);
    if (idx === question.correct) {
      setScore(score + 1);
    }
  };

  const handleNext = () => {
    setSelectedOption(null);
    setShowExplanation(false);
    if (currentIndex + 1 < QUIZ_QUESTIONS.length) {
      setCurrentIndex(currentIndex + 1);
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
    <section id="quiz" className="py-28 px-6 bg-[#F5F2EA] dark:bg-[#101010] relative transition-colors">
      <div className="absolute inset-0 bg-halftone opacity-10 pointer-events-none" />

      <div className="max-w-4xl mx-auto relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F26A21]/10 border border-[#F26A21]/30 text-[#F26A21] text-xs font-bold uppercase tracking-widest mb-4">
            <Trophy className="w-3.5 h-3.5" />
            <span>Fan Quiz Challenge</span>
          </div>
          <h2 className="font-display text-5xl sm:text-7xl tracking-tight text-neutral-900 dark:text-neutral-50 mb-4">
            HOW WELL DO YOU KNOW <span className="text-[#F26A21]">HAIKYUU!!</span>
          </h2>
          <p className="text-neutral-700 dark:text-neutral-300 text-base sm:text-lg">
            Test your knowledge across 10 challenging questions covering characters, matches, schools, and iconic moments.
          </p>
        </div>

        {/* Quiz Container */}
        <div className="rounded-3xl bg-white dark:bg-neutral-900 border-2 border-neutral-900 dark:border-neutral-800 shadow-[8px_8px_0px_0px_#101010] dark:shadow-[8px_8px_0px_0px_#F26A21] p-8 sm:p-12 relative overflow-hidden">
          
          {!isFinished ? (
            <div>
              {/* Progress Bar */}
              <div className="flex items-center justify-between mb-6 text-xs font-bold uppercase tracking-wider text-neutral-500">
                <span>Question {currentIndex + 1} of {QUIZ_QUESTIONS.length}</span>
                <span className="text-[#F26A21]">Score: {score}</span>
              </div>
              <div className="w-full bg-neutral-200 dark:bg-neutral-800 h-2 rounded-full mb-8 overflow-hidden">
                <div
                  className="bg-[#F26A21] h-full transition-all duration-300"
                  style={{ width: `${((currentIndex + 1) / QUIZ_QUESTIONS.length) * 100}%` }}
                />
              </div>

              {/* Question Text */}
              <h3 className="font-display text-3xl sm:text-4xl text-neutral-900 dark:text-neutral-50 mb-8 leading-snug">
                {question.question}
              </h3>

              {/* Options */}
              <div className="grid grid-cols-1 gap-4 mb-8">
                {question.options.map((option, idx) => {
                  let btnStyle = "bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 border-neutral-300 dark:border-neutral-700 hover:border-[#F26A21]";
                  if (selectedOption !== null) {
                    if (idx === question.correct) {
                      btnStyle = "bg-emerald-500/20 border-emerald-500 text-emerald-900 dark:text-emerald-200 font-bold";
                    } else if (idx === selectedOption) {
                      btnStyle = "bg-red-500/20 border-red-500 text-red-900 dark:text-red-200";
                    }
                  }

                  return (
                    <button
                      key={idx}
                      onClick={() => handleSelect(idx)}
                      disabled={selectedOption !== null}
                      className={`w-full text-left p-5 rounded-2xl border-2 transition-all text-base sm:text-lg flex items-center justify-between ${btnStyle}`}
                    >
                      <span>{option}</span>
                      {selectedOption !== null && idx === question.correct && (
                        <CheckCircle className="w-5 h-5 text-emerald-600" />
                      )}
                      {selectedOption !== null && idx === selectedOption && idx !== question.correct && (
                        <XCircle className="w-5 h-5 text-red-600" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Explanation & Next */}
              {showExplanation && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-6 rounded-2xl bg-[#F26A21]/10 border border-[#F26A21]/30 mb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                >
                  <p className="text-sm text-neutral-800 dark:text-neutral-200 font-medium">
                    {question.explanation}
                  </p>
                  <button
                    onClick={handleNext}
                    className="px-6 py-3 bg-[#F26A21] hover:bg-[#d55512] text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-colors whitespace-nowrap shadow-md shadow-[#F26A21]/20"
                  >
                    {currentIndex + 1 < QUIZ_QUESTIONS.length ? 'Next Question' : 'View Results'}
                  </button>
                </motion.div>
              )}
            </div>
          ) : (
            /* Results Screen */
            <div className="text-center py-8">
              <div className="w-20 h-20 bg-[#F26A21]/20 rounded-full flex items-center justify-center mx-auto mb-6">
                <Trophy className="w-10 h-10 text-[#F26A21]" />
              </div>
              <h3 className="font-display text-5xl text-neutral-900 dark:text-neutral-50 mb-2">
                CHALLENGE COMPLETED!
              </h3>
              <p className="text-neutral-600 dark:text-neutral-400 text-lg mb-6">
                You scored <span className="font-display text-3xl text-[#F26A21]">{score}</span> out of {QUIZ_QUESTIONS.length}
              </p>

              <div className="p-6 rounded-2xl bg-neutral-100 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 max-w-lg mx-auto mb-8">
                <p className="text-base font-semibold text-neutral-800 dark:text-neutral-200">
                  {score === 10
                    ? 'Absolute Grand Champion! You know Haikyuu!! inside and out. The court is yours!'
                    : score >= 7
                    ? 'Amazing dedication! You truly bleed Karasuno orange.'
                    : 'A great start! Re-read the manga or watch the anime matches to sharpen your skills and soar higher!'}
                </p>
              </div>

              <button
                onClick={handleRestart}
                className="px-8 py-4 bg-[#F26A21] hover:bg-[#d55512] text-white text-sm font-bold uppercase tracking-wider rounded-xl shadow-xl shadow-[#F26A21]/30 transition-all inline-flex items-center gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Restart Challenge</span>
              </button>
            </div>
          )}

        </div>

      </div>
    </section>
  );
}
