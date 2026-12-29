'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  ScrollReveal,
  HeadingReveal,
  MOTION_TOKENS,
  usePrefersReducedMotion,
} from './MotionSystem';

const STAGES = [
  {
    id: 'receive',
    index: '01',
    title: 'The Receive',
    shortTitle: 'The Receive',
    tSnapshot: 0.17,
    tStart: 0,
    tEnd: 0.25,
    focusLabel: 'Backcourt Pass · Libero #4 to #9',
    explanation:
      'A fast rally starts with a steady first touch. Karasuno’s backcourt defender absorbs the opponent’s shot and directs a high, predictable pass toward the net so the setter can dictate the tempo.',
  },
  {
    id: 'set',
    index: '02',
    title: 'Kageyama Sets',
    shortTitle: 'Kageyama Sets',
    tSnapshot: 0.42,
    tStart: 0.25,
    tEnd: 0.5,
    focusLabel: 'Setter #9 · Low Shoot Trajectory',
    explanation:
      'Moving beneath the pass, Kageyama (#9) fires a flat, rapid set directly across the net—aiming for the exact spot in mid-air where Hinata will swing rather than waiting for him to jump.',
  },
  {
    id: 'approach',
    index: '03',
    title: "Hinata's Approach & Jump",
    shortTitle: "Hinata's Approach",
    tSnapshot: 0.67,
    tStart: 0.5,
    tEnd: 0.75,
    focusLabel: 'Decoy #10 · 3m Sprint & Takeoff',
    explanation:
      'Starting behind the three-meter attack line, Hinata (#10) sprints at top speed and leaps while the ball is already in flight. Meanwhile, Karasuno’s left-wing decoy splits the opposing blockers’ attention.',
  },
  {
    id: 'attack',
    index: '04',
    title: 'The Quick Attack',
    shortTitle: 'The Quick Attack',
    tSnapshot: 0.9,
    tStart: 0.75,
    tEnd: 1.0,
    focusLabel: 'Strike Window · Beating the Block',
    explanation:
      'Hinata meets Kageyama’s pinpoint toss at peak elevation before the opposing middle blocker can close the gap, driving the ball into open court through pure timing and trust.',
  },
];

const PLAYBACK_DURATION_MS = 7200;

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const seg = (t, a, b) => clamp01((t - a) / Math.max(0.0001, b - a));
const lerp = (a, b, u) => a + (b - a) * u;
const easeInOut = (u) =>
  u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
const easeOut = (u) => 1 - Math.pow(1 - u, 2.4);

function quadBezier(p0, p1, p2, u) {
  const inv = 1 - u;
  return {
    x: inv * inv * p0.x + 2 * inv * u * p1.x + u * u * p2.x,
    y: inv * inv * p0.y + 2 * inv * u * p1.y + u * u * p2.y,
  };
}

function getStageIndexFromT(t) {
  if (t < 0.25) return 0;
  if (t < 0.5) return 1;
  if (t < 0.75) return 2;
  return 3;
}

/**
 * Pure deterministic tactical court frame calculation for normalized progress t ∈ [0, 1].
 * Court geometry (900x490 viewBox):
 *   Playable boundary: x = 90..810 (18m), y = 65..425 (9m)
 *   Net axis: x = 450
 *   Karasuno 3m attack line: x = 330 | Opponent 3m attack line: x = 570
 */
