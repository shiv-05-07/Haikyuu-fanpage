'use client';

import {
  useState,
  useRef,
  useEffect,
  useCallback,
  useMemo,
  useSyncExternalStore,
} from 'react';
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from 'motion/react';
import { ChevronLeft, ChevronRight, Feather } from 'lucide-react';
import { RIVALRIES } from '@/data/haikyuuData';
import DecodedImage from './DecodedImage';
import {
  ScrollReveal,
  HeadingReveal,
  LeadTextReveal,
  DepthLayer,
  StageCurtain,
  MOTION_TOKENS,
  usePrefersReducedMotion,
} from './MotionSystem';

const RIVAL_THEME_MAP = {
  nekoma: {
    accent: 'var(--rival-nekoma)',
    text: 'var(--rival-nekoma-text)',
    soft: 'var(--rival-nekoma-soft)',
    glow: 'var(--rival-nekoma-glow)',
    curtain: 'var(--rival-nekoma-curtain)',
    curtainAlt: 'var(--rival-nekoma-curtain-alt)',
    orb1: 'var(--rival-nekoma-orb-1)',
    orb2: 'var(--rival-nekoma-orb-2)',
    orb3: 'var(--rival-nekoma-orb-3)',
    rim: 'var(--rival-nekoma-rim)',
  },
  aobajohsai: {
    accent: 'var(--rival-aobajohsai)',
    text: 'var(--rival-aobajohsai-text)',
    soft: 'var(--rival-aobajohsai-soft)',
    glow: 'var(--rival-aobajohsai-glow)',
    curtain: 'var(--rival-aobajohsai-curtain)',
    curtainAlt: 'var(--rival-aobajohsai-curtain-alt)',
    orb1: 'var(--rival-aobajohsai-orb-1)',
    orb2: 'var(--rival-aobajohsai-orb-2)',
    orb3: 'var(--rival-aobajohsai-orb-3)',
    rim: 'var(--rival-aobajohsai-rim)',
  },
  shiratorizawa: {
    accent: 'var(--rival-shiratorizawa)',
    text: 'var(--rival-shiratorizawa-text)',
    soft: 'var(--rival-shiratorizawa-soft)',
    glow: 'var(--rival-shiratorizawa-glow)',
    curtain: 'var(--rival-shiratorizawa-curtain)',
    curtainAlt: 'var(--rival-shiratorizawa-curtain-alt)',
    orb1: 'var(--rival-shiratorizawa-orb-1)',
    orb2: 'var(--rival-shiratorizawa-orb-2)',
    orb3: 'var(--rival-shiratorizawa-orb-3)',
    rim: 'var(--rival-shiratorizawa-rim)',
  },
  inarizaki: {
    accent: 'var(--rival-inarizaki)',
    text: 'var(--rival-inarizaki-text)',
    soft: 'var(--rival-inarizaki-soft)',
    glow: 'var(--rival-inarizaki-glow)',
    curtain: 'var(--rival-inarizaki-curtain)',
    curtainAlt: 'var(--rival-inarizaki-curtain-alt)',
    orb1: 'var(--rival-inarizaki-orb-1)',
    orb2: 'var(--rival-inarizaki-orb-2)',
    orb3: 'var(--rival-inarizaki-orb-3)',
    rim: 'var(--rival-inarizaki-rim)',
  },
};

const FALLBACK_THEME = {
  accent: 'var(--accent-primary)',
  text: 'var(--accent-primary)',
  soft: 'var(--accent-soft)',
  glow: 'var(--accent-soft)',
  curtain: 'var(--accent-primary)',
  curtainAlt: 'var(--bg-media)',
  orb1: 'var(--accent-soft)',
  orb2: 'var(--accent-soft)',
  orb3: 'var(--accent-soft)',
  rim: 'var(--border-subtle)',
};

function getRivalTheme(id) {
  return RIVAL_THEME_MAP[id] || FALLBACK_THEME;
}

const RIVAL_PROFILE_MAP = {
  nekoma: {
    descriptor: 'Adaptability and relentless defence',
    jpMotif: '繋げ',
    motifStyle: 'connect',
  },
  aobajohsai: {
    descriptor: 'Setter intelligence and teamwork',
    jpMotif: 'コートを制す',
    motifStyle: 'precision',
  },
  shiratorizawa: {
    descriptor: 'Individual power and collective defence',
    jpMotif: '強者であれ',
    motifStyle: 'wall',
  },
  inarizaki: {
    descriptor: 'Rhythm, pressure and the mirrored quick',
    jpMotif: '思い出なんかいらん',
    motifStyle: 'mirror',
  },
};

