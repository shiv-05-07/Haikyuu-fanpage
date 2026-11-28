'use client';

import {
  useState,
  useEffect,
  useRef,
  useCallback,
  useMemo,
  useSyncExternalStore,
} from 'react';
import { CHARACTERS } from '@/data/haikyuuData';
import InfiniteMenu from './InfiniteMenu';
import {
  ScrollReveal,
  HeadingReveal,
  LeadTextReveal,
  usePrefersReducedMotion,
} from './MotionSystem';

/**
 * Explicit Interaction States (Section 6):
 *
 * - EXPLORING:            Sphere exploration mode (progress = 0). Hinata's preview is in focus initially.
 * - CHARACTER_SETTLING:   Sphere rotation has stopped on a character; verifying genuine settle & image readiness.
 * - REVEALING_ARTWORK:    Progress animates continuously from current p -> 1 (Preview expands -> Artwork emerges via rectangular mask).
 * - ARTWORK_ACTIVE:       Complete expanded 3:4 character poster is fully visible (progress = 1).
 * - REVERSING_TO_PREVIEW: Progress animates continuously from current p -> 0 (Artwork mask contracts -> Preview revealed underneath -> Folds back into sphere).
 */
const ARCHIVE_STATES = {
  EXPLORING: 'EXPLORING',
  CHARACTER_SETTLING: 'CHARACTER_SETTLING',
  REVEALING_ARTWORK: 'REVEALING_ARTWORK',
  ARTWORK_ACTIVE: 'ARTWORK_ACTIVE',
  REVERSING_TO_PREVIEW: 'REVERSING_TO_PREVIEW',
};

// Shoyo Hinata ("hinatapreview.png") is the canonical default active character
const DEFAULT_CHARACTER_ID = 'hinata';
const DEFAULT_CHARACTER_INDEX = Math.max(
  0,
  CHARACTERS.findIndex((c) => c.id === DEFAULT_CHARACTER_ID)
);
const DEFAULT_CHARACTER =
  CHARACTERS[DEFAULT_CHARACTER_INDEX] || CHARACTERS[0] || null;

// Canonical artwork aspect ratio (all 16 artwork PNGs are 1086x1448 = 0.75, 3:4 vertical posters)
const ARTWORK_ASPECT_RATIO = 1086 / 1448;

// Full 0 -> 1 forward duration and 1 -> 0 reverse duration (scaled proportionally when interrupted mid-way)
const FORWARD_DURATION_DESKTOP_MS = 780;
const FORWARD_DURATION_MOBILE_MS = 700;
const REVERSE_DURATION_DESKTOP_MS = 560;
const REVERSE_DURATION_MOBILE_MS = 500;

const clamp = (val, min, max) => Math.min(max, Math.max(min, val));