function computeTacticalFrame(rawT) {
  const t = clamp01(rawT);

  // 1. Karasuno #4 (Libero / Backcourt Receiver)
  const uRecvStep = easeOut(seg(t, 0.0, 0.1));
  const uRecvRecover = easeInOut(seg(t, 0.18, 0.45));
  const libero = {
    x: lerp(164, 186, uRecvStep) - uRecvRecover * 10,
    y: lerp(296, 288, uRecvStep) + uRecvRecover * 8,
  };

  // 2. Karasuno #9 Kageyama (Setter)
  const uSetMove = easeInOut(seg(t, 0.02, 0.24));
  const uSetRelease = easeOut(seg(t, 0.3, 0.44));
  const uSetFollow = easeInOut(seg(t, 0.5, 0.8));
  const kageyama = {
    x: lerp(366, 396, uSetMove) + uSetRelease * 4 - uSetFollow * 14,
    y: lerp(246, 202, uSetMove) - uSetRelease * 3 + uSetFollow * 12,
  };

  // 3. Karasuno #10 Hinata (Middle Blocker / Decoy)
  // Stage 1: coils behind 3m line; Stage 2-3: accelerates diagonally to net contact point (422, 162);
  // Stage 4: lands softly after contact.
  let hinata;
  let hinataElevation = 0;
  if (t < 0.24) {
    const uCoil = easeInOut(seg(t, 0.0, 0.24));
    hinata = {
      x: lerp(258, 244, uCoil),
      y: lerp(136, 128, uCoil),
    };
  } else if (t < 0.75) {
    const uApproach = easeInOut(seg(t, 0.24, 0.75));
    hinata = quadBezier(
      { x: 244, y: 128 },
      { x: 342, y: 140 },
      { x: 422, y: 162 },
      uApproach
    );
    const uJump = seg(t, 0.56, 0.75);
    hinataElevation = easeOut(uJump);
  } else {
    const uLand = easeOut(seg(t, 0.75, 0.94));
    hinata = {
      x: lerp(422, 428, uLand),
      y: lerp(162, 166, uLand),
    };
    hinataElevation = 1 - easeInOut(seg(t, 0.75, 0.9));
  }

  // 4. Karasuno Supporting Teammates (Decoy wing + floor cover)
  const uDecoyRun = easeInOut(seg(t, 0.22, 0.7));
  const wingDecoy = {
    x: lerp(338, 414, uDecoyRun),
    y: lerp(85, 88, uDecoyRun),
  };
  const aceBack = {
    x: lerp(262, 314, easeInOut(seg(t, 0.16, 0.68))),
    y: lerp(338, 326, easeInOut(seg(t, 0.16, 0.68))),
  };
  const oppoBack = {
    x: lerp(206, 232, easeInOut(seg(t, 0.18, 0.62))),
    y: lerp(196, 206, easeInOut(seg(t, 0.18, 0.62))),
  };

  // 5. Opponent Side (6 markers; Middle Blocker reacts slightly late to Hinata's quick)
  const uFakeRead = easeInOut(seg(t, 0.28, 0.48));
  const uLateScramble = easeOut(seg(t, 0.52, 0.85));
  const oppMB = {
    x: 478,
    y: 222 + uFakeRead * 14 - uLateScramble * 58,
  };
  const oppLeftBlocker = {
    x: 478,
    y: lerp(112, 128, easeInOut(seg(t, 0.45, 0.82))),
  };
  const oppRightBlocker = {
    x: 478,
    y: lerp(332, 318, easeInOut(seg(t, 0.2, 0.6))),
  };
  const oppDeepCenter = {
    x: lerp(684, 706, easeOut(seg(t, 0.74, 0.96))),
    y: lerp(246, 288, easeOut(seg(t, 0.74, 0.96))),
  };
  const oppBackTop = {
    x: lerp(642, 668, easeInOut(seg(t, 0.6, 0.9))),
    y: lerp(136, 152, easeInOut(seg(t, 0.6, 0.9))),
  };
  const oppBackBottom = {
    x: lerp(648, 672, easeInOut(seg(t, 0.65, 0.95))),
    y: lerp(346, 336, easeInOut(seg(t, 0.65, 0.95))),
  };

  // 6. Volleyball Position & Apparent Height
  let ball;
  let ballHeight = 0.2;
  if (t < 0.08) {
    const uIn = seg(t, 0.0, 0.08);
    ball = {
      x: lerp(680, 186, uIn),
      y: lerp(272, 288, uIn),
    };
    ballHeight = lerp(0.5, 0.2, uIn);
  } else if (t < 0.34) {
    const uPass = easeInOut(seg(t, 0.08, 0.34));
    ball = quadBezier(
      { x: 186, y: 288 },
      { x: 292, y: 208 },
      { x: 396, y: 202 },
      uPass
    );
    ballHeight = 0.2 + Math.sin(uPass * Math.PI) * 0.85;
  } else if (t < 0.75) {
    const uSet = seg(t, 0.34, 0.75);
    ball = quadBezier(
      { x: 396, y: 202 },
      { x: 408, y: 178 },
      { x: 422, y: 162 },
      uSet
    );
    ballHeight = 0.48 + Math.sin(uSet * Math.PI) * 0.38 + uSet * 0.24;
  } else {
    const uSpike = easeOut(seg(t, 0.75, 1.0));
    ball = {
      x: lerp(422, 722, uSpike),
      y: lerp(162, 316, uSpike),
    };
    ballHeight = Math.max(0.05, (1 - uSpike) * 0.92);
  }

  return {
    t,
    libero,
    kageyama,
    hinata,
    hinataElevation,
    wingDecoy,
    aceBack,
    oppoBack,
    oppMB,
    oppLeftBlocker,
    oppRightBlocker,
    oppDeepCenter,
    oppBackTop,
    oppBackBottom,
    ball,
    ballHeight,
  };
}