function RivalMotifGeometry({ motifStyle }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 800 420"
      preserveAspectRatio="xMidYMid slice"
      className="w-full h-full opacity-[0.065] dark:opacity-[0.085]"
      style={{ color: 'var(--stage-accent)' }}
    >
      {motifStyle === 'connect' && (
        <g fill="none" stroke="currentColor" strokeWidth="1.2">
          <circle cx="400" cy="210" r="145" />
          <circle cx="400" cy="210" r="230" strokeDasharray="6 6" />
          <circle cx="400" cy="210" r="320" />
        </g>
      )}
      {motifStyle === 'precision' && (
        <g fill="none" stroke="currentColor" strokeWidth="1.2">
          <line x1="120" y1="60" x2="680" y2="360" />
          <line x1="120" y1="360" x2="680" y2="60" strokeDasharray="6 6" />
          <rect x="210" y="80" width="380" height="260" rx="4" />
        </g>
      )}
      {motifStyle === 'wall' && (
        <g fill="none" stroke="currentColor" strokeWidth="1.3">
          <line x1="250" y1="30" x2="250" y2="390" />
          <line x1="400" y1="30" x2="400" y2="390" strokeDasharray="8 6" />
          <line x1="550" y1="30" x2="550" y2="390" />
          <line x1="140" y1="140" x2="660" y2="140" />
        </g>
      )}
      {motifStyle === 'mirror' && (
        <g fill="none" stroke="currentColor" strokeWidth="1.3">
          <line x1="90" y1="390" x2="440" y2="30" />
          <line x1="360" y1="390" x2="710" y2="30" strokeDasharray="6 6" />
          <line x1="220" y1="390" x2="570" y2="30" />
        </g>
      )}
    </svg>
  );
}

/**
 * Derive concise rival school name strictly from existing `data/haikyuuData.js` titles.
 * e.g. "Karasuno vs Nekoma High" -> "Nekoma"
 */
function deriveSchoolLabel(rivalry) {
  if (!rivalry?.title) return '';
  return rivalry.title
    .replace(/^Karasuno\s+vs\s+/i, '')
    .replace(/\s+(High|Academy)$/i, '')
    .trim();
}

function subscribeFinePointer(callback) {
  if (typeof window === 'undefined' || !window.matchMedia) return () => {};
  const mql = window.matchMedia('(hover: hover) and (pointer: fine)');
  mql.addEventListener('change', callback);
  return () => mql.removeEventListener('change', callback);
}

function getFinePointerSnapshot() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
}

function getFinePointerServerSnapshot() {
  return false;
}

