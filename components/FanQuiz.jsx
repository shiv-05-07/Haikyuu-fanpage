'use client';

import { useState, useRef, useMemo } from 'react';
import { motion } from 'motion/react';
import {
  CheckCircle2,
  XCircle,
  RotateCcw,
  ArrowRight,
  ChevronLeft,
  ClipboardList,
  Ticket,
  Award,
} from 'lucide-react';
import { QUIZ_QUESTIONS } from '@/data/haikyuuData';
import BlobButton from './BlobButton';
import FlightPass from './FlightPass';
import {
  ScrollReveal,
  HeadingReveal,
  LeadTextReveal,
  MOTION_TOKENS,
  usePrefersReducedMotion,
} from './MotionSystem';

const OPTION_LABELS = ['A', 'B', 'C', 'D'];

export function getFanChallengeRank(score) {
  if (score === 10) {
    return {
      title: 'Little Giant',
      jp: '小さな巨人',
      tier: '10 / 10 Mastery',
      message:
        'A clean sweep across every question—unmistakable command of Karasuno’s court and story.',
    };
  }
  if (score === 9) {
    return {
      title: 'Guardian of the Court',
      jp: 'コートの守護神',
      tier: '9 / 10 Instinct',
      message:
        'Calm, relentless court awareness—nearly nothing touched the hardwood on your watch.',
    };
  }
  if (score >= 7) {
    return {
      title: 'Court Strategist',
      jp: 'コートの司令塔',
      tier: '7–8 / 10 Sharp Read',
      message:
        'Strong grasp of positions, matchups, and pivotal turning points across every set.',
    };
  }
  if (score >= 4) {
    return {
      title: 'Rising Crow',
      jp: '飛躍のカラス',
      tier: '4–6 / 10 Growing Tempo',
      message:
        'Your instincts are sharpening fast—connect one more rally and keep climbing toward nationals.',
    };
  }
  return {
    title: 'Rookie on the Court',
    jp: '初陣の選手',
    tier: '0–3 / 10 First Serve',
    message:
      'Every ace starts with their first step onto the hardwood. Revisit the story chapters and step back up to serve.',
  };
}