const smoothstep = (edge0, edge1, x) => {
  const t = clamp((x - edge0) / Math.max(0.0001, edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
};

// Smooth organic easing curves for time -> progress interpolation
const easeOutQuint = (t) => 1 - Math.pow(1 - t, 4.2);
const easeInOutCubic = (t) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

/**
 * Module-level deduplicated image readiness cache.
 * Guarantees both preview and artwork images are loaded and decoded before a character
 * becomes visually active in the transition layer, preventing black or empty frames.
 */
const imageLoadPromises = new Map();
const imageReadyUrls = new Set();

function preloadSingleImage(url) {
  if (!url || typeof window === 'undefined') {
    return Promise.resolve(false);
  }
  if (imageReadyUrls.has(url)) {
    return Promise.resolve(true);
  }
  const existing = imageLoadPromises.get(url);
  if (existing) {
    return existing;
  }

  const promise = new Promise((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    const finalize = (ok) => {
      if (ok) {
        imageReadyUrls.add(url);
      }
      resolve(ok);
    };
    img.onload = () => {
      if (typeof img.decode === 'function') {
        img
          .decode()
          .then(() => finalize(true))
          .catch(() => finalize(true));
      } else {
        finalize(true);
      }
    };
    img.onerror = () => finalize(false);
    img.src = url;
  });

  imageLoadPromises.set(url, promise);
  return promise;
}

function preloadCharacterAssets(character) {
  if (!character) return Promise.resolve(false);
  return Promise.all([
    preloadSingleImage(character.previewImage),
    preloadSingleImage(character.artworkImage),
  ]).then(([prevOk, artOk]) => Boolean(prevOk && artOk));
}

function isCharacterPairReady(character) {
  if (!character) return false;
  return (
    imageReadyUrls.has(character.previewImage) &&
    imageReadyUrls.has(character.artworkImage)
  );
}

function preloadCharacterWithNeighbors(index) {
  if (!CHARACTERS.length) return;
  const total = CHARACTERS.length;
  const norm = ((index % total) + total) % total;
  const prev = (norm - 1 + total) % total;
  const next = (norm + 1) % total;
  preloadCharacterAssets(CHARACTERS[norm]);
  preloadCharacterAssets(CHARACTERS[prev]);
  preloadCharacterAssets(CHARACTERS[next]);
}

function subscribeTheme(callback) {
  if (typeof window === 'undefined') return () => {};
  const mql = window.matchMedia('(prefers-color-scheme: dark)');
  window.addEventListener('haikyuu-theme-change', callback);
  window.addEventListener('storage', callback);
  mql.addEventListener('change', callback);
  return () => {
    window.removeEventListener('haikyuu-theme-change', callback);
    window.removeEventListener('storage', callback);
    mql.removeEventListener('change', callback);
  };
}

function getThemeSnapshot() {
  if (typeof window === 'undefined') return false;
  if (document.documentElement.classList.contains('dark')) return true;
  const stored = localStorage.getItem('haikyuu_theme');
  if (stored === 'dark' || stored === 'light') {
    return stored === 'dark';
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

function getThemeServerSnapshot() {
  return false;
}

function subscribeMobile(callback) {
  if (typeof window === 'undefined' || !window.matchMedia) return () => {};
  const mql = window.matchMedia('(max-width: 767px)');
  mql.addEventListener('change', callback);
  return () => mql.removeEventListener('change', callback);
}

function getMobileSnapshot() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(max-width: 767px)').matches;
}

function getMobileServerSnapshot() {
  return false;
}

export default function CharacterArchive() {
  const prefersReducedMotion = usePrefersReducedMotion();
  const isDark = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getThemeServerSnapshot
  );
  const isMobile = useSyncExternalStore(
    subscribeMobile,
    getMobileSnapshot,
    getMobileServerSnapshot
  );

  // Explicit 5-State Interaction Model initialized to EXPLORING with Shoyo Hinata in foreground focus
  const [presentationState, setPresentationState] = useState(
    ARCHIVE_STATES.EXPLORING
  );
  const [activeCharacterIndex, setActiveCharacterIndex] = useState(
    DEFAULT_CHARACTER_INDEX
  );
  const [activeCharacterId, setActiveCharacterId] = useState(
    DEFAULT_CHARACTER?.id || DEFAULT_CHARACTER_ID
  );
  // displayedCharacter is locked for the transition layer and only updated at progress === 0 after assets are ready
  const [displayedCharacter, setDisplayedCharacter] =
    useState(DEFAULT_CHARACTER);
  const [isMoving, setIsMoving] = useState(false);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  // DOM & Engine Refs
  const infiniteMenuRef = useRef(null);
  const stageContainerRef = useRef(null);
  const sphereWrapperRef = useRef(null);
  const transitionRootRef = useRef(null);
  const backdropRef = useRef(null);
  const windowFrameRef = useRef(null);
  const previewLayerRef = useRef(null);
  const artworkLayerRef = useRef(null);
  const windowBorderRef = useRef(null);

  // Single Source of Truth for Transition Progress: 0 = sphere preview, 1 = complete expanded artwork
  const progressRef = useRef(0);
  const animRafRef = useRef(0);
  const animStartProgressRef = useRef(0);
  const animTargetProgressRef = useRef(0);
  const animStartTimeRef = useRef(0);
  const animDurationRef = useRef(FORWARD_DURATION_DESKTOP_MS);

  // Cached stage & foreground tile geometry (updated on resize / settle, never queried with getBoundingClientRect inside RAF)
  const geometryRef = useRef({
    stageW: 960,
    stageH: 680,
    tileD: 256,
    posterW: 480,
    posterH: 640,
  });

  // Synchronized Interaction State Refs
  const presentationStateRef = useRef(ARCHIVE_STATES.EXPLORING);
  const activeCharacterIdRef = useRef(
    DEFAULT_CHARACTER?.id || DEFAULT_CHARACTER_ID
  );
  const displayedCharacterRef = useRef(DEFAULT_CHARACTER);
  const latestSettledCharRef = useRef(DEFAULT_CHARACTER);
  const latestSettledIndexRef = useRef(DEFAULT_CHARACTER_INDEX);
  const hasUserInteractedRef = useRef(false);
  const isMovingRef = useRef(false);
  const lastRevealedSessionCharIdRef = useRef(null);
  const settleTimerRef = useRef(null);
  const operationIdRef = useRef(0);
  const wheelCooldownRef = useRef(0);

  const artworkDragRef = useRef({
    active: false,
    pointerId: -1,
    pointerType: 'mouse',
    startX: 0,
    startY: 0,
    routedToSphere: false,
  });

  const sphereItems = useMemo(() => CHARACTERS, []);

  const updatePresentationState = useCallback((nextState) => {
    presentationStateRef.current = nextState;
    setPresentationState(nextState);
  }, []);

  /**
   * Measure stage & foreground sphere tile dimensions outside the animation loop
   */
  const updateStageGeometry = useCallback(() => {
    const stageEl = stageContainerRef.current;
    const stageW = stageEl ? Math.max(280, stageEl.clientWidth) : 960;
    const stageH = stageEl ? Math.max(360, stageEl.clientHeight) : 680;

    const padX = isMobile ? 14 : 28;
    const padY = isMobile ? 16 : 28;
    const availW = Math.max(220, stageW - padX * 2);
    const availH = Math.max(280, stageH - padY * 2);

    const posterH = Math.round(
      Math.min(availH, availW / ARTWORK_ASPECT_RATIO)
    );
    const posterW = Math.round(posterH * ARTWORK_ASPECT_RATIO);

    const rawTileD =
      infiniteMenuRef.current?.getFrontTileDiameter?.() ||
      (isMobile ? 204 : 260);
    const tileD = Math.round(
      clamp(
        rawTileD,
        148,
        Math.min(posterW * 0.86, posterH * 0.66)
      )
    );

    geometryRef.current = {
      stageW,
      stageH,
      tileD,
      posterW,
      posterH,
    };
  }, [isMobile]);

  /**
   * Pure deterministic visual derivation from progress p ∈ [0, 1].
   *
   * p = 0.00 : Original sphere preview tile (1:1 rounded square).
   * p = 0.25 : Preview window expanding outward; artwork beginning to emerge from within preview bounds.
   * p = 0.50 : Window expanding toward 3:4 poster; artwork partially unfolded over persistent preview base.
   * p = 0.75 : Artwork nearly complete; preview base layer gently dissolving beneath opaque artwork.
   * p = 1.00 : Complete expanded 3:4 character poster is the only visible image.
   */
  const applyProgressToDOM = useCallback((rawP) => {
    const p = clamp(rawP, 0, 1);
    progressRef.current = p;

    const stageEl = stageContainerRef.current;
    if (stageEl) {
      stageEl.setAttribute('data-transition-progress', p.toFixed(3));
    }

    const { tileD, posterW, posterH } = geometryRef.current;

    // 1. SPHERE WRAPPER: Remains 100% opaque while preview window locks on (p < 0.14),
    // then yields smoothly while the expanding window covers the stage.
    const sphereEl = sphereWrapperRef.current;
    if (sphereEl) {
      const sphereFade = smoothstep(0.14, 0.82, p);
      const sphereOpacity = 1 - sphereFade;
      const sphereScale = 1 - 0.035 * sphereFade;
      sphereEl.style.opacity = sphereOpacity.toFixed(4);
      sphereEl.style.transform = `scale(${sphereScale.toFixed(4)})`;
    }

    // 2. TRANSITION ROOT & STAGE BACKDROP VEIL
    const rootEl = transitionRootRef.current;
    if (rootEl) {
      if (p <= 0.001) {
        rootEl.style.opacity = '0';
        rootEl.style.visibility = 'hidden';
      } else {
        // Quick handoff opacity at the very start/end of p (0.001 -> 0.05) so the 1:1 preview tile sits seamlessly over the sphere tile
        const rootAlpha = smoothstep(0.0, 0.045, p);
        rootEl.style.opacity = rootAlpha.toFixed(4);
        rootEl.style.visibility = 'visible';
      }
    }

    const backdropEl = backdropRef.current;
    if (backdropEl) {
      const backdropAlpha = smoothstep(0.06, 0.72, p);
      backdropEl.style.opacity = backdropAlpha.toFixed(4);
    }

    // 3. MORPHING WINDOW FRAME (1:1 Rounded Square Tile at p=0 -> 3:4 Poster Frame at p=1)
    // Uses clip-path: inset(...) on the fixed posterW x posterH frame to avoid layout reflows.
    const maxInsetX = Math.max(0, (posterW - tileD) / 2);
    const maxInsetY = Math.max(0, (posterH - tileD) / 2);
    const startRadius = Math.round(tileD * 0.12); // Matches InfiniteMenu tile roundness (0.12)
    const endRadius = 12;

    const windowExpand = smoothstep(0.02, 0.94, p);
    const curInsetX = maxInsetX * (1 - windowExpand);
    const curInsetY = maxInsetY * (1 - windowExpand);
    const curRadius = startRadius + (endRadius - startRadius) * windowExpand;

    const windowEl = windowFrameRef.current;
    if (windowEl) {
      windowEl.style.width = `${posterW}px`;
      windowEl.style.height = `${posterH}px`;
      windowEl.style.clipPath = `inset(${curInsetY.toFixed(2)}px ${curInsetX.toFixed(2)}px ${curInsetY.toFixed(2)}px ${curInsetX.toFixed(2)}px round ${curRadius.toFixed(2)}px)`;
    }

    // 4. PERSISTENT PREVIEW BASE LAYER (character.previewImage)
    // Starts at exact 1:1 tileD size (scale = 1, opacity = 1).
    // Expands smoothly with the window so the preview never leaves empty gaps inside the expanding window.
    // Stays 100% opaque (opacity = 1) until p = 0.68 (after the artwork layer above is 100% opaque and covering it),
    // guaranteeing combined alpha = 1.0 at all times and preventing any dark/black frame bleed-through.
    const previewEl = previewLayerRef.current;
    if (previewEl) {
      const visW = posterW - 2 * curInsetX;
      const visH = posterH - 2 * curInsetY;
      const coverScale = Math.max(visW, visH) / Math.max(1, tileD);
      const previewScale =
        1 + (coverScale - 1) * smoothstep(0.0, 0.88, p);
      const previewOpacity = 1 - smoothstep(0.68, 0.96, p);

      previewEl.style.width = `${tileD}px`;
      previewEl.style.height = `${tileD}px`;
      previewEl.style.opacity = previewOpacity.toFixed(4);
      previewEl.style.transform = `scale(${previewScale.toFixed(4)})`;
    }

    // 5. EXPANDED ARTWORK REVEAL LAYER (character.artworkImage)
    // Progressively emerges from within the preview's visual boundaries via a rectangular reveal mask.
    // Reaches 100% opacity inside its mask by p = 0.30 while the mask expands outward from the portrait core
    // to the full 3:4 poster bounds (and contracts smoothly back into the preview in reverse).
    const artworkEl = artworkLayerRef.current;
    if (artworkEl) {
      const revealProgress = smoothstep(0.08, 0.98, p);
      const easeX = 1 - Math.pow(1 - revealProgress, 1.35);
      const easeTop = 1 - Math.pow(1 - revealProgress, 1.45);
      const easeBottom = 1 - Math.pow(1 - revealProgress, 1.2);

      // Start the inner artwork mask slightly inside the expanding preview window's upper-center portrait area
      const startMaskX = maxInsetX + tileD * 0.11;
      const startMaskTop = maxInsetY + tileD * 0.08;
      const startMaskBottom = maxInsetY + tileD * 0.18;
      const startMaskRadius = Math.round(tileD * 0.1);

      const artInsetX = Math.max(curInsetX, startMaskX * (1 - easeX));
      const artInsetTop = Math.max(curInsetY, startMaskTop * (1 - easeTop));
      const artInsetBottom = Math.max(
        curInsetY,
        startMaskBottom * (1 - easeBottom)
      );
      const artRadius =
        startMaskRadius + (endRadius - startMaskRadius) * revealProgress;

      // Artwork opacity ramps to 1.0 quickly inside the small starting window so the rest of the transition
      // is a pure progressive spatial reveal over the 100%-opaque preview base layer.
      const artworkOpacity = smoothstep(0.06, 0.28, p);
      const artworkScale = 0.88 + 0.12 * smoothstep(0.04, 1.0, p);

      artworkEl.style.opacity = artworkOpacity.toFixed(4);
      artworkEl.style.transform = `scale(${artworkScale.toFixed(4)})`;
      artworkEl.style.clipPath = `inset(${artInsetTop.toFixed(2)}px ${artInsetX.toFixed(2)}px ${artInsetBottom.toFixed(2)}px ${artInsetX.toFixed(2)}px round ${artRadius.toFixed(2)}px)`;
    }

    // 6. SUBTLE EDITORIAL WINDOW FRAME BORDER (Traces the expanding/contracting window boundary)
    const borderEl = windowBorderRef.current;
    if (borderEl) {
      const borderIn = smoothstep(0.03, 0.18, p);
      const borderOut = 1 - smoothstep(0.84, 0.99, p);
      const borderAlpha = borderIn * borderOut * 0.65;

      borderEl.style.top = `${curInsetY.toFixed(2)}px`;
      borderEl.style.bottom = `${curInsetY.toFixed(2)}px`;
      borderEl.style.left = `${curInsetX.toFixed(2)}px`;
      borderEl.style.right = `${curInsetX.toFixed(2)}px`;
      borderEl.style.borderRadius = `${curRadius.toFixed(2)}px`;
      borderEl.style.opacity = borderAlpha.toFixed(4);
    }
  }, []);

  const stopProgressAnimation = useCallback(() => {
    if (animRafRef.current) {
      window.cancelAnimationFrame(animRafRef.current);
      animRafRef.current = 0;
    }
  }, []);

  const clearSettleTimer = useCallback(() => {
    if (settleTimerRef.current) {
      window.clearTimeout(settleTimerRef.current);
      settleTimerRef.current = null;
    }
  }, []);

  /**
   * Unified Progress Animator:
   * Smoothly animates progressRef.current from its CURRENT value to targetP (0 or 1).
   * Interruptible at any point without visual jumps.
   */
  const animateProgressTo = useCallback(
    (targetP, onComplete) => {
      stopProgressAnimation();
      updateStageGeometry();

      const startP = progressRef.current;
      const clampedTarget = clamp(targetP, 0, 1);
      const delta = Math.abs(clampedTarget - startP);

      if (prefersReducedMotion || delta < 0.002) {
        applyProgressToDOM(clampedTarget);
        onComplete?.();
        return;
      }

      const isForward = clampedTarget > startP;
      const fullDuration = isForward
        ? isMobile
          ? FORWARD_DURATION_MOBILE_MS
          : FORWARD_DURATION_DESKTOP_MS
        : isMobile
          ? REVERSE_DURATION_MOBILE_MS
          : REVERSE_DURATION_DESKTOP_MS;

      // Scale duration proportionally to remaining distance so mid-transition reversals move at natural velocity
      const duration = Math.max(180, Math.round(fullDuration * Math.pow(delta, 0.85)));

      animStartProgressRef.current = startP;
      animTargetProgressRef.current = clampedTarget;
      animDurationRef.current = duration;
      animStartTimeRef.current = performance.now();

      const step = (now) => {
        const elapsed = now - animStartTimeRef.current;
        const t = clamp(elapsed / animDurationRef.current, 0, 1);
        const eased = isForward ? easeOutQuint(t) : easeInOutCubic(t);
        const currentP =
          animStartProgressRef.current +
          (animTargetProgressRef.current - animStartProgressRef.current) *
            eased;

        applyProgressToDOM(currentP);

        if (t < 1) {
          animRafRef.current = window.requestAnimationFrame(step);
        } else {
          animRafRef.current = 0;
          applyProgressToDOM(clampedTarget);
          onComplete?.();
        }
      };

      animRafRef.current = window.requestAnimationFrame(step);
    },
    [
      applyProgressToDOM,
      isMobile,
      prefersReducedMotion,
      stopProgressAnimation,
      updateStageGeometry,
    ]
  );

  // Initialize stage geometry,ResizeObserver, and initial DOM progress = 0
  useEffect(() => {
    updateStageGeometry();
    applyProgressToDOM(progressRef.current);

    const stageEl = stageContainerRef.current;
    if (!stageEl || typeof ResizeObserver === 'undefined') return undefined;

    const ro = new ResizeObserver(() => {
      updateStageGeometry();
      applyProgressToDOM(progressRef.current);
    });
    ro.observe(stageEl);

    return () => {
      ro.disconnect();
    };
  }, [applyProgressToDOM, updateStageGeometry]);

  // Priority preload Shoyo Hinata + neighbors immediately, then stagger-preload the rest of the roster
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    let cancelled = false;
    const timers = [];

    preloadCharacterWithNeighbors(DEFAULT_CHARACTER_INDEX);

    CHARACTERS.forEach((char, i) => {
      const t = window.setTimeout(() => {
        if (cancelled) return;
        preloadCharacterAssets(char);
      }, 120 + i * 55);
      timers.push(t);
    });

    return () => {
      cancelled = true;
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  useEffect(() => {
    return () => {
      stopProgressAnimation();
      clearSettleTimer();
    };
  }, [clearSettleTimer, stopProgressAnimation]);

  /**
   * Forward Transition: Start revealing a character's artwork from its preview (p: current -> 1)
   * Only commits a new character after verifying both its preview and artwork assets are loaded.
   */
  const beginCharacterArtworkReveal = useCallback(
    (char, index) => {
      if (!char) return;
      if (
        artworkDragRef.current.active ||
        isMovingRef.current ||
        presentationStateRef.current === ARCHIVE_STATES.REVERSING_TO_PREVIEW
      ) {
        return;
      }

      const resolvedIndex =
        typeof index === 'number' && index >= 0
          ? index % CHARACTERS.length
          : CHARACTERS.findIndex((c) => c.id === char.id);
      const normIndex =
        resolvedIndex >= 0 ? resolvedIndex : DEFAULT_CHARACTER_INDEX;
      const resolvedChar = CHARACTERS[normIndex] || char;

      // Do not restart if already revealing or active for the exact same character
      if (
        (presentationStateRef.current === ARCHIVE_STATES.REVEALING_ARTWORK ||
          presentationStateRef.current === ARCHIVE_STATES.ARTWORK_ACTIVE) &&
        displayedCharacterRef.current?.id === resolvedChar.id
      ) {
        return;
      }

      clearSettleTimer();
      const opId = ++operationIdRef.current;

      activeCharacterIdRef.current = resolvedChar.id;
      latestSettledCharRef.current = resolvedChar;
      latestSettledIndexRef.current = normIndex;
      setActiveCharacterIndex(normIndex);
      setActiveCharacterId(resolvedChar.id);
      preloadCharacterWithNeighbors(normIndex);

      const launchReveal = () => {
        if (
          opId !== operationIdRef.current ||
          isMovingRef.current ||
          artworkDragRef.current.active
        ) {
          return;
        }

        // Only update the transition layer's character when progress is at 0 so images never swap while visible
        if (
          progressRef.current <= 0.005 ||
          displayedCharacterRef.current?.id !== resolvedChar.id
        ) {
          applyProgressToDOM(0);
          displayedCharacterRef.current = resolvedChar;
          setDisplayedCharacter(resolvedChar);
        }

        lastRevealedSessionCharIdRef.current = resolvedChar.id;
        updatePresentationState(ARCHIVE_STATES.REVEALING_ARTWORK);

        // Wait one animation frame if character changed so the persistent <img> elements commit their pre-decoded bitmaps before expanding
        window.requestAnimationFrame(() => {
          if (opId !== operationIdRef.current) return;
          animateProgressTo(1, () => {
            if (
              opId === operationIdRef.current &&
              presentationStateRef.current === ARCHIVE_STATES.REVEALING_ARTWORK
            ) {
              updatePresentationState(ARCHIVE_STATES.ARTWORK_ACTIVE);
              transitionRootRef.current?.focus({ preventScroll: true });
            }
          });
        });
      };

      if (isCharacterPairReady(resolvedChar)) {
        launchReveal();
      } else {
        updatePresentationState(ARCHIVE_STATES.CHARACTER_SETTLING);
        preloadCharacterAssets(resolvedChar).then((ready) => {
          if (opId !== operationIdRef.current) return;
          if (!ready) {
            // If an asset ever fails to load, retain exploration mode rather than showing a blank state
            updatePresentationState(ARCHIVE_STATES.EXPLORING);
            return;
          }
          launchReveal();
        });
      }
    },
    [
      animateProgressTo,
      applyProgressToDOM,
      clearSettleTimer,
      updatePresentationState,
    ]
  );

  /**
   * Reverse Transition: Fold the artwork back into its original preview from the CURRENT progress (p: current -> 0)
   */
  const reverseToSpherePreview = useCallback(
    (restoreFocusToSphere = false) => {
      const currentState = presentationStateRef.current;
      if (
        currentState === ARCHIVE_STATES.EXPLORING ||
        currentState === ARCHIVE_STATES.REVERSING_TO_PREVIEW
      ) {
        return;
      }

      clearSettleTimer();
      const opId = ++operationIdRef.current;
      infiniteMenuRef.current?.wake?.();

      // If we were still in CHARACTER_SETTLING at progress === 0, return immediately to EXPLORING
      if (progressRef.current <= 0.002) {
        stopProgressAnimation();
        applyProgressToDOM(0);
        updatePresentationState(ARCHIVE_STATES.EXPLORING);
        if (restoreFocusToSphere) {
          infiniteMenuRef.current?.getRoot?.()?.focus({ preventScroll: true });
        }
        return;
      }

      updatePresentationState(ARCHIVE_STATES.REVERSING_TO_PREVIEW);

      animateProgressTo(0, () => {
        if (opId !== operationIdRef.current) return;

        updatePresentationState(ARCHIVE_STATES.EXPLORING);
        if (restoreFocusToSphere) {
          infiniteMenuRef.current?.getRoot?.()?.focus({ preventScroll: true });
        }

        // If the user navigated to a new character that finished settling while the reverse fold was completing,
        // smoothly settle and unfold the newly selected character after restoring the sphere preview.
        if (
          hasUserInteractedRef.current &&
          !isMovingRef.current &&
          !artworkDragRef.current.active &&
          latestSettledCharRef.current &&
          lastRevealedSessionCharIdRef.current !==
            latestSettledCharRef.current.id
        ) {
          updatePresentationState(ARCHIVE_STATES.CHARACTER_SETTLING);
          settleTimerRef.current = window.setTimeout(() => {
            if (
              !isMovingRef.current &&
              !artworkDragRef.current.active &&
              (presentationStateRef.current === ARCHIVE_STATES.EXPLORING ||
                presentationStateRef.current ===
                  ARCHIVE_STATES.CHARACTER_SETTLING) &&
              latestSettledCharRef.current &&
              lastRevealedSessionCharIdRef.current !==
                latestSettledCharRef.current.id
            ) {
              beginCharacterArtworkReveal(
                latestSettledCharRef.current,
                latestSettledIndexRef.current
              );
            }
          }, 130);
        }
      });
    },
    [
      animateProgressTo,
      applyProgressToDOM,
      beginCharacterArtworkReveal,
      clearSettleTimer,
      stopProgressAnimation,
      updatePresentationState,
    ]
  );

  /**
   * Schedule a verified character settle after sphere rotation stops
   */
  const scheduleCharacterSettle = useCallback(
    (resolvedChar, normIndex) => {
      if (!resolvedChar || !hasUserInteractedRef.current) return;
      if (
        isMovingRef.current ||
        artworkDragRef.current.active ||
        presentationStateRef.current === ARCHIVE_STATES.REVERSING_TO_PREVIEW
      ) {
        return;
      }
      if (lastRevealedSessionCharIdRef.current === resolvedChar.id) {
        return;
      }

      clearSettleTimer();
      if (presentationStateRef.current === ARCHIVE_STATES.EXPLORING) {
        updatePresentationState(ARCHIVE_STATES.CHARACTER_SETTLING);
      }

      settleTimerRef.current = window.setTimeout(() => {
        if (
          !isMovingRef.current &&
          !artworkDragRef.current.active &&
          hasUserInteractedRef.current &&
          (presentationStateRef.current === ARCHIVE_STATES.EXPLORING ||
            presentationStateRef.current === ARCHIVE_STATES.CHARACTER_SETTLING)
        ) {
          beginCharacterArtworkReveal(resolvedChar, normIndex);
        }
      }, 115);
    },
    [beginCharacterArtworkReveal, clearSettleTimer, updatePresentationState]
  );

  /**
   * Handle sphere movement state changes from InfiniteMenu
   */
  const handleMovementChange = useCallback(
    (moving, currentItem, currentIndex) => {
      isMovingRef.current = moving;
      setIsMoving(moving);

      if (moving) {
        lastRevealedSessionCharIdRef.current = null;
        clearSettleTimer();
        if (
          presentationStateRef.current === ARCHIVE_STATES.CHARACTER_SETTLING
        ) {
          updatePresentationState(ARCHIVE_STATES.EXPLORING);
        }
        return;
      }

      const normIndex =
        typeof currentIndex === 'number' && currentIndex >= 0
          ? currentIndex % CHARACTERS.length
          : DEFAULT_CHARACTER_INDEX;
      const resolvedChar = currentItem || CHARACTERS[normIndex];
      if (!resolvedChar) return;

      latestSettledCharRef.current = resolvedChar;
      latestSettledIndexRef.current = normIndex;
      activeCharacterIdRef.current = resolvedChar.id;
      setActiveCharacterIndex(normIndex);
      setActiveCharacterId(resolvedChar.id);
      preloadCharacterWithNeighbors(normIndex);

      scheduleCharacterSettle(resolvedChar, normIndex);
    },
    [clearSettleTimer, scheduleCharacterSettle, updatePresentationState]
  );

  /**
   * Handle active character change when the sphere settles on a tile
   */
  const handleActiveChange = useCallback(
    (item, index) => {
      const normIndex =
        typeof index === 'number' && index >= 0
          ? index % CHARACTERS.length
          : DEFAULT_CHARACTER_INDEX;
      const resolvedChar = item || CHARACTERS[normIndex];
      if (!resolvedChar) return;

      latestSettledCharRef.current = resolvedChar;
      latestSettledIndexRef.current = normIndex;
      activeCharacterIdRef.current = resolvedChar.id;
      setActiveCharacterIndex(normIndex);
      setActiveCharacterId(resolvedChar.id);
      preloadCharacterWithNeighbors(normIndex);

      // Update displayedCharacter silently while in EXPLORING at progress === 0
      if (
        progressRef.current <= 0.002 &&
        presentationStateRef.current === ARCHIVE_STATES.EXPLORING &&
        isCharacterPairReady(resolvedChar)
      ) {
        displayedCharacterRef.current = resolvedChar;
        setDisplayedCharacter(resolvedChar);
      }

      scheduleCharacterSettle(resolvedChar, normIndex);
    },
    [scheduleCharacterSettle]
  );

  /**
   * Handle explicit click or Enter key on the foreground tile while in EXPLORING
   */
  const handleItemClick = useCallback(
    (item, index) => {
      if (
        presentationStateRef.current === ARCHIVE_STATES.REVERSING_TO_PREVIEW ||
        isMovingRef.current
      ) {
        return;
      }
      hasUserInteractedRef.current = true;
      const normIndex =
        typeof index === 'number' && index >= 0
          ? index % CHARACTERS.length
          : DEFAULT_CHARACTER_INDEX;
      const resolvedChar = item || CHARACTERS[normIndex];
      if (!resolvedChar) return;
      beginCharacterArtworkReveal(resolvedChar, normIndex);
    },
    [beginCharacterArtworkReveal]
  );

  /**
   * Mark intentional user interaction on the sphere stage
   */
  const markSphereInteraction = useCallback(() => {
    hasUserInteractedRef.current = true;
    lastRevealedSessionCharIdRef.current = null;
  }, []);

  /**
   * Direct Pointer & Touch Gesture Routing on the Artwork Transition Layer:
   * - Detects intentional drag/swipe (>= 5px) immediately, even if the user interrupts REVEALING_ARTWORK halfway through.
   * - Reverses the transition from the CURRENT progress value back toward 0 while routing the entire drag delta
   *   from (startX, startY) directly into InfiniteMenu so zero movement is lost.
   */
  const handleTransitionPointerDown = useCallback((e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    const currentState = presentationStateRef.current;
    if (
      currentState !== ARCHIVE_STATES.ARTWORK_ACTIVE &&
      currentState !== ARCHIVE_STATES.REVEALING_ARTWORK
    ) {
      return;
    }

    e.currentTarget.setPointerCapture?.(e.pointerId);
    artworkDragRef.current = {
      active: true,
      pointerId: e.pointerId,
      pointerType: e.pointerType || 'mouse',
      startX: e.clientX,
      startY: e.clientY,
      routedToSphere: false,
    };
  }, []);

  const handleTransitionPointerMove = useCallback(
    (e) => {
      const dragState = artworkDragRef.current;
      if (!dragState.active || e.pointerId !== dragState.pointerId) return;

      const dist = Math.hypot(
        e.clientX - dragState.startX,
        e.clientY - dragState.startY
      );

      if (!dragState.routedToSphere) {
        if (dist < 5) return;

        dragState.routedToSphere = true;
        hasUserInteractedRef.current = true;
        lastRevealedSessionCharIdRef.current = null;

        infiniteMenuRef.current?.beginExternalDrag?.(
          e.pointerId,
          dragState.startX,
          dragState.startY,
          dragState.pointerType
        );
        infiniteMenuRef.current?.moveExternalDrag?.(
          e.pointerId,
          e.clientX,
          e.clientY
        );
        reverseToSpherePreview(false);
        return;
      }

      infiniteMenuRef.current?.moveExternalDrag?.(
        e.pointerId,
        e.clientX,
        e.clientY
      );
    },
    [reverseToSpherePreview]
  );

  const handleTransitionPointerUp = useCallback((e) => {
    const dragState = artworkDragRef.current;
    if (!dragState.active || e.pointerId !== dragState.pointerId) return;

    e.currentTarget.releasePointerCapture?.(e.pointerId);
    const wasRouted = dragState.routedToSphere;

    artworkDragRef.current.active = false;
    artworkDragRef.current.routedToSphere = false;

    if (wasRouted) {
      infiniteMenuRef.current?.endExternalDrag?.(
        e.pointerId,
        e.clientX,
        e.clientY
      );
    }
  }, []);

  /**
   * Trackpad horizontal swipe navigation on the active artwork
   */
  const handleTransitionWheel = useCallback(
    (e) => {
      const currentState = presentationStateRef.current;
      if (
        currentState !== ARCHIVE_STATES.ARTWORK_ACTIVE &&
        currentState !== ARCHIVE_STATES.REVEALING_ARTWORK
      ) {
        return;
      }

      const now = performance.now();
      if (now - wheelCooldownRef.current < 480) return;

      if (
        Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.4 &&
        Math.abs(e.deltaX) > 18
      ) {
        wheelCooldownRef.current = now;
        hasUserInteractedRef.current = true;
        lastRevealedSessionCharIdRef.current = null;
        reverseToSpherePreview(false);
        infiniteMenuRef.current?.navigateDirection?.([
          e.deltaX > 0 ? 1 : -1,
          0,
        ]);
      }
    },
    [reverseToSpherePreview]
  );

  /**
   * Keyboard Accessibility:
   * - Escape reverses the artwork reveal back to the sphere preview at the current orientation.
   * - Arrow keys reverse the artwork reveal and rotate the sphere to the neighboring tile.
   */
  useEffect(() => {
    const handleGlobalKeyDown = (e) => {
      const currentState = presentationStateRef.current;
      const isArtworkRevealingOrActive =
        currentState === ARCHIVE_STATES.ARTWORK_ACTIVE ||
        currentState === ARCHIVE_STATES.REVEALING_ARTWORK;

      if (!isArtworkRevealingOrActive) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        lastRevealedSessionCharIdRef.current = activeCharacterIdRef.current;
        reverseToSpherePreview(true);
        return;
      }

      const directionMap = {
        ArrowRight: [1, 0],
        ArrowLeft: [-1, 0],
        ArrowUp: [0, 1],
        ArrowDown: [0, -1],
      };

      if (directionMap[e.key]) {
        e.preventDefault();
        hasUserInteractedRef.current = true;
        lastRevealedSessionCharIdRef.current = null;
        reverseToSpherePreview(true);
        infiniteMenuRef.current?.navigateDirection?.(directionMap[e.key]);
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [reverseToSpherePreview]);

  const activeCharacter = useMemo(() => {
    return (
      CHARACTERS[activeCharacterIndex] ||
      CHARACTERS.find((c) => c.id === activeCharacterId) ||
      DEFAULT_CHARACTER
    );
  }, [activeCharacterIndex, activeCharacterId]);

  const currentTransitionChar =
    displayedCharacter || activeCharacter || DEFAULT_CHARACTER;

  const isArtworkCapturingInput =
    presentationState === ARCHIVE_STATES.REVEALING_ARTWORK ||
    presentationState === ARCHIVE_STATES.ARTWORK_ACTIVE;

  const isSphereCapturingInput =
    presentationState === ARCHIVE_STATES.EXPLORING ||
    presentationState === ARCHIVE_STATES.CHARACTER_SETTLING ||
    presentationState === ARCHIVE_STATES.REVERSING_TO_PREVIEW;

  // Responsive sphere parameters tuned for desktop & mobile
  const sphereConfig = useMemo(() => {
    if (isMobile) {
      return {
        count: 64,
        tileSize: 0.65,
        roundness: 0.12,
        zoom: 1.52,
        pullBack: 0.9,
        stretch: 0.55,
        inertia: 0.55,
        dim: 0.14,
      };
    }
    return {
      count: 96,
      tileSize: 0.63,
      roundness: 0.12,
      zoom: 1.65,
      pullBack: 1,
      stretch: 0.6,
      inertia: 0.55,
      dim: 0.15,
    };
  }, [isMobile]);

  return (
    <section
      id="characters"
      aria-label="Character Archive"
      className="py-20 sm:py-28 px-4 sm:px-6 bg-[#F5F2EA] dark:bg-[#101010] relative transition-colors border-b border-neutral-300 dark:border-neutral-800 overflow-x-clip"
    >
      {/* Subtle Manga Halftone Paper Texture */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-halftone opacity-10 pointer-events-none"
      />

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Section Header — Preserves established editorial hierarchy & scroll animations */}
        <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-14">
          <ScrollReveal
            variant="eyebrow"
            className="flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#F26A21] mb-4"
          >
            <span>Roster</span>
            <span aria-hidden="true">·</span>
            <span>Karasuno &amp; Rivals</span>
          </ScrollReveal>

          <HeadingReveal
            as="h2"
            primaryText="MEET THE"
            accentText="CROWS"
            className="font-display text-5xl sm:text-7xl tracking-tight text-neutral-900 dark:text-neutral-50 mb-5"
          />

          <LeadTextReveal
            text="Rotate the spherical archive to explore sixteen iconic players across Karasuno, Nekoma, and Aoba Johsai. Settle on any portrait to reveal their full-stage character artwork."
            className="text-neutral-700 dark:text-neutral-300 text-base sm:text-lg font-normal"
          />
        </div>

        {/* Interactive Stage Container — Fixed responsive height prevents any layout shift */}
        <div
          ref={stageContainerRef}
          data-presentation-state={presentationState}
          data-active-character={activeCharacter?.id}
          data-displayed-character={currentTransitionChar?.id}
          data-moving={isMoving ? 'true' : 'false'}
          data-transition-progress="0.000"
          className="relative w-full h-[540px] sm:h-[640px] lg:h-[740px] max-h-[calc(100dvh-var(--nav-height,80px)-32px)] min-h-[460px] rounded-xl overflow-hidden bg-[#EFECE2] dark:bg-[#141414] border border-neutral-300/90 dark:border-neutral-800 shadow-[0_20px_50px_-20px_rgba(18,16,12,0.14)] dark:shadow-[0_24px_60px_-20px_rgba(0,0,0,0.75)] select-none"
        >
          {/* Subtle internal halftone texture matching the site's manga paper identity */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-halftone opacity-[0.06] dark:opacity-[0.05] pointer-events-none"
          />

          {/* STATE A — EXPLORATION SPHERE (Mounted permanently to preserve WebGL2 context, orientation & inertia) */}
          {!webglUnavailable ? (
            <div
              ref={sphereWrapperRef}
              onPointerDownCapture={markSphereInteraction}
              onKeyDownCapture={(e) => {
                if (
                  e.key === 'ArrowRight' ||
                  e.key === 'ArrowLeft' ||
                  e.key === 'ArrowUp' ||
                  e.key === 'ArrowDown' ||
                  e.key === 'Enter'
                ) {
                  markSphereInteraction();
                }
              }}
              aria-hidden={isArtworkCapturingInput}
              style={{
                willChange: 'transform, opacity',
              }}
              className={`absolute inset-0 w-full h-full ${
                isSphereCapturingInput
                  ? 'pointer-events-auto z-10'
                  : 'pointer-events-none z-0'
              }`}
            >
              <InfiniteMenu
                ref={infiniteMenuRef}
                items={sphereItems}
                initialIndex={DEFAULT_CHARACTER_INDEX}
                count={sphereConfig.count}
                tileSize={sphereConfig.tileSize}
                roundness={sphereConfig.roundness}
                zoom={sphereConfig.zoom}
                pullBack={sphereConfig.pullBack}
                stretch={sphereConfig.stretch}
                inertia={sphereConfig.inertia}
                autoplay={0}
                grayscale={false}
                dim={sphereConfig.dim}
                intro={true}
                showInfo={false}
                theme={isDark ? 'dark' : 'light'}
                accentColor="#F26A21"
                backgroundColor="transparent"
                onActiveChange={handleActiveChange}
                onItemClick={handleItemClick}
                onMovementChange={handleMovementChange}
                onWebGLError={() => setWebglUnavailable(true)}
              />
            </div>
          ) : (
            /* Graceful Accessible Fallback if WebGL2 is unavailable in the browser */
            <div
              ref={sphereWrapperRef}
              aria-hidden={isArtworkCapturingInput}
              className={`absolute inset-0 w-full h-full p-4 sm:p-8 overflow-y-auto flex items-center justify-center ${
                isSphereCapturingInput
                  ? 'pointer-events-auto z-10'
                  : 'pointer-events-none z-0'
              }`}
            >
              <div className="grid grid-cols-4 sm:grid-cols-4 md:grid-cols-8 gap-3 sm:gap-4 max-w-5xl w-full my-auto">
                {CHARACTERS.map((char, idx) => (
                  <button
                    key={char.id}
                    type="button"
                    onClick={() => {
                      hasUserInteractedRef.current = true;
                      beginCharacterArtworkReveal(char, idx);
                    }}
                    aria-label={`Focus ${char.name} artwork`}
                    className={`group relative aspect-square rounded-lg overflow-hidden border transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F26A21] bg-neutral-200 dark:bg-neutral-900 cursor-pointer ${
                      activeCharacter?.id === char.id
                        ? 'border-[#F26A21] ring-2 ring-[#F26A21]/40'
                        : 'border-neutral-300 dark:border-neutral-700 hover:border-[#F26A21] dark:hover:border-[#F26A21]'
                    }`}
                  >
                    <img
                      src={char.previewImage}
                      alt={char.name}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                    />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STATE B — UNIFIED PROGRESS-BASED CHARACTER TRANSITION LAYER
              Permanently mounted with persistent <img> elements (no key-based unmounting).
              Driven by a single progress value p ∈ [0, 1] so forward reveals and mid-transition reversals
              are 100% continuous with zero black frames or circular crops. */}
          <div
            ref={transitionRootRef}
            tabIndex={isArtworkCapturingInput ? 0 : -1}
            role="region"
            aria-label={
              currentTransitionChar
                ? `${currentTransitionChar.name} expanded character artwork. Drag, swipe, or press Escape to fold back into the character sphere.`
                : 'Expanded character artwork'
            }
            aria-hidden={!isArtworkCapturingInput}
            onPointerDown={handleTransitionPointerDown}
            onPointerMove={handleTransitionPointerMove}
            onPointerUp={handleTransitionPointerUp}
            onPointerCancel={handleTransitionPointerUp}
            onWheel={handleTransitionWheel}
            style={{
              touchAction: 'none',
              opacity: 0,
              visibility: 'hidden',
              willChange: 'opacity',
            }}
            className={`absolute inset-0 w-full h-full flex items-center justify-center cursor-grab active:cursor-grabbing focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#F26A21] ${
              isArtworkCapturingInput
                ? 'pointer-events-auto z-20'
                : 'pointer-events-none z-20'
            }`}
          >
            {/* Stage Backdrop Layer — Veils surrounding sphere tiles while preserving warm manga paper tone */}
            <div
              ref={backdropRef}
              aria-hidden="true"
              style={{ opacity: 0, willChange: 'opacity' }}
              className="absolute inset-0 bg-[#EFECE2] dark:bg-[#141414] pointer-events-none"
            >
              <div className="absolute inset-0 bg-halftone opacity-[0.06] dark:opacity-[0.05]" />
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_55%,rgba(20,18,14,0.06)_100%)] dark:bg-[radial-gradient(circle_at_center,transparent_50%,rgba(0,0,0,0.45)_100%)]" />
            </div>

            {/* Morphing Window Frame:
                Starts clipped to the exact 1:1 rounded-square foreground preview tile at p = 0
                and expands smoothly to the full 3:4 character poster frame at p = 1. */}
            <div
              ref={windowFrameRef}
              style={{
                willChange: 'clip-path',
              }}
              className="relative z-10 flex items-center justify-center overflow-hidden shadow-[0_22px_54px_-12px_rgba(16,14,10,0.28)] dark:shadow-[0_26px_64px_-12px_rgba(0,0,0,0.82)] pointer-events-none select-none"
            >
              {/* LAYER 1: Persistent Preview Base Layer (1:1 square preview portrait) */}
              <div
                ref={previewLayerRef}
                aria-hidden="true"
                style={{
                  willChange: 'transform, opacity',
                }}
                className="absolute flex items-center justify-center pointer-events-none select-none"
              >
                <img
                  src={currentTransitionChar?.previewImage}
                  alt=""
                  draggable={false}
                  decoding="sync"
                  className="w-full h-full object-cover object-center select-none pointer-events-none"
                />
              </div>

              {/* LAYER 2: Progressive Artwork Reveal Layer (3:4 vertical character poster) */}
              <div
                ref={artworkLayerRef}
                style={{
                  willChange: 'transform, opacity, clip-path',
                }}
                className="relative w-full h-full flex items-center justify-center pointer-events-none select-none"
              >
                <img
                  src={currentTransitionChar?.artworkImage}
                  alt={
                    currentTransitionChar
                      ? `${currentTransitionChar.name} expanded character artwork`
                      : 'Character artwork'
                  }
                  draggable={false}
                  decoding="sync"
                  className="w-full h-full object-contain object-center select-none pointer-events-none"
                />
              </div>

              {/* Subtle Editorial Frame Highlight tracing the expanding / contracting window boundary */}
              <div
                ref={windowBorderRef}
                aria-hidden="true"
                style={{
                  opacity: 0,
                  willChange: 'top, bottom, left, right, opacity',
                }}
                className="absolute pointer-events-none border border-[#F26A21]/60 dark:border-[#F26A21]/70 shadow-[inset_0_0_24px_rgba(242,106,33,0.14)]"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