export default function Rivalries() {
  const total = RIVALRIES.length;
  const prefersReducedMotion = usePrefersReducedMotion();
  const hasFinePointer = useSyncExternalStore(
    subscribeFinePointer,
    getFinePointerSnapshot,
    getFinePointerServerSnapshot
  );

  // `selectedIndex`: immediate UI state for switcher tabs / keyboard focus feedback.
  // `displayIndex`: committed stage content (swapped strictly at curtain peak coverage).
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [displayIndex, setDisplayIndex] = useState(0);
  const [curtainTrigger, setCurtainTrigger] = useState(0);
  const [incomingId, setIncomingId] = useState(RIVALRIES[0]?.id || '');
  const [imgErrors, setImgErrors] = useState({});
  const [isTransitioning, setIsTransitioning] = useState(false);

  const pendingIndexRef = useRef(0);
  const tabRefs = useRef([]);
  const stageContainerRef = useRef(null);
  const reduceFadeTimerRef = useRef(null);

  const displayRivalry = RIVALRIES[displayIndex] || RIVALRIES[0];
  const selectedRivalry = RIVALRIES[selectedIndex] || RIVALRIES[0];
  const activeTheme = getRivalTheme(displayRivalry?.id);
  const incomingTheme = getRivalTheme(incomingId || selectedRivalry?.id);
  const activeProfile = RIVAL_PROFILE_MAP[displayRivalry?.id] || {
    descriptor: 'Defining national-stage clash',
    jpMotif: '飛べ',
    motifStyle: 'connect',
  };

  const schoolLabels = useMemo(
    () => RIVALRIES.map((item) => deriveSchoolLabel(item)),
    []
  );

  // Layer 1 — Desktop fine-pointer 2.5D parallax (motion values avoid React re-renders)
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 180, damping: 24, mass: 0.4 });
  const smoothY = useSpring(pointerY, { stiffness: 180, damping: 24, mass: 0.4 });

  const artRotateY = useTransform(smoothX, [-0.5, 0.5], [-3.2, 3.2]);
  const artRotateX = useTransform(smoothY, [-0.5, 0.5], [2.6, -2.6]);
  const artShiftX = useTransform(smoothX, [-0.5, 0.5], [-8, 8]);
  const artShiftY = useTransform(smoothY, [-0.5, 0.5], [-6, 6]);

  const enablePointerTilt = hasFinePointer && !prefersReducedMotion;

  const resetPointerTilt = useCallback(() => {
    pointerX.set(0);
    pointerY.set(0);
  }, [pointerX, pointerY]);

  const handleStagePointerMove = useCallback(
    (e) => {
      if (!enablePointerTilt || !stageContainerRef.current) return;
      const rect = stageContainerRef.current.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = Math.max(-0.5, Math.min(0.5, (e.clientX - rect.left) / rect.width - 0.5));
      const ny = Math.max(-0.5, Math.min(0.5, (e.clientY - rect.top) / rect.height - 0.5));
      pointerX.set(nx);
      pointerY.set(ny);
    },
    [enablePointerTilt, pointerX, pointerY]
  );

  useEffect(() => {
    if (!enablePointerTilt) resetPointerTilt();
  }, [enablePointerTilt, resetPointerTilt]);

  useEffect(() => {
    return () => {
      if (reduceFadeTimerRef.current !== null) {
        window.clearTimeout(reduceFadeTimerRef.current);
      }
    };
  }, []);

  const commitPendingRivalry = useCallback(() => {
    setDisplayIndex(pendingIndexRef.current);
  }, []);

  const handleCurtainComplete = useCallback(() => {
    setIsTransitioning(false);
  }, []);

  const selectRivalry = useCallback(
    (rawIndex, { focusTab = false } = {}) => {
      if (total <= 0) return;
      const nextIndex = ((rawIndex % total) + total) % total;

      if (focusTab) {
        tabRefs.current[nextIndex]?.focus();
      }

      if (nextIndex === pendingIndexRef.current && nextIndex === selectedIndex) {
        return;
      }

      pendingIndexRef.current = nextIndex;
      setSelectedIndex(nextIndex);
      setIncomingId(RIVALRIES[nextIndex].id);
      resetPointerTilt();

      if (prefersReducedMotion) {
        if (reduceFadeTimerRef.current !== null) {
          window.clearTimeout(reduceFadeTimerRef.current);
        }
        setDisplayIndex(nextIndex);
        setIsTransitioning(true);
        reduceFadeTimerRef.current = window.setTimeout(() => {
          setIsTransitioning(false);
          reduceFadeTimerRef.current = null;
        }, 160);
        return;
      }

      setIsTransitioning(true);
      setCurtainTrigger((prev) => prev + 1);
    },
    [total, selectedIndex, prefersReducedMotion, resetPointerTilt]
  );

  const handleKeyDown = useCallback(
    (e) => {
      const target = e.target;
      const isInTabs = target?.getAttribute?.('role') === 'tab';

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        selectRivalry(selectedIndex + 1, { focusTab: isInTabs });
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        selectRivalry(selectedIndex - 1, { focusTab: isInTabs });
      } else if (e.key === 'Home' && isInTabs) {
        e.preventDefault();
        selectRivalry(0, { focusTab: true });
      } else if (e.key === 'End' && isInTabs) {
        e.preventDefault();
        selectRivalry(total - 1, { focusTab: true });
      }
    },
    [selectedIndex, total, selectRivalry]
  );

  const handleImageError = useCallback((id) => {
    setImgErrors((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  }, []);

  if (!displayRivalry) return null;

  const activeNumber = String(selectedIndex + 1).padStart(2, '0');
  const displayNumber = String(displayIndex + 1).padStart(2, '0');
  const totalLabel = String(total).padStart(2, '0');
  const watermarkLabel = (schoolLabels[displayIndex] || '').toUpperCase();
  const hasImgError = Boolean(imgErrors[displayRivalry.id]);

  const stageThemeVars = {
    '--stage-accent': activeTheme.accent,
    '--stage-text': activeTheme.text,
    '--stage-soft': activeTheme.soft,
    '--stage-glow': activeTheme.glow,
    '--stage-orb-1': activeTheme.orb1,
    '--stage-orb-2': activeTheme.orb2,
    '--stage-orb-3': activeTheme.orb3,
    '--stage-rim': activeTheme.rim,
    '--stage-curtain': incomingTheme.curtain,
    '--stage-curtain-alt': incomingTheme.curtainAlt,
  };

  return (
    <section
      id="rivalries"
      className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 paper-canvas-alt relative theme-border-b overflow-x-clip"
    >
      <div className="max-w-7xl mx-auto relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-14 px-2">
          <div
            aria-hidden="true"
            className="flex items-center justify-center gap-3 mb-4"
          >
            <span className="w-8 h-px bg-[var(--border-strong)]" />
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-primary)]" />
            <span className="font-jp text-[11px] text-[var(--text-muted)] tracking-[0.12em]">
              好敵手
            </span>
            <span className="w-8 h-px bg-[var(--border-strong)]" />
          </div>

          <ScrollReveal
            variant="eyebrow"
            className="flex items-center justify-center gap-2 text-xs font-medium text-[var(--text-muted)] mb-4"
          >
            <span className="font-mono text-[var(--accent-primary)]">03</span>
            <span aria-hidden="true">·</span>
            <span>Matchups</span>
            <span aria-hidden="true">·</span>
            <span>Across the Net</span>
          </ScrollReveal>

          <HeadingReveal
            as="h2"
            primaryText="Epic"
            accentText="rivalries"
            className="font-display text-[clamp(2.4rem,5.5vw,4.5rem)] leading-[0.98] text-[var(--text-primary)] mb-5"
          />

          <LeadTextReveal
            text="Volleyball is fought across the net. Explore the legendary school rivalries that forged Karasuno's path to the national stage."
            className="text-[var(--text-secondary)] text-base sm:text-lg leading-[1.65] max-w-[58ch] mx-auto"
          />
        </div>

        {/* Bounded 4-Layer Spatial Rivalry Stage */}
        <ScrollReveal variant="scale-up" delay={0.04}>
          <div
            ref={stageContainerRef}
            tabIndex={0}
            role="region"
            aria-roledescription="interactive showcase"
            aria-label={`Rivalry stage: ${selectedRivalry.title} (${activeNumber} of ${totalLabel}). Use left and right arrow keys to switch rivalries.`}
            style={stageThemeVars}
            onKeyDown={handleKeyDown}
            onPointerMove={handleStagePointerMove}
            onPointerLeave={resetPointerTilt}
            className="rivalry-stage-shell relative rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--stage-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-canvas-alt)]"
          >
            {/* Screen-reader announcement for rival switches */}
            <div className="sr-only" aria-live="polite" aria-atomic="true">
              {`Showing rivalry ${activeNumber} of ${totalLabel}: ${selectedRivalry.title}`}
            </div>

            {/* Faint rival-tinted top ambient sheen along the stage edge */}
            <div
              aria-hidden="true"
              className="rivalry-stage-sheen pointer-events-none absolute top-0 inset-x-0 h-[1px] z-40"
            />

            {/* Layer 3 (Top HUD Bar — persistent above wave sweep for instant rapid clicks) */}
            <div className="relative z-30 flex items-center justify-between gap-4 px-4 py-3.5 sm:px-7 sm:py-4 border-b border-[var(--border-subtle)] bg-[var(--bg-card)]/90 backdrop-blur-sm">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs min-w-0">
                <span
                  className="font-mono font-semibold tabular-nums shrink-0 transition-colors duration-300"
                  style={{ color: 'var(--stage-text)' }}
                >
                  {activeNumber} / {totalLabel}
                </span>
                <span aria-hidden="true" className="text-[var(--text-muted)] shrink-0">
                  ·
                </span>
                <span className="text-[var(--text-secondary)] font-medium truncate">
                  {selectedRivalry.schools}
                </span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => selectRivalry(selectedIndex - 1)}
                  aria-label="Previous rivalry"
                  className="w-10 h-10 sm:w-11 sm:h-11 rounded-full theme-control inline-flex items-center justify-center active:scale-95 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--stage-accent)]"
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => selectRivalry(selectedIndex + 1)}
                  aria-label="Next rivalry"
                  className="w-10 h-10 sm:w-11 sm:h-11 rounded-full theme-control inline-flex items-center justify-center active:scale-95 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--stage-accent)]"
                >
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Swept Stage Viewport — Layers 0, 1, editorial copy, and Layer 2 Wave Curtain */}
            <div className="relative overflow-hidden isolate">
              {/* Layer 0 — Animated Multi-Orb Ambient Blurred Atmosphere + School Watermark */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none"
              >
                <div className="rivalry-stage-glow absolute inset-0" />

                <div
                  key={`ambient-${displayRivalry.id}`}
                  className="rivalry-ambient-layer absolute inset-0 overflow-hidden"
                >
                  <span className="rivalry-orb rivalry-orb-primary" />
                  <span className="rivalry-orb rivalry-orb-secondary" />
                  <span className="rivalry-orb rivalry-orb-tertiary" />
                </div>

                <div className="absolute inset-0">
                  <RivalMotifGeometry motifStyle={activeProfile.motifStyle} />
                </div>

                <div className="absolute inset-0 flex items-center justify-center">
                  <DepthLayer offset={38} axis="x">
                    <span className="rivalry-watermark font-display uppercase whitespace-nowrap text-[clamp(4.25rem,17vw,14rem)] leading-none tracking-[-0.05em]">
                      {watermarkLabel}
                    </span>
                  </DepthLayer>
                </div>
              </div>

              {/* Layer 1 + Editorial Content Plate (cleanly masked behind z-20 curtain at peak hold) */}
              <motion.div
                key={displayRivalry.id}
                id={`rivalry-panel-${displayRivalry.id}`}
                role="tabpanel"
                aria-labelledby={`rivalry-tab-${displayRivalry.id}`}
                initial={
                  prefersReducedMotion
                    ? { opacity: 0.15 }
                    : { opacity: 0.92, y: 18, scale: 0.982 }
                }
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{
                  duration: prefersReducedMotion ? 0.15 : 0.68,
                  delay: prefersReducedMotion ? 0 : 0.1,
                  ease: MOTION_TOKENS.ease.editorial,
                }}
                className="relative z-10 p-4 sm:p-7 lg:p-10 xl:p-12"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-10 xl:gap-12 items-center">
                  {/* Layer 1 — Midground Artwork with Desktop 2.5D Pointer Parallax */}
                  <div
                    className="lg:col-span-7"
                    style={enablePointerTilt ? { perspective: '1100px' } : undefined}
                  >
                    <motion.div
                      style={
                        enablePointerTilt
                          ? {
                              rotateX: artRotateX,
                              rotateY: artRotateY,
                              x: artShiftX,
                              y: artShiftY,
                              transformStyle: 'preserve-3d',
                              willChange: 'transform',
                            }
                          : undefined
                      }
                      className="relative w-full aspect-[1662/930] rounded-xl overflow-hidden bg-[var(--bg-media)] shadow-[var(--shadow-card)] border border-[var(--border-subtle)]"
                    >
                      <span
                        aria-hidden="true"
                        style={{ backgroundColor: 'var(--stage-accent)' }}
                        className="pointer-events-none absolute top-0 left-0 w-24 h-[2px] z-20 opacity-85"
                      />
                      {!hasImgError ? (
                        <DecodedImage
                          src={displayRivalry.image}
                          alt={`${displayRivalry.title} — ${displayRivalry.subtitle}`}
                          className="w-full h-full object-contain object-center block select-none"
                          onError={() => handleImageError(displayRivalry.id)}
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[var(--bg-media)] text-[#F4F1EA]">
                          <Feather
                            className="w-6 h-6 mb-2"
                            style={{ color: 'var(--stage-text)' }}
                            aria-hidden="true"
                          />
                          <span className="font-display text-2xl sm:text-3xl">
                            {displayRivalry.title}
                          </span>
                        </div>
                      )}
                    </motion.div>
                  </div>

                  {/* Foreground Editorial Copy Plate */}
                  <div className="lg:col-span-5 flex flex-col justify-center">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-medium mb-3">
                      <span
                        className="font-mono font-semibold tabular-nums"
                        style={{ color: 'var(--stage-text)' }}
                      >
                        Match {displayNumber}
                      </span>
                      <span aria-hidden="true" className="text-[var(--text-muted)]">
                        ·
                      </span>
                      <span className="text-[var(--text-muted)]">
                        {schoolLabels[displayIndex]}
                      </span>
                      <span aria-hidden="true" className="text-[var(--text-muted)]">
                        ·
                      </span>
                      <span className="font-jp text-[var(--text-muted)]">
                        {activeProfile.jpMotif}
                      </span>
                    </div>

                    <h3 className="font-display text-[clamp(1.75rem,3.1vw,2.65rem)] leading-[1.03] text-[var(--text-primary)] mb-2 text-balance">
                      {displayRivalry.title}
                    </h3>

                    <p
                      className="font-serif-accent text-base sm:text-lg leading-snug mb-3.5 transition-colors duration-300"
                      style={{ color: 'var(--stage-text)' }}
                    >
                      {displayRivalry.subtitle}
                    </p>

                    <div
                      style={{
                        backgroundColor: 'var(--stage-soft)',
                        borderColor: 'var(--stage-rim)',
                        color: 'var(--stage-text)',
                      }}
                      className="inline-flex items-center gap-2 self-start px-3 py-1 rounded-full border text-[11px] sm:text-xs font-mono font-medium mb-4"
                    >
                      <span
                        aria-hidden="true"
                        style={{ backgroundColor: 'var(--stage-accent)' }}
                        className="w-1.5 h-1.5 rounded-full shrink-0"
                      />
                      <span>{activeProfile.descriptor}</span>
                    </div>

                    <p className="text-[var(--text-secondary)] text-[14px] sm:text-[15px] leading-[1.68] max-w-[46ch] mb-5">
                      {displayRivalry.description}
                    </p>

                    <div
                      style={{
                        borderColor: 'var(--stage-accent)',
                        backgroundColor: 'var(--stage-soft)',
                      }}
                      className="pl-3.5 pr-3.5 py-3 rounded-r-xl border-l-2"
                    >
                      <div
                        className="font-mono text-[10px] uppercase tracking-[0.09em] font-semibold mb-1"
                        style={{ color: 'var(--stage-text)' }}
                      >
                        Key Match Moment
                      </div>
                      <p className="text-[13px] sm:text-sm text-[var(--text-primary)] leading-[1.6] max-w-[46ch]">
                        {displayRivalry.keyMoment}
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Layer 2 — Full-Bleed Animated SVG Wave / Curtain Transition (~1.18s deliberate sweep) */}
              <StageCurtain
                triggerId={curtainTrigger}
                color={incomingTheme.curtain}
                secondaryColor={incomingTheme.curtainAlt}
                durationMs={1180}
                onMidpoint={commitPendingRivalry}
                onComplete={handleCurtainComplete}
                className="z-20"
              />
            </div>

            {/* Layer 3 (Bottom Interactive Switcher HUD — horizontally scrollable on mobile) */}
            <div
              className="relative z-30 border-t border-[var(--border-subtle)] bg-[var(--bg-card)]/95 backdrop-blur-sm"
              data-transitioning={isTransitioning ? 'true' : 'false'}
            >
              <div
                role="tablist"
                aria-label="Select a rivalry matchup"
                className="flex items-stretch overflow-x-auto no-scrollbar"
              >
                {RIVALRIES.map((rivalry, idx) => {
                  const isActive = idx === selectedIndex;
                  const tabTheme = getRivalTheme(rivalry.id);
                  const num = String(idx + 1).padStart(2, '0');
                  const school = schoolLabels[idx];

                  return (
                    <button
                      key={rivalry.id}
                      id={`rivalry-tab-${rivalry.id}`}
                      ref={(el) => {
                        tabRefs.current[idx] = el;
                      }}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-controls={`rivalry-panel-${rivalry.id}`}
                      tabIndex={isActive ? 0 : -1}
                      onClick={() => selectRivalry(idx)}
                      className={`group relative flex-1 min-w-[144px] sm:min-w-[160px] min-h-[52px] px-4 sm:px-5 py-3 flex items-center justify-center gap-2 text-xs sm:text-[13px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--stage-accent)] ${
                        isActive
                          ? 'text-[var(--text-primary)] font-semibold'
                          : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                      }`}
                      style={
                        isActive
                          ? { backgroundColor: tabTheme.soft }
                          : undefined
                      }
                    >
                      <span
                        className="font-mono text-[11px] tabular-nums transition-colors duration-150"
                        style={
                          isActive
                            ? { color: tabTheme.text }
                            : undefined
                        }
                      >
                        {num}
                      </span>
                      <span className="truncate">{school}</span>

                      {isActive &&
                        (prefersReducedMotion ? (
                          <span
                            aria-hidden="true"
                            className="absolute bottom-0 inset-x-0 h-[2px]"
                            style={{ backgroundColor: tabTheme.accent }}
                          />
                        ) : (
                          <motion.span
                            layoutId="rivalry-tab-indicator"
                            transition={{
                              type: 'spring',
                              stiffness: 420,
                              damping: 36,
                            }}
                            aria-hidden="true"
                            className="absolute bottom-0 inset-x-0 h-[2px]"
                            style={{ backgroundColor: tabTheme.accent }}
                          />
                        ))}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