export default function FanQuiz() {
  const prefersReducedMotion = usePrefersReducedMotion();

  // 'intro' | 'active' | 'results' | 'review'
  const [phase, setPhase] = useState('intro');
  const [currentIndex, setCurrentIndex] = useState(0);
  // Array of { selectedIndex, isCorrect } keyed by question index — prevents duplicate scoring
  const [answers, setAnswers] = useState([]);
  const [showFlightPass, setShowFlightPass] = useState(false);

  const stageRef = useRef(null);
  const passSectionRef = useRef(null);

  const totalQuestions = QUIZ_QUESTIONS.length;
  const question = QUIZ_QUESTIONS[currentIndex];
  const currentAnswer = answers[currentIndex] || null;
  const selectedOption = currentAnswer ? currentAnswer.selectedIndex : null;
  const isAnswered = currentAnswer !== null;

  const score = useMemo(
    () => answers.reduce((acc, entry) => (entry && entry.isCorrect ? acc + 1 : acc), 0),
    [answers]
  );

  const percentage = Math.round((score / totalQuestions) * 100);
  const rank = useMemo(() => getFanChallengeRank(score), [score]);
  const progress = (currentIndex + 1) / totalQuestions;

  const handleStartChallenge = () => {
    setAnswers([]);
    setCurrentIndex(0);
    setShowFlightPass(false);
    setPhase('active');
  };

  const handleSelectOption = (idx) => {
    // Guard against duplicate selections on the same question
    if (answers[currentIndex]) return;

    const isCorrect = idx === question.correct;
    setAnswers((prev) => {
      if (prev[currentIndex]) return prev;
      const next = [...prev];
      next[currentIndex] = { selectedIndex: idx, isCorrect };
      return next;
    });
  };

  const handleNext = () => {
    if (!isAnswered) return;
    if (currentIndex + 1 < totalQuestions) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      setPhase('results');
    }
  };

  const handleRetake = () => {
    setAnswers([]);
    setCurrentIndex(0);
    setShowFlightPass(false);
    setPhase('active');
  };

  const handleToggleFlightPass = () => {
    setShowFlightPass((prev) => {
      const next = !prev;
      if (next && typeof window !== 'undefined') {
        window.requestAnimationFrame(() => {
          passSectionRef.current?.scrollIntoView({
            behavior: prefersReducedMotion ? 'auto' : 'smooth',
            block: 'nearest',
          });
        });
      }
      return next;
    });
  };

  return (
    <section
      id="quiz"
      className="py-20 sm:py-28 px-4 sm:px-6 lg:px-8 paper-canvas relative theme-border-b overflow-x-clip"
    >
      <div className="max-w-3xl mx-auto relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14">
          <div
            aria-hidden="true"
            className="flex items-center justify-center gap-3 mb-4"
          >
            <span className="w-8 h-px bg-[var(--border-strong)]" />
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-primary)]" />
            <span className="font-jp text-[11px] text-[var(--text-muted)] tracking-[0.12em]">
              知識挑戦
            </span>
            <span className="w-8 h-px bg-[var(--border-strong)]" />
          </div>

          <ScrollReveal
            variant="eyebrow"
            className="flex items-center justify-center gap-2 text-xs font-medium text-[var(--text-muted)] mb-4"
          >
            <span className="font-mono text-[var(--accent-primary)]">06</span>
            <span aria-hidden="true">·</span>
            <span>Interactive Challenge</span>
            <span aria-hidden="true">·</span>
            <span>10 Rallies</span>
          </ScrollReveal>

          <HeadingReveal
            as="h2"
            primaryText="The Volleyball IQ"
            accentText="Challenge"
            className="font-display text-[clamp(2.25rem,5vw,3.9rem)] leading-[1.02] text-[var(--text-primary)] mb-4"
          />

          <LeadTextReveal
            text="Step onto the court for ten questions spanning positions, rivalries, banners, and decisive rallies—then claim your customized Flight Pass."
            className="text-[var(--text-secondary)] text-base sm:text-lg leading-[1.65]"
          />
        </div>

        {/* Main Interactive Exhibition Stage */}
        <ScrollReveal
          variant="scale-up"
          delay={0.05}
          className="rounded-2xl surface-card shadow-[var(--shadow-card)] p-6 sm:p-10 relative"
        >
          <div ref={stageRef}>
            {/* PHASE 1: INTRO */}
            {phase === 'intro' && (
              <motion.div
                key="quiz-intro"
                initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, ease: MOTION_TOKENS.ease.editorial }}
                className="text-center py-4 sm:py-6"
              >
                <div className="inline-flex flex-wrap items-center justify-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs font-mono text-[var(--text-secondary)] mb-6">
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-primary)]" aria-hidden="true" />
                  <span>{totalQuestions} Questions</span>
                  <span aria-hidden="true" className="text-[var(--border-strong)]">·</span>
                  <span>Factual Canon Check</span>
                  <span aria-hidden="true" className="text-[var(--border-strong)]">·</span>
                  <span>PNG Flight Pass</span>
                </div>

                <h3 className="font-display text-2xl sm:text-3xl lg:text-[2.2rem] leading-[1.12] text-[var(--text-primary)] mb-4 text-balance">
                  Ready to step across the{' '}
                  <span className="font-serif-accent font-normal text-[var(--accent-primary)]">
                    service line?
                  </span>
                </h3>

                <p className="text-[var(--text-secondary)] text-sm sm:text-base max-w-[52ch] mx-auto leading-[1.7] mb-8">
                  Answer one question at a time with immediate explanations after each pick. Every score unlocks a collectible, downloadable Haikyuu!! Flight Pass.
                </p>

                <BlobButton
                  type="button"
                  variant="primary"
                  onClick={handleStartChallenge}
                  className="min-h-[46px] px-7 py-3 text-sm sm:text-base font-medium inline-flex items-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                >
                  <span>Start Challenge</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </BlobButton>
              </motion.div>
            )}

            {/* PHASE 2: ACTIVE QUESTION */}
            {phase === 'active' && (
              <div className="min-h-[26rem] sm:min-h-[24rem] flex flex-col justify-between">
                {/* Progress Header (stable across questions) */}
                <div>
                  <div className="flex items-center justify-between mb-3 text-xs font-mono tabular-nums text-[var(--text-muted)]">
                    <span>
                      Question {String(currentIndex + 1).padStart(2, '0')} /{' '}
                      {String(totalQuestions).padStart(2, '0')}
                    </span>
                    <span className="text-[var(--accent-primary)] font-semibold">
                      Score {String(score).padStart(2, '0')}
                    </span>
                  </div>

                  {/* GPU-Only Progress Track */}
                  <div
                    role="progressbar"
                    aria-label="Quiz progress"
                    aria-valuenow={currentIndex + 1}
                    aria-valuemin={1}
                    aria-valuemax={totalQuestions}
                    className="w-full bg-[var(--border-subtle)] h-1.5 rounded-full mb-7 overflow-hidden"
                  >
                    <motion.div
                      initial={false}
                      animate={{ scaleX: progress }}
                      transition={{
                        duration: prefersReducedMotion ? 0 : 0.32,
                        ease: MOTION_TOKENS.ease.editorial,
                      }}
                      style={{ transformOrigin: 'left' }}
                      className="bg-[var(--accent-primary)] h-full w-full"
                    />
                  </div>
                </div>

                {/* Question Content with directional entrance */}
                <motion.div
                  key={`question-${question.id}`}
                  initial={prefersReducedMotion ? false : { opacity: 0, x: 14 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{
                    duration: prefersReducedMotion ? 0 : 0.24,
                    ease: MOTION_TOKENS.ease.editorial,
                  }}
                  className="flex-1 flex flex-col"
                >
                  <h3 className="font-display text-xl sm:text-2xl lg:text-[1.7rem] leading-[1.28] text-[var(--text-primary)] mb-6 text-balance">
                    {question.question}
                  </h3>

                  {/* Answer Choices */}
                  <div className="grid grid-cols-1 gap-3 mb-6">
                    {question.options.map((option, idx) => {
                      const isCorrect = idx === question.correct;
                      const isSelected = idx === selectedOption;
                      const isWrong = isAnswered && isSelected && !isCorrect;

                      let stateClass =
                        'bg-[var(--bg-canvas)]/70 text-[var(--text-primary)] border-[var(--border-subtle)] hover:border-[var(--accent-primary)] hover:bg-[var(--accent-soft)]';
                      if (isAnswered) {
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
                        <button
                          key={option}
                          type="button"
                          onClick={() => handleSelectOption(idx)}
                          disabled={isAnswered}
                          aria-pressed={isSelected}
                          className={`min-h-[48px] w-full text-left px-4 py-3.5 rounded-xl border transition-colors duration-200 flex items-center justify-between gap-3 cursor-pointer disabled:cursor-default focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] ${stateClass}`}
                        >
                          <span className="flex items-start sm:items-center gap-3 min-w-0">
                            <span
                              className={`shrink-0 mt-0.5 sm:mt-0 w-7 h-7 rounded-md font-mono text-xs flex items-center justify-center border ${
                                isAnswered && isCorrect
                                  ? 'bg-[var(--accent-success)] text-[var(--bg-canvas)] border-transparent font-semibold'
                                  : isWrong
                                    ? 'bg-[var(--accent-error)] text-[var(--bg-canvas)] border-transparent font-semibold'
                                    : 'border-[var(--border-subtle)] text-[var(--text-muted)]'
                              }`}
                            >
                              {OPTION_LABELS[idx]}
                            </span>
                            <span className="text-sm sm:text-base leading-snug break-words">
                              {option}
                            </span>
                          </span>
                          {isAnswered && isCorrect && (
                            <CheckCircle2
                              className="w-5 h-5 text-[var(--accent-success)] shrink-0"
                              aria-hidden="true"
                            />
                          )}
                          {isWrong && (
                            <XCircle
                              className="w-5 h-5 text-[var(--accent-error)] shrink-0"
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Concise Answer Feedback */}
                  <div aria-live="polite" className="min-h-[5.5rem] flex items-end">
                    {isAnswered ? (
                      <motion.div
                        initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: prefersReducedMotion ? 0 : 0.22,
                          ease: MOTION_TOKENS.ease.editorial,
                        }}
                        className="w-full p-4 sm:p-5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="min-w-0">
                          <div className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold uppercase tracking-[0.08em] mb-1.5">
                            {currentAnswer.isCorrect ? (
                              <>
                                <CheckCircle2
                                  className="w-4 h-4 text-[var(--accent-success)] shrink-0"
                                  aria-hidden="true"
                                />
                                <span className="text-[var(--accent-success)]">
                                  Point Scored — Correct
                                </span>
                              </>
                            ) : (
                              <>
                                <XCircle
                                  className="w-4 h-4 text-[var(--accent-error)] shrink-0"
                                  aria-hidden="true"
                                />
                                <span className="text-[var(--accent-error)]">
                                  Missed — Correct answer: {question.options[question.correct]}
                                </span>
                              </>
                            )}
                          </div>
                          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                            {question.explanation}
                          </p>
                        </div>

                        <BlobButton
                          type="button"
                          variant="primary"
                          onClick={handleNext}
                          className="shrink-0 min-h-[44px] px-5 py-2.5 text-sm font-medium inline-flex items-center gap-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                        >
                          <span>
                            {currentIndex + 1 === totalQuestions ? 'View Results' : 'Next Question'}
                          </span>
                          <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                        </BlobButton>
                      </motion.div>
                    ) : (
                      <p className="text-xs font-mono text-[var(--text-muted)] px-1">
                        Select an option above to check your answer.
                      </p>
                    )}
                  </div>
                </motion.div>
              </div>
            )}

            {/* PHASE 3: RESULTS + FLIGHT PASS STUDIO */}
            {phase === 'results' && (
              <motion.div
                key="quiz-results"
                initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.98, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.36,
                  ease: MOTION_TOKENS.ease.editorial,
                }}
                className="text-center py-2 sm:py-4"
              >
                {/* Score Display with Restrained Orange Accent Ring */}
                <div className="relative inline-flex items-center justify-center mb-5">
                  {!prefersReducedMotion && (
                    <motion.span
                      aria-hidden="true"
                      initial={{ scale: 0.85, opacity: 0.65 }}
                      animate={{ scale: 1.25, opacity: 0 }}
                      transition={{ duration: 0.85, ease: MOTION_TOKENS.ease.editorial }}
                      className="pointer-events-none absolute inset-0 rounded-full border-2 border-[var(--accent-primary)]"
                    />
                  )}
                  <div className="px-6 py-4 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] flex items-baseline gap-2 tabular-nums">
                    <span className="font-display text-5xl sm:text-6xl leading-none text-[var(--accent-primary)]">
                      {score}
                    </span>
                    <span className="text-xl sm:text-2xl text-[var(--text-muted)] font-mono">
                      / {totalQuestions}
                    </span>
                  </div>
                </div>

                {/* Percentage & Rank */}
                <div className="max-w-lg mx-auto">
                  <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.12em] text-[var(--text-muted)] mb-2">
                    <Award className="w-3.5 h-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
                    <span>{percentage}% Accuracy · Fan Challenge Rank</span>
                  </div>

                  <h3 className="font-serif-accent text-3xl sm:text-4xl text-[var(--text-primary)] leading-tight mb-1">
                    {rank.title}
                  </h3>
                  <p className="font-jp text-xs text-[var(--text-muted)] mb-3">
                    {rank.jp}
                  </p>

                  <p className="text-[var(--text-secondary)] text-sm sm:text-base leading-[1.65] mb-4">
                    {rank.message}
                  </p>

                  <p className="text-[11px] font-mono text-[var(--text-muted)] mb-6">
                    Fan Challenge Rank is an original quiz classification, not an official Haikyuu!! ranking.
                  </p>
                </div>

                {/* Performance Summary Row */}
                <div className="grid grid-cols-3 gap-2.5 sm:gap-3 max-w-md mx-auto mb-7 text-left">
                  <div className="p-3 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)]">
                    <div className="text-[10px] font-mono uppercase tracking-[0.1em] text-[var(--text-muted)]">
                      Correct
                    </div>
                    <div className="font-display text-lg sm:text-xl text-[var(--text-primary)] tabular-nums mt-0.5">
                      {score} / {totalQuestions}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)]">
                    <div className="text-[10px] font-mono uppercase tracking-[0.1em] text-[var(--text-muted)]">
                      Score Rate
                    </div>
                    <div className="font-display text-lg sm:text-xl text-[var(--accent-primary)] tabular-nums mt-0.5">
                      {percentage}%
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)]">
                    <div className="text-[10px] font-mono uppercase tracking-[0.1em] text-[var(--text-muted)]">
                      Tier
                    </div>
                    <div className="font-display text-sm sm:text-base text-[var(--text-primary)] leading-tight mt-1">
                      {rank.title}
                    </div>
                  </div>
                </div>

                {/* Result Actions */}
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <BlobButton
                    type="button"
                    variant="primary"
                    onClick={handleToggleFlightPass}
                    aria-expanded={showFlightPass}
                    className="min-h-[44px] px-5 py-2.5 text-sm font-medium inline-flex items-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                  >
                    <Ticket className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{showFlightPass ? 'Hide Flight Pass' : 'Create Flight Pass'}</span>
                  </BlobButton>

                  <button
                    type="button"
                    onClick={() => setPhase('review')}
                    className="min-h-[44px] px-4 py-2.5 rounded-full border border-[var(--border-strong)] bg-transparent text-[var(--text-primary)] hover:border-[var(--accent-primary)] hover:bg-[var(--accent-soft)] text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                  >
                    <ClipboardList className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Review Answers</span>
                  </button>

                  <BlobButton
                    type="button"
                    variant="secondary"
                    onClick={handleRetake}
                    className="min-h-[44px] px-5 py-2.5 text-sm font-medium inline-flex items-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                  >
                    <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Retake Challenge</span>
                  </BlobButton>
                </div>

                {/* Personalized Flight Pass Panel */}
                {showFlightPass && (
                  <div ref={passSectionRef}>
                    <FlightPass
                      score={score}
                      totalQuestions={totalQuestions}
                      percentage={percentage}
                      rankTitle={rank.title}
                      rankMessage={rank.message}
                    />
                  </div>
                )}
              </motion.div>
            )}

            {/* PHASE 4: ANSWER REVIEW */}
            {phase === 'review' && (
              <motion.div
                key="quiz-review"
                initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.28,
                  ease: MOTION_TOKENS.ease.editorial,
                }}
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-5 mb-6 border-b border-[var(--border-subtle)]">
                  <div>
                    <p className="text-xs font-mono uppercase tracking-[0.12em] text-[var(--accent-primary)] mb-1">
                      Answer Breakdown · {score} / {totalQuestions} Correct
                    </p>
                    <h3 className="font-display text-2xl text-[var(--text-primary)]">
                      Review Your Rally Picks
                    </h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPhase('results')}
                      className="min-h-[44px] px-4 py-2 rounded-full border border-[var(--border-strong)] text-xs sm:text-sm font-medium text-[var(--text-primary)] hover:border-[var(--accent-primary)] hover:bg-[var(--accent-soft)] inline-flex items-center gap-1.5 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                    >
                      <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                      <span>Back to Results</span>
                    </button>

                    <BlobButton
                      type="button"
                      variant="primary"
                      onClick={() => {
                        setShowFlightPass(true);
                        setPhase('results');
                      }}
                      className="min-h-[44px] px-4 py-2 text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                    >
                      <Ticket className="w-4 h-4" aria-hidden="true" />
                      <span>Flight Pass</span>
                    </BlobButton>
                  </div>
                </div>

                <ol className="space-y-4">
                  {QUIZ_QUESTIONS.map((q, qIdx) => {
                    const entry = answers[qIdx];
                    const wasCorrect = entry?.isCorrect === true;
                    const chosenIdx = entry?.selectedIndex;
                    const chosenText =
                      typeof chosenIdx === 'number' ? q.options[chosenIdx] : 'Not answered';

                    return (
                      <li
                        key={q.id}
                        className="p-4 sm:p-5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)]"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                          <span className="text-xs font-mono text-[var(--text-muted)] tabular-nums">
                            Question {String(qIdx + 1).padStart(2, '0')}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1.5 text-xs font-mono font-semibold ${
                              wasCorrect
                                ? 'text-[var(--accent-success)]'
                                : 'text-[var(--accent-error)]'
                            }`}
                          >
                            {wasCorrect ? (
                              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                            ) : (
                              <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                            )}
                            <span>{wasCorrect ? 'Correct' : 'Incorrect'}</span>
                          </span>
                        </div>

                        <p className="font-display text-base sm:text-lg text-[var(--text-primary)] leading-snug mb-3">
                          {q.question}
                        </p>

                        <div className="text-xs sm:text-sm space-y-1 mb-2.5">
                          <p className="text-[var(--text-secondary)]">
                            <span className="font-mono text-[var(--text-muted)] mr-1.5">
                              Your pick:
                            </span>
                            <span
                              className={
                                wasCorrect
                                  ? 'text-[var(--accent-success)] font-medium'
                                  : 'text-[var(--accent-error)] font-medium'
                              }
                            >
                              {chosenText}
                            </span>
                          </p>
                          {!wasCorrect && (
                            <p className="text-[var(--text-secondary)]">
                              <span className="font-mono text-[var(--text-muted)] mr-1.5">
                                Correct answer:
                              </span>
                              <span className="text-[var(--accent-success)] font-medium">
                                {q.options[q.correct]}
                              </span>
                            </p>
                          )}
                        </div>

                        <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed pt-2 border-t border-[var(--border-subtle)]">
                          {q.explanation}
                        </p>
                      </li>
                    );
                  })}
                </ol>

                <div className="mt-6 pt-5 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setPhase('results')}
                    className="min-h-[44px] px-4 py-2 rounded-full border border-[var(--border-strong)] text-sm font-medium text-[var(--text-primary)] hover:border-[var(--accent-primary)] hover:bg-[var(--accent-soft)] inline-flex items-center gap-1.5 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                  >
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                    <span>Back to Results</span>
                  </button>

                  <BlobButton
                    type="button"
                    variant="secondary"
                    onClick={handleRetake}
                    className="min-h-[44px] px-5 py-2.5 text-sm font-medium inline-flex items-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                  >
                    <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Retake Challenge</span>
                  </BlobButton>
                </div>
              </motion.div>
            )}
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