export default function FreakQuickBoard() {
  const prefersReducedMotion = usePrefersReducedMotion();
  const sectionRef = useRef(null);
  const rafRef = useRef(0);
  const lastFrameTimeRef = useRef(0);
  const tRef = useRef(STAGES[0].tSnapshot);

  // Never autoplay until visitor explicitly starts playback
  const [t, setT] = useState(STAGES[0].tSnapshot);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isInView, setIsInView] = useState(true);

  const activeStageIdx = getStageIndexFromT(t);
  const activeStage = STAGES[activeStageIdx];
  const frame = computeTacticalFrame(t);

  // Pause automatically when tactical board leaves the viewport
  useEffect(() => {
    const node = sectionRef.current;
    if (!node || typeof window === 'undefined' || !('IntersectionObserver' in window)) {
      return undefined;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        const visible = entry.isIntersecting;
        setIsInView(visible);
        if (!visible) {
          setIsPlaying(false);
        }
      },
      { threshold: 0.12 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Lightweight playback rAF loop (runs ONLY while actively playing in view)
  useEffect(() => {
    if (!isPlaying || !isInView || prefersReducedMotion) {
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
      lastFrameTimeRef.current = 0;
      return undefined;
    }

    const step = (now) => {
      if (!lastFrameTimeRef.current) {
        lastFrameTimeRef.current = now;
      }
      const dt = Math.min(64, now - lastFrameTimeRef.current);
      lastFrameTimeRef.current = now;

      const nextT = Math.min(1, tRef.current + dt / PLAYBACK_DURATION_MS);
      tRef.current = nextT;
      setT(nextT);

      if (nextT >= 1) {
        setIsPlaying(false);
        rafRef.current = 0;
        lastFrameTimeRef.current = 0;
        return;
      }
      rafRef.current = window.requestAnimationFrame(step);
    };

    rafRef.current = window.requestAnimationFrame(step);
    return () => {
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
      lastFrameTimeRef.current = 0;
    };
  }, [isPlaying, isInView, prefersReducedMotion]);

  const handleTogglePlay = useCallback(() => {
    if (prefersReducedMotion) return;
    setIsPlaying((prev) => {
      if (prev) return false;
      if (tRef.current >= 0.99) {
        tRef.current = 0;
        setT(0);
      }
      return true;
    });
  }, [prefersReducedMotion]);

  const handleReplay = useCallback(() => {
    if (prefersReducedMotion) {
      tRef.current = STAGES[0].tSnapshot;
      setT(STAGES[0].tSnapshot);
      setIsPlaying(false);
      return;
    }
    tRef.current = 0;
    setT(0);
    lastFrameTimeRef.current = 0;
    setIsPlaying(true);
  }, [prefersReducedMotion]);

  const handleSelectStage = useCallback((idx) => {
    const safeIdx = Math.max(0, Math.min(STAGES.length - 1, idx));
    const snapT = STAGES[safeIdx].tSnapshot;
    setIsPlaying(false);
    tRef.current = snapT;
    setT(snapT);
  }, []);

  const handleScrub = useCallback((e) => {
    const nextT = clamp01(Number(e.target.value) / 1000);
    setIsPlaying(false);
    tRef.current = nextT;
    setT(nextT);
  }, []);

  const handleBoardKeyDown = useCallback(
    (e) => {
      if (e.target?.tagName === 'INPUT') return;
      if (e.key === ' ' && !prefersReducedMotion) {
        e.preventDefault();
        handleTogglePlay();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleSelectStage(Math.min(STAGES.length - 1, activeStageIdx + 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleSelectStage(Math.max(0, activeStageIdx - 1));
      }
    },
    [activeStageIdx, handleSelectStage, handleTogglePlay, prefersReducedMotion]
  );

  const strikePulse =
    t >= 0.74 && t <= 0.88 ? easeOut(seg(t, 0.74, 0.88)) : 0;

  return (
    <div
      ref={sectionRef}
      aria-label="Interactive Freak Quick Tactical Board"
      className="my-20 sm:my-24 pt-14 sm:pt-16 pb-14 sm:pb-16 theme-border-y"
    >
      {/* Tactical Section Header */}
      <div className="max-w-3xl mx-auto text-center mb-10 sm:mb-12">
        <ScrollReveal
          variant="eyebrow"
          className="flex items-center justify-center gap-2 text-xs font-medium text-[var(--text-muted)] mb-3.5"
        >
          <span className="font-mono text-[var(--accent-primary)]">02B</span>
          <span aria-hidden="true">·</span>
          <span>Tactical Analysis</span>
          <span aria-hidden="true">·</span>
          <span className="font-jp">変人速攻</span>
        </ScrollReveal>

        <HeadingReveal
          as="h3"
          primaryText="Anatomy of the"
          accentText="freak quick"
          className="font-display text-[clamp(2rem,4.5vw,3.5rem)] leading-[1.02] text-[var(--text-primary)] mb-4"
        />

        <ScrollReveal
          as="p"
          variant="fade-up"
          delay={0.06}
          className="text-[var(--text-secondary)] text-[14.5px] sm:text-base leading-[1.65] max-w-[58ch] mx-auto"
        >
          An interactive tactical diagram illustrating how Kageyama&rsquo;s
          precision set and Hinata&rsquo;s full-speed approach compress the
          window an opposing block has to react.
        </ScrollReveal>
      </div>

      {/* Tactical Analysis Frame */}
      <ScrollReveal variant="scale-up" delay={0.04}>
        <div
          tabIndex={0}
          onKeyDown={handleBoardKeyDown}
          role="region"
          aria-roledescription="interactive volleyball tactical diagram"
          aria-label="Anatomy of the Freak Quick four-stage court diagram. Use stage tabs, slider, or left and right arrow keys to inspect each phase."
          className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] shadow-[var(--shadow-card)] overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
        >
          {/* Top Tactical Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 sm:py-3.5 border-b border-[var(--border-subtle)] bg-[var(--bg-card-elevated)]">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
              <span className="font-mono font-semibold text-[var(--accent-primary)] tabular-nums">
                STAGE {activeStage.index} / 04
              </span>
              <span aria-hidden="true" className="text-[var(--text-muted)]">
                ·
              </span>
              <span className="font-medium text-[var(--text-primary)]">
                {activeStage.focusLabel}
              </span>
            </div>

            <div className="flex items-center gap-3 text-[11px] font-mono text-[var(--text-muted)]">
              <span className="inline-flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="w-2.5 h-2.5 rounded-full bg-[var(--accent-primary)]"
                />
                <span>#10 Hinata</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="w-2.5 h-2.5 rounded-full border-2 border-[var(--accent-primary)] bg-[var(--text-primary)]"
                />
                <span>#9 Kageyama</span>
              </span>
              <span className="hidden sm:inline-flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="w-2.5 h-2.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-canvas-alt)]"
                />
                <span>Block &amp; Cover</span>
              </span>
            </div>
          </div>

          {/* Main Responsive Court + Controls & Explanatory Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left/Top: Top-Down Volleyball Court SVG */}
            <div className="lg:col-span-8 p-3 sm:p-5 lg:p-6 bg-[var(--bg-canvas)]/45 border-b lg:border-b-0 lg:border-r border-[var(--border-subtle)] flex items-center justify-center">
              <div className="relative w-full max-w-[780px] aspect-[900/490]">
                <svg
                  viewBox="0 0 900 490"
                  role="img"
                  aria-label={`Volleyball court diagram showing ${activeStage.title}`}
                  className="w-full h-full block select-none"
                >
                  <defs>
                    <marker
                      id="fq-arrow-orange"
                      viewBox="0 0 10 10"
                      refX="7"
                      refY="5"
                      markerWidth="5.5"
                      markerHeight="5.5"
                      orient="auto-start-reverse"
                    >
                      <path
                        d="M 1 1.5 L 8.5 5 L 1 8.5 z"
                        fill="var(--accent-primary)"
                      />
                    </marker>
                    <marker
                      id="fq-arrow-muted"
                      viewBox="0 0 10 10"
                      refX="7"
                      refY="5"
                      markerWidth="5"
                      markerHeight="5"
                      orient="auto-start-reverse"
                    >
                      <path
                        d="M 1 1.5 L 8.5 5 L 1 8.5 z"
                        fill="var(--text-muted)"
                      />
                    </marker>
                  </defs>

                  {/* Court Outer Free Zone */}
                  <rect
                    x="16"
                    y="16"
                    width="868"
                    height="458"
                    rx="14"
                    fill="var(--bg-card)"
                    stroke="var(--border-subtle)"
                    strokeWidth="1.5"
                  />

                  {/* Regulation 18m x 9m Playable Court */}
                  <rect
                    x="90"
                    y="65"
                    width="720"
                    height="360"
                    rx="3"
                    fill="var(--tactical-court-floor)"
                    stroke="var(--tactical-court-line)"
                    strokeWidth="2.2"
                  />

                  {/* Front Attack Zones (3m depth either side of net) */}
                  <rect
                    x="330"
                    y="65"
                    width="120"
                    height="360"
                    fill="var(--tactical-attack-zone)"
                  />
                  <rect
                    x="450"
                    y="65"
                    width="120"
                    height="360"
                    fill="var(--tactical-attack-zone)"
                    opacity="0.7"
                  />

                  {/* Karasuno & Opponent 3m Attack Lines */}
                  <line
                    x1="330"
                    y1="65"
                    x2="330"
                    y2="425"
                    stroke="var(--tactical-court-line)"
                    strokeWidth="1.8"
                  />
                  <line
                    x1="570"
                    y1="65"
                    x2="570"
                    y2="425"
                    stroke="var(--tactical-court-line)"
                    strokeWidth="1.8"
                  />
                  {/* Subtle Coach / Extension Ticks outside sidelines */}
                  <line
                    x1="330"
                    y1="45"
                    x2="330"
                    y2="61"
                    stroke="var(--border-strong)"
                    strokeWidth="1.4"
                    strokeDasharray="4 4"
                  />
                  <line
                    x1="570"
                    y1="45"
                    x2="570"
                    y2="61"
                    stroke="var(--border-strong)"
                    strokeWidth="1.4"
                    strokeDasharray="4 4"
                  />

                  {/* Court Zone Labels */}
                  <text
                    x="210"
                    y="49"
                    textAnchor="middle"
                    fill="var(--text-muted)"
                    fontFamily="var(--font-mono)"
                    fontSize="11"
                    letterSpacing="0.12em"
                  >
                    KARASUNO COURT
                  </text>
                  <text
                    x="690"
                    y="49"
                    textAnchor="middle"
                    fill="var(--text-muted)"
                    fontFamily="var(--font-mono)"
                    fontSize="11"
                    letterSpacing="0.12em"
                  >
                    OPPONENT COURT
                  </text>
                  <text
                    x="322"
                    y="447"
                    textAnchor="middle"
                    fill="var(--text-muted)"
                    fontFamily="var(--font-mono)"
                    fontSize="10"
                    letterSpacing="0.06em"
                  >
                    3M LINE
                  </text>
                  <text
                    x="450"
                    y="447"
                    textAnchor="middle"
                    fill="var(--accent-primary)"
                    fontFamily="var(--font-mono)"
                    fontSize="10"
                    fontWeight="600"
                    letterSpacing="0.1em"
                  >
                    NET
                  </text>
                  <text
                    x="578"
                    y="447"
                    textAnchor="middle"
                    fill="var(--text-muted)"
                    fontFamily="var(--font-mono)"
                    fontSize="10"
                    letterSpacing="0.06em"
                  >
                    3M LINE
                  </text>

                  {/* Center Net Axis + Net Mesh + Antennas */}
                  <line
                    x1="450"
                    y1="52"
                    x2="450"
                    y2="438"
                    stroke="var(--text-primary)"
                    strokeWidth="3.2"
                  />
                  <line
                    x1="450"
                    y1="54"
                    x2="450"
                    y2="436"
                    stroke="var(--bg-card)"
                    strokeWidth="1.2"
                    strokeDasharray="6 6"
                  />
                  <circle
                    cx="450"
                    cy="52"
                    r="4.5"
                    fill="var(--accent-primary)"
                  />
                  <circle
                    cx="450"
                    cy="438"
                    r="4.5"
                    fill="var(--accent-primary)"
                  />

                  {/* TRAJECTORY LAYER */}
                  {/* Stage 1: Receive arc (#4 -> #9) */}
                  <path
                    d="M 186 288 Q 292 208 396 202"
                    fill="none"
                    stroke="var(--text-secondary)"
                    strokeWidth="2"
                    strokeDasharray="6 5"
                    opacity={activeStageIdx === 0 ? 0.9 : 0.25}
                    markerEnd="url(#fq-arrow-muted)"
                  />

                  {/* Stage 2-3: Hinata's Sprint Approach Vector */}
                  <path
                    d="M 244 128 Q 342 140 422 162"
                    fill="none"
                    stroke="var(--accent-primary)"
                    strokeWidth="2.2"
                    strokeDasharray="5 5"
                    opacity={activeStageIdx >= 1 ? 0.85 : 0.22}
                    markerEnd="url(#fq-arrow-orange)"
                  />

                  {/* Stage 2-3: Kageyama's Flat Set Path */}
                  <path
                    d="M 396 202 Q 408 178 422 162"
                    fill="none"
                    stroke="var(--accent-primary)"
                    strokeWidth="2.4"
                    strokeDasharray="4 4"
                    opacity={activeStageIdx >= 1 && activeStageIdx <= 2 ? 0.95 : 0.3}
                  />

                  {/* Stage 4: Quick Spike Trajectory */}
                  <line
                    x1="422"
                    y1="162"
                    x2="722"
                    y2="316"
                    stroke="var(--accent-primary)"
                    strokeWidth="2.8"
                    strokeDasharray="7 5"
                    opacity={activeStageIdx === 3 ? 0.95 : 0.14}
                    markerEnd="url(#fq-arrow-orange)"
                  />

                  {/* Impact Ripple at Strike Contact Point */}
                  {strikePulse > 0 && (
                    <circle
                      cx="422"
                      cy="162"
                      r={18 + strikePulse * 24}
                      fill="none"
                      stroke="var(--accent-primary)"
                      strokeWidth="2"
                      opacity={(1 - strikePulse) * 0.85}
                    />
                  )}

                  {/* OPPONENT MARKERS (6 players) */}
                  {[
                    { pos: frame.oppMB, label: 'MB', highlight: activeStageIdx >= 2 },
                    { pos: frame.oppLeftBlocker, label: 'RS' },
                    { pos: frame.oppRightBlocker, label: 'LS' },
                    { pos: frame.oppDeepCenter, label: 'L' },
                    { pos: frame.oppBackTop, label: 'OH' },
                    { pos: frame.oppBackBottom, label: 'OP' },
                  ].map((player, idx) => (
                    <g
                      key={`opp-${idx}`}
                      transform={`translate(${player.pos.x.toFixed(1)}, ${player.pos.y.toFixed(1)})`}
                    >
                      <circle
                        r="16"
                        fill="var(--bg-card-elevated)"
                        stroke={
                          player.highlight
                            ? 'var(--text-primary)'
                            : 'var(--border-strong)'
                        }
                        strokeWidth={player.highlight ? '2' : '1.5'}
                        opacity="0.92"
                      />
                      <text
                        y="4"
                        textAnchor="middle"
                        fill="var(--text-muted)"
                        fontFamily="var(--font-mono)"
                        fontSize="10.5"
                        fontWeight="600"
                      >
                        {player.label}
                      </text>
                    </g>
                  ))}

                  {/* KARASUNO SUPPORTING PLAYERS (4 markers: #1, #3, #4, #5) */}
                  {[
                    {
                      pos: frame.libero,
                      num: '4',
                      active: activeStageIdx === 0,
                    },
                    {
                      pos: frame.wingDecoy,
                      num: '3',
                      active: activeStageIdx === 2,
                    },
                    { pos: frame.aceBack, num: '1', active: false },
                    { pos: frame.oppoBack, num: '5', active: false },
                  ].map((player) => (
                    <g
                      key={`kar-${player.num}`}
                      transform={`translate(${player.pos.x.toFixed(1)}, ${player.pos.y.toFixed(1)})`}
                    >
                      {player.active && (
                        <circle
                          r="23"
                          fill="var(--accent-soft)"
                          stroke="var(--accent-primary)"
                          strokeWidth="1.2"
                          opacity="0.85"
                        />
                      )}
                      <circle
                        r="16"
                        fill="var(--text-primary)"
                        stroke={
                          player.active
                            ? 'var(--accent-primary)'
                            : 'var(--border-strong)'
                        }
                        strokeWidth={player.active ? '2.2' : '1.5'}
                      />
                      <text
                        y="4"
                        textAnchor="middle"
                        fill="var(--bg-canvas)"
                        fontFamily="var(--font-mono)"
                        fontSize="11.5"
                        fontWeight="700"
                      >
                        {player.num}
                      </text>
                    </g>
                  ))}

                  {/* KARASUNO #9 KAGEYAMA (Setter) */}
                  <g
                    transform={`translate(${frame.kageyama.x.toFixed(1)}, ${frame.kageyama.y.toFixed(1)})`}
                  >
                    {activeStageIdx === 1 && (
                      <circle
                        r="27"
                        fill="var(--accent-soft)"
                        stroke="var(--accent-primary)"
                        strokeWidth="1.4"
                      />
                    )}
                    <circle
                      r="19"
                      fill="var(--text-primary)"
                      stroke="var(--accent-primary)"
                      strokeWidth="2.8"
                    />
                    <text
                      y="4.5"
                      textAnchor="middle"
                      fill="var(--bg-canvas)"
                      fontFamily="var(--font-mono)"
                      fontSize="13"
                      fontWeight="700"
                    >
                      9
                    </text>
                    <text
                      y="33"
                      textAnchor="middle"
                      fill="var(--text-primary)"
                      fontFamily="var(--font-mono)"
                      fontSize="9.5"
                      fontWeight="600"
                      letterSpacing="0.06em"
                    >
                      KAGEYAMA
                    </text>
                  </g>

                  {/* KARASUNO #10 HINATA (Middle Blocker / Decoy) */}
                  <g
                    transform={`translate(${frame.hinata.x.toFixed(1)}, ${frame.hinata.y.toFixed(1)}) scale(${(1 + frame.hinataElevation * 0.14).toFixed(3)})`}
                  >
                    {(activeStageIdx === 2 || activeStageIdx === 3) && (
                      <circle
                        r="27"
                        fill="var(--accent-soft)"
                        stroke="var(--accent-primary)"
                        strokeWidth="1.4"
                      />
                    )}
                    <circle
                      r="19"
                      fill="var(--accent-primary)"
                      stroke="var(--bg-canvas)"
                      strokeWidth="2.2"
                    />
                    <text
                      y="4.5"
                      textAnchor="middle"
                      fill="var(--accent-on-primary)"
                      fontFamily="var(--font-mono)"
                      fontSize="13"
                      fontWeight="700"
                    >
                      10
                    </text>
                    <text
                      y="-26"
                      textAnchor="middle"
                      fill="var(--accent-primary)"
                      fontFamily="var(--font-mono)"
                      fontSize="9.5"
                      fontWeight="700"
                      letterSpacing="0.08em"
                    >
                      HINATA
                    </text>
                  </g>

                  {/* VOLLEYBALL + GROUND SHADOW */}
                  <ellipse
                    cx={(frame.ball.x + frame.ballHeight * 7).toFixed(1)}
                    cy={(frame.ball.y + 10 + frame.ballHeight * 12).toFixed(1)}
                    rx={(9 - frame.ballHeight * 2).toFixed(1)}
                    ry={(5.5 - frame.ballHeight * 1.2).toFixed(1)}
                    fill="rgba(0,0,0,0.22)"
                    opacity={(0.65 - frame.ballHeight * 0.35).toFixed(2)}
                  />
                  <g
                    transform={`translate(${frame.ball.x.toFixed(1)}, ${frame.ball.y.toFixed(1)}) scale(${(1 + frame.ballHeight * 0.28).toFixed(3)})`}
                  >
                    <circle
                      r="10.5"
                      fill="#FAF8F3"
                      stroke="#1D3557"
                      strokeWidth="1.8"
                    />
                    <path
                      d="M -7.5 -5.5 Q 0 -1 8 -4 M -8 4.5 Q 0 0 7.5 5.5 M -1 -9.5 Q 3 0 -1 9.5"
                      fill="none"
                      stroke="#E09F3E"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                  </g>
                </svg>
              </div>
            </div>

            {/* Right/Bottom: Stage Controls, Scrubber & Explanatory Caption */}
            <div className="lg:col-span-4 p-4 sm:p-6 flex flex-col justify-between gap-5">
              <div>
                {/* 4 Selectable Stages */}
                <div
                  role="tablist"
                  aria-label="Freak Quick tactical stages"
                  className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-1.5 mb-5"
                >
                  {STAGES.map((stage, idx) => {
                    const isSelected = idx === activeStageIdx;
                    return (
                      <button
                        key={stage.id}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        onClick={() => handleSelectStage(idx)}
                        className={`min-h-[44px] px-3 py-2 rounded-lg border text-left transition-colors duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] ${
                          isSelected
                            ? 'bg-[var(--accent-soft)] border-[var(--accent-primary)] text-[var(--text-primary)]'
                            : 'bg-[var(--bg-canvas)]/60 border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                        }`}
                      >
                        <div
                          className={`font-mono text-[10px] tabular-nums mb-0.5 ${
                            isSelected
                              ? 'text-[var(--accent-primary)] font-semibold'
                              : ''
                          }`}
                        >
                          {stage.index}
                        </div>
                        <div className="text-xs font-semibold leading-tight truncate">
                          {stage.shortTitle || stage.title}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Explanatory Caption Plate */}
                <motion.div
                  key={activeStage.id}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: prefersReducedMotion ? 0.01 : 0.2,
                    ease: MOTION_TOKENS.ease.editorial,
                  }}
                  aria-live="polite"
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/55 p-4"
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="font-mono text-[11px] font-semibold text-[var(--accent-primary)] uppercase tracking-[0.06em]">
                      Stage {activeStage.index}
                    </span>
                    <span className="font-mono text-[10px] text-[var(--text-muted)]">
                      Illustrative Study
                    </span>
                  </div>
                  <h4 className="font-display text-xl text-[var(--text-primary)] leading-tight mb-2">
                    {activeStage.title}
                  </h4>
                  <p className="text-xs sm:text-[13.5px] text-[var(--text-secondary)] leading-[1.62]">
                    {activeStage.explanation}
                  </p>
                </motion.div>
              </div>

              {/* Timeline Scrubber + Playback Controls */}
              <div className="pt-3 border-t border-[var(--border-subtle)] space-y-3.5">
                <div>
                  <div className="flex items-center justify-between text-[11px] font-mono text-[var(--text-muted)] mb-1.5">
                    <span>Sequence Scrubber</span>
                    <span className="tabular-nums">
                      {Math.round(t * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1000}
                    step={5}
                    value={Math.round(t * 1000)}
                    onChange={handleScrub}
                    aria-label="Scrub through the four Freak Quick stages"
                    aria-valuetext={`Stage ${activeStage.index}: ${activeStage.title}, ${Math.round(t * 100)} percent`}
                    className="w-full h-2 accent-[var(--accent-primary)] cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    {!prefersReducedMotion && (
                      <button
                        type="button"
                        onClick={handleTogglePlay}
                        aria-label={isPlaying ? 'Pause sequence' : 'Play sequence'}
                        className="min-h-[44px] px-4 rounded-full bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[var(--accent-on-primary)] text-xs font-semibold inline-flex items-center gap-1.5 active:scale-95 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                      >
                        {isPlaying ? (
                          <>
                            <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Pause</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{t >= 0.99 ? 'Play Again' : 'Play'}</span>
                          </>
                        )}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={handleReplay}
                      aria-label={
                        prefersReducedMotion
                          ? 'Reset to stage 1'
                          : 'Replay sequence from start'
                      }
                      className="w-11 h-11 rounded-full theme-control inline-flex items-center justify-center active:scale-95 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                    >
                      <RotateCcw className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleSelectStage(activeStageIdx - 1)}
                      disabled={activeStageIdx === 0}
                      aria-label="Previous stage"
                      className="w-11 h-11 rounded-full theme-control inline-flex items-center justify-center active:scale-95 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                    >
                      <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSelectStage(activeStageIdx + 1)}
                      disabled={activeStageIdx === STAGES.length - 1}
                      aria-label="Next stage"
                      className="w-11 h-11 rounded-full theme-control inline-flex items-center justify-center active:scale-95 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                    >
                      <ChevronRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </ScrollReveal>
    </div>
  );
}
