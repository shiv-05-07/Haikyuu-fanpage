'use client';

import {
  useState,
  useEffect,
  useRef,
  useCallback,
  useMemo,
  useSyncExternalStore,
} from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  X,
  LayoutGrid,
  Orbit,
  Maximize2,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { CHARACTERS } from '@/data/haikyuuData';
import { getRetainedImage } from '@/lib/imagePreloader';
import InfiniteMenu from './InfiniteMenu';
import {
  ScrollReveal,
  HeadingReveal,
  LeadTextReveal,
  MOTION_TOKENS,
  usePrefersReducedMotion,
} from './MotionSystem';

/**
 * Explicit Interaction States:
 *
 * - EXPLORING:            Sphere/Grid exploration mode (progress = 0). Hinata is in focus initially.
 * - CHARACTER_SETTLING:   Sphere rotation has stopped on a character; preparing & decoding atomic asset pair in staging buffer.
 * - REVEALING_ARTWORK:    Progress animates continuously from current p -> 1 (Preview expands -> Artwork emerges via rectangular mask).
 * - ARTWORK_ACTIVE:       Complete expanded 3:4 character poster is fully visible (progress = 1).
 * - REVERSING_TO_PREVIEW: Progress animates continuously from current p -> 0 (Artwork mask contracts -> Preview revealed underneath -> Folds back into sphere/grid).
 */
const ARCHIVE_STATES = {
  EXPLORING: 'EXPLORING',
  CHARACTER_SETTLING: 'CHARACTER_SETTLING',
  REVEALING_ARTWORK: 'REVEALING_ARTWORK',
  ARTWORK_ACTIVE: 'ARTWORK_ACTIVE',
  REVERSING_TO_PREVIEW: 'REVERSING_TO_PREVIEW',
};

// Shoyo Hinata ("hinatapreview.webp") is the canonical default active character
const DEFAULT_CHARACTER_ID = 'hinata';
const DEFAULT_CHARACTER_INDEX = Math.max(
  0,
  CHARACTERS.findIndex((c) => c.id === DEFAULT_CHARACTER_ID)
);
const DEFAULT_CHARACTER =
  CHARACTERS[DEFAULT_CHARACTER_INDEX] || CHARACTERS[0] || null;

// Canonical artwork aspect ratio (all 16 artwork webps are 3:4 vertical posters)
const ARTWORK_ASPECT_RATIO = 1086 / 1448;

// Full 0 -> 1 forward duration and 1 -> 0 reverse duration (scaled proportionally when interrupted mid-way)
const FORWARD_DURATION_DESKTOP_MS = 780;
const FORWARD_DURATION_MOBILE_MS = 700;
const REVERSE_DURATION_DESKTOP_MS = 560;
const REVERSE_DURATION_MOBILE_MS = 500;

// Gesture classification constants (aligned with InfiniteMenu touch arbitration)
const GESTURE_THRESHOLD_PX = 8;
const GESTURE_HORIZONTAL_RATIO = 1.25;
const GESTURE = {
  IDLE: 'IDLE',
  PENDING: 'PENDING',
  PAGE_SCROLL: 'PAGE_SCROLL',
  SPHERE_DRAG: 'SPHERE_DRAG',
};

// Deterministic sequential archive order (01..16).
// Does NOT reorder CHARACTERS so sphere tile distribution & texture atlas stay intact.
const NAVIGATION_ORDER_IDS = [
  'hinata',
  'kageyama',
  'daichi',
  'sugawara',
  'asahi',
  'nishinoya',
  'tanaka',
  'tsukishima',
  'yamaguchi',
  'kuroo',
  'kenma',
  'yaku',
  'lev',
  'oikawa',
  'iwaizumi',
  'shinji',
];

const NAVIGATION_ORDER = NAVIGATION_ORDER_IDS.map((id, orderIdx) => {
  const charIndex = CHARACTERS.findIndex((c) => c.id === id);
  const char = charIndex >= 0 ? CHARACTERS[charIndex] : null;
  return {
    id,
    charIndex,
    char,
    archiveNumber: orderIdx + 1,
    archiveCode: String(orderIdx + 1).padStart(2, '0'),
  };
}).filter((entry) => entry.charIndex >= 0 && entry.char);

const ARCHIVE_ENTRY_BY_ID = new Map(
  NAVIGATION_ORDER.map((entry) => [entry.id, entry])
);

const TOTAL_ARCHIVE_COUNT = String(NAVIGATION_ORDER.length).padStart(2, '0');

const TEAM_FILTERS = [
  { id: 'all', label: 'All', match: null },
  { id: 'karasuno', label: 'Karasuno', match: 'Karasuno High' },
  { id: 'nekoma', label: 'Nekoma', match: 'Nekoma High' },
  { id: 'aobajohsai', label: 'Aoba Johsai', match: 'Aoba Johsai High' },
];

function getTeamMeta(teamName) {
  const lower = (teamName || '').toLowerCase();
  if (lower.includes('nekoma')) {
    return {
      key: 'nekoma',
      shortLabel: 'Nekoma',
      accent: 'var(--rival-nekoma)',
      text: 'var(--rival-nekoma-text)',
      soft: 'var(--rival-nekoma-soft)',
      rim: 'var(--rival-nekoma-rim)',
    };
  }
  if (lower.includes('aoba') || lower.includes('seijoh')) {
    return {
      key: 'aobajohsai',
      shortLabel: 'Aoba Johsai',
      accent: 'var(--rival-aobajohsai)',
      text: 'var(--rival-aobajohsai-text)',
      soft: 'var(--rival-aobajohsai-soft)',
      rim: 'var(--rival-aobajohsai-rim)',
    };
  }
  return {
    key: 'karasuno',
    shortLabel: 'Karasuno',
    accent: 'var(--team-karasuno)',
    text: 'var(--team-karasuno-text)',
    soft: 'var(--team-karasuno-soft)',
    rim: 'var(--team-karasuno-rim)',
  };
}

// Bounded decoded Image retention to avoid excessive mobile memory pressure
const MAX_CACHED_CHARACTERS_DESKTOP = 16;
const MAX_CACHED_CHARACTERS_MOBILE = 6;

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
 * Character-ID-keyed asset readiness cache.
 * Associates preview and artwork readiness + decoding status with each stable character ID,
 * avoids duplicate network requests, evicts failed promises so retries work cleanly,
 * and caps retained decoded Image instances on mobile.
 */
const characterAssetCache = new Map();
let cacheAccessCounter = 0;

function resolveAbsoluteUrl(url) {
  if (!url || typeof window === 'undefined') return url || '';
  try {
    return new URL(url, window.location.href).href;
  } catch {
    return url;
  }
}

function getOrCreateCacheEntry(character) {
  if (!character?.id) return null;
  let entry = characterAssetCache.get(character.id);
  if (
    !entry ||
    entry.previewUrl !== character.previewImage ||
    entry.artworkUrl !== character.artworkImage
  ) {
    entry = {
      charId: character.id,
      previewUrl: character.previewImage,
      artworkUrl: character.artworkImage,
      previewReady: false,
      artworkReady: false,
      previewDecoded: false,
      artworkDecoded: false,
      previewPromise: null,
      artworkPromise: null,
      previewImg: null,
      artworkImg: null,
      lastUsed: ++cacheAccessCounter,
    };
    characterAssetCache.set(character.id, entry);
  } else {
    entry.lastUsed = ++cacheAccessCounter;
  }
  return entry;
}

function pruneCharacterAssetCache(isMobile, protectedCharId) {
  const maxEntries = isMobile
    ? MAX_CACHED_CHARACTERS_MOBILE
    : MAX_CACHED_CHARACTERS_DESKTOP;

  let retainedCount = 0;
  for (const entry of characterAssetCache.values()) {
    if (entry.artworkImg || entry.previewImg) {
      retainedCount += 1;
    }
  }
  if (retainedCount <= maxEntries) return;

  const evictable = Array.from(characterAssetCache.values())
    .filter(
      (entry) =>
        entry.charId !== protectedCharId &&
        (entry.artworkImg || entry.previewImg)
    )
    .sort((a, b) => a.lastUsed - b.lastUsed);

  let toDrop = retainedCount - maxEntries;
  for (const entry of evictable) {
    if (toDrop <= 0) break;
    entry.previewImg = null;
    entry.artworkImg = null;
    entry.previewReady = false;
    entry.artworkReady = false;
    entry.previewDecoded = false;
    entry.artworkDecoded = false;
    entry.previewPromise = null;
    entry.artworkPromise = null;
    toDrop -= 1;
  }
}

function preloadAssetSlot(entry, kind) {
  if (!entry || typeof window === 'undefined') {
    return Promise.resolve(false);
  }
  const url = kind === 'preview' ? entry.previewUrl : entry.artworkUrl;
  if (!url) return Promise.resolve(false);

  const readyKey = kind === 'preview' ? 'previewReady' : 'artworkReady';
  const decodedKey = kind === 'preview' ? 'previewDecoded' : 'artworkDecoded';
  const promiseKey = kind === 'preview' ? 'previewPromise' : 'artworkPromise';
  const imgKey = kind === 'preview' ? 'previewImg' : 'artworkImg';

  if (entry[readyKey] && entry[decodedKey] && entry[imgKey]) {
    entry.lastUsed = ++cacheAccessCounter;
    return Promise.resolve(true);
  }
  if (entry[promiseKey]) {
    return entry[promiseKey];
  }

  const retained = getRetainedImage(url);
  if (retained) {
    entry[readyKey] = true;
    entry[decodedKey] = true;
    entry[imgKey] = retained;
    entry.lastUsed = ++cacheAccessCounter;
    return Promise.resolve(true);
  }

  const promise = new Promise((resolve) => {
    const attemptLoad = (attempt) => {
      const img = new Image();
      img.decoding = 'async';

      const fail = () => {
        if (attempt < 1) {
          window.setTimeout(() => attemptLoad(attempt + 1), 250);
          return;
        }
        entry[readyKey] = false;
        entry[decodedKey] = false;
        entry[imgKey] = null;
        if (entry[promiseKey] === promise) {
          entry[promiseKey] = null;
        }
        resolve(false);
      };

      const succeed = (decoded) => {
        if (img.naturalWidth <= 0 || img.naturalHeight <= 0) {
          fail();
          return;
        }
        entry[readyKey] = true;
        entry[decodedKey] = decoded;
        entry[imgKey] = img;
        entry.lastUsed = ++cacheAccessCounter;
        resolve(true);
      };

      img.onload = () => {
        if (typeof img.decode === 'function') {
          img
            .decode()
            .then(() => succeed(true))
            .catch(() => succeed(img.naturalWidth > 0 && img.naturalHeight > 0));
        } else {
          succeed(true);
        }
      };

      img.onerror = fail;
      img.src = url;
    };

    attemptLoad(0);
  });

  entry[promiseKey] = promise;
  return promise;
}

function preloadCharacterAssets(character, isMobile = false) {
  if (!character) return Promise.resolve(false);
  const entry = getOrCreateCacheEntry(character);
  if (!entry) return Promise.resolve(false);

  return Promise.all([
    preloadAssetSlot(entry, 'preview'),
    preloadAssetSlot(entry, 'artwork'),
  ]).then(([prevOk, artOk]) => {
    pruneCharacterAssetCache(isMobile, character.id);
    return Boolean(prevOk && artOk);
  });
}

function preloadCharacterWithNeighbors(index, isMobile = false) {
  if (!CHARACTERS.length) return;
  const total = CHARACTERS.length;
  const norm = ((index % total) + total) % total;
  const prev = (norm - 1 + total) % total;
  const next = (norm + 1) % total;

  preloadCharacterAssets(CHARACTERS[norm], isMobile).then(() => {
    preloadCharacterAssets(CHARACTERS[prev], isMobile);
    preloadCharacterAssets(CHARACTERS[next], isMobile);
  });
}

/**
 * Loads and decodes a specific URL directly on a mounted DOM <img> element inside
 * a double-buffered slot, guaranteeing the actual rendered element has finished
 * decoding the target character's bitmap before the slot is ever flipped visible.
 */
function loadAndDecodeDomImg(imgEl, url, charId, altText) {
  if (!imgEl || !url || !charId) {
    return Promise.resolve(false);
  }

  const resolvedHref = resolveAbsoluteUrl(url);

  if (
    imgEl.dataset.decodedUrl === url &&
    imgEl.dataset.charId === charId &&
    imgEl.complete &&
    imgEl.naturalWidth > 0 &&
    imgEl.naturalHeight > 0 &&
    (!imgEl.currentSrc || imgEl.currentSrc === resolvedHref)
  ) {
    if (altText !== undefined && imgEl.alt !== altText) {
      imgEl.alt = altText;
    }
    return Promise.resolve(true);
  }

  const seq = String((Number(imgEl.dataset.loadSeq) || 0) + 1);
  imgEl.dataset.loadSeq = seq;
  imgEl.dataset.pendingUrl = url;
  imgEl.dataset.pendingCharId = charId;

  const isCurrent = () => imgEl.dataset.loadSeq === seq;

  const finishDecode = () => {
    if (!isCurrent()) return Promise.resolve(false);
    if (
      !imgEl.complete ||
      imgEl.naturalWidth <= 0 ||
      imgEl.naturalHeight <= 0 ||
      (imgEl.currentSrc && imgEl.currentSrc !== resolvedHref)
    ) {
      return Promise.resolve(false);
    }

    const commitMeta = () => {
      if (!isCurrent()) return false;
      if (
        imgEl.naturalWidth <= 0 ||
        imgEl.naturalHeight <= 0 ||
        (imgEl.currentSrc && imgEl.currentSrc !== resolvedHref)
      ) {
        return false;
      }
      imgEl.dataset.decodedUrl = url;
      imgEl.dataset.charId = charId;
      if (altText !== undefined) {
        imgEl.alt = altText;
      }
      return true;
    };

    if (typeof imgEl.decode === 'function') {
      return imgEl
        .decode()
        .then(() => commitMeta())
        .catch(() => commitMeta());
    }
    return Promise.resolve(commitMeta());
  };

  return new Promise((resolve) => {
    let retries = 0;
    let settled = false;
    let retryTimer = 0;
    let timeoutTimer = 0;

    const clearTimers = () => {
      if (retryTimer) {
        window.clearTimeout(retryTimer);
        retryTimer = 0;
      }
      if (timeoutTimer) {
        window.clearTimeout(timeoutTimer);
        timeoutTimer = 0;
      }
    };

    const cleanup = () => {
      clearTimers();
      imgEl.removeEventListener('load', onLoad);
      imgEl.removeEventListener('error', onError);
    };

    const finalize = (ok) => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(ok);
    };

    const armTimeout = () => {
      if (timeoutTimer) window.clearTimeout(timeoutTimer);
      timeoutTimer = window.setTimeout(() => {
        if (!isCurrent()) {
          finalize(false);
          return;
        }
        if (imgEl.complete && imgEl.naturalWidth > 0 && imgEl.naturalHeight > 0) {
          finishDecode().then(finalize);
          return;
        }
        delete imgEl.dataset.decodedUrl;
        delete imgEl.dataset.charId;
        finalize(false);
      }, 10000);
    };

    const onLoad = () => {
      if (!isCurrent()) {
        finalize(false);
        return;
      }
      clearTimers();
      imgEl.removeEventListener('load', onLoad);
      imgEl.removeEventListener('error', onError);
      finishDecode().then(finalize);
    };

    const onError = () => {
      if (!isCurrent()) {
        finalize(false);
        return;
      }
      delete imgEl.dataset.decodedUrl;
      delete imgEl.dataset.charId;
      if (retries < 2) {
        const delay = retries === 0 ? 250 : 700;
        retries += 1;
        clearTimers();
        retryTimer = window.setTimeout(() => {
          if (!isCurrent() || settled) {
            finalize(false);
            return;
          }
          armTimeout();
          imgEl.removeAttribute('src');
          imgEl.src = url;
        }, delay);
        return;
      }
      finalize(false);
    };

    const currentAttrSrc = imgEl.getAttribute('src');

    if (currentAttrSrc === url) {
      if (imgEl.complete) {
        if (
          imgEl.naturalWidth > 0 &&
          imgEl.naturalHeight > 0 &&
          (!imgEl.currentSrc || imgEl.currentSrc === resolvedHref)
        ) {
          finishDecode().then(finalize);
          return;
        }
        delete imgEl.dataset.decodedUrl;
        delete imgEl.dataset.charId;
        imgEl.addEventListener('load', onLoad);
        imgEl.addEventListener('error', onError);
        armTimeout();
        imgEl.removeAttribute('src');
        imgEl.src = url;
        return;
      }
      imgEl.addEventListener('load', onLoad);
      imgEl.addEventListener('error', onError);
      armTimeout();
      return;
    }

    delete imgEl.dataset.decodedUrl;
    delete imgEl.dataset.charId;
    imgEl.addEventListener('load', onLoad);
    imgEl.addEventListener('error', onError);
    armTimeout();
    imgEl.src = url;

    if (
      imgEl.complete &&
      imgEl.naturalWidth > 0 &&
      imgEl.naturalHeight > 0 &&
      imgEl.currentSrc === resolvedHref
    ) {
      finishDecode().then(finalize);
    }
  });
}

function isDomImgReadyForCharacter(imgEl, url, charId) {
  if (!imgEl || !url || !charId) return false;
  const resolvedHref = resolveAbsoluteUrl(url);
  return (
    imgEl.dataset.decodedUrl === url &&
    imgEl.dataset.charId === charId &&
    imgEl.complete &&
    imgEl.naturalWidth > 0 &&
    imgEl.naturalHeight > 0 &&
    (!imgEl.currentSrc || imgEl.currentSrc === resolvedHref)
  );
}

function subscribeTheme(callback) {
  if (typeof window === 'undefined') return () => {};
  const mql = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  window.addEventListener('haikyuu-theme-change', callback);
  window.addEventListener('storage', callback);
  mql?.addEventListener('change', callback);
  return () => {
    window.removeEventListener('haikyuu-theme-change', callback);
    window.removeEventListener('storage', callback);
    mql?.removeEventListener('change', callback);
  };
}

function getThemeSnapshot() {
  if (typeof window === 'undefined') return true;
  try {
    const stored = localStorage.getItem('haikyuu_theme');
    if (stored === 'dark' || stored === 'light') {
      return stored === 'dark';
    }
  } catch {}
  return true;
}

function getThemeServerSnapshot() {
  return true;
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

function subscribeCoarsePointer(callback) {
  if (typeof window === 'undefined' || !window.matchMedia) return () => {};
  const mql = window.matchMedia('(hover: none) and (pointer: coarse)');
  mql.addEventListener('change', callback);
  return () => mql.removeEventListener('change', callback);
}

function getCoarsePointerSnapshot() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(hover: none) and (pointer: coarse)').matches;
}

function getCoarsePointerServerSnapshot() {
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
  const isCoarsePointer = useSyncExternalStore(
    subscribeCoarsePointer,
    getCoarsePointerSnapshot,
    getCoarsePointerServerSnapshot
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
  // displayedCharacter is atomically committed ONLY after its double-buffered DOM images are decoded
  const [displayedCharacter, setDisplayedCharacter] =
    useState(DEFAULT_CHARACTER);
  // Double-buffer active slot index (0 or 1); the opposite slot acts as the hidden staging buffer
  const [activeSlot, setActiveSlot] = useState(0);
  const [isMoving, setIsMoving] = useState(false);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  // View Switch (Sphere default | Grid exploration) & Team Filters
  const [viewMode, setViewMode] = useState('sphere');
  const [teamFilter, setTeamFilter] = useState('all');
  const [mobileDetailsOpen, setMobileDetailsOpen] = useState(false);

  // Desktop adjacent dossier sizing derived from stage container geometry
  const [desktopDossierLayout, setDesktopDossierLayout] = useState({
    enabled: false,
    width: 360,
    maxHeight: 540,
  });

  const [pointerModeOverride, setPointerModeOverride] = useState(null);
  const isTouchInput = isCoarsePointer
    ? pointerModeOverride !== 'keyboard'
    : pointerModeOverride === 'touch';

  const isGridActive = webglUnavailable || viewMode === 'grid';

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
  const desktopDetailsRef = useRef(null);
  const gridCardRefs = useRef({});

  // Double-Buffered DOM <img> Refs (Slot 0 = Buffer A, Slot 1 = Buffer B)
  const previewSlot0Ref = useRef(null);
  const previewSlot1Ref = useRef(null);
  const artworkSlot0Ref = useRef(null);
  const artworkSlot1Ref = useRef(null);

  // Buffer Slot Synchronization Refs
  const activeSlotRef = useRef(0);
  const bufferSlotsRef = useRef([
    { charId: null, previewUrl: null, artworkUrl: null, ready: false },
    { charId: null, previewUrl: null, artworkUrl: null, ready: false },
  ]);

  // Single Source of Truth for Transition Progress: 0 = preview, 1 = complete expanded artwork
  const progressRef = useRef(0);
  const animRafRef = useRef(0);
  const animStartProgressRef = useRef(0);
  const animTargetProgressRef = useRef(0);
  const animStartTimeRef = useRef(0);
  const animDurationRef = useRef(FORWARD_DURATION_DESKTOP_MS);

  // Cached stage & foreground tile geometry (updated on resize / settle, never queried inside RAF)
  const geometryRef = useRef({
    stageW: 960,
    stageH: 640,
    tileD: 256,
    posterW: 450,
    posterH: 600,
    posterShiftX: 0,
    detailsOffsetX: 0,
    detailsW: 0,
  });

  // Synchronized Interaction State Refs
  const presentationStateRef = useRef(ARCHIVE_STATES.EXPLORING);
  const activeCharacterIdRef = useRef(
    DEFAULT_CHARACTER?.id || DEFAULT_CHARACTER_ID
  );
  const activeCharacterIndexRef = useRef(DEFAULT_CHARACTER_INDEX);
  const displayedCharacterRef = useRef(DEFAULT_CHARACTER);
  const latestSettledCharRef = useRef(DEFAULT_CHARACTER);
  const latestSettledIndexRef = useRef(DEFAULT_CHARACTER_INDEX);
  const hasUserInteractedRef = useRef(false);
  const isMovingRef = useRef(false);
  const isGridActiveRef = useRef(isGridActive);
  const prevIsGridActiveRef = useRef(isGridActive);
  const suppressAutoSettleRef = useRef(false);
  const gridSwitchBtnRef = useRef(null);
  const sphereSwitchBtnRef = useRef(null);
  const lastRevealedSessionCharIdRef = useRef(null);
  const settleTimerRef = useRef(null);
  const operationIdRef = useRef(0);
  const wheelCooldownRef = useRef(0);
  const lastPointerTypeRef = useRef(null);
  const isCoarsePointerRef = useRef(false);
  const pendingNavCharIdRef = useRef(null);
  const lastButtonPointerTypeRef = useRef(null);
  const artworkTouchPointersRef = useRef(new Set());

  useEffect(() => {
    isCoarsePointerRef.current = isCoarsePointer;
    lastPointerTypeRef.current = null;
  }, [isCoarsePointer]);

  useEffect(() => {
    isGridActiveRef.current = isGridActive;
    if (isGridActive) {
      isMovingRef.current = false;
    }
  }, [isGridActive]);

  const isTouchModeActive = useCallback(() => {
    if (lastPointerTypeRef.current !== null) {
      return lastPointerTypeRef.current === 'touch';
    }
    return isCoarsePointerRef.current;
  }, []);

  const artworkDragRef = useRef({
    active: false,
    gestureState: GESTURE.IDLE,
    pointerId: -1,
    pointerType: 'mouse',
    startX: 0,
    startY: 0,
    routedToSphere: false,
    captured: false,
  });

  const syncPointerMode = useCallback((pointerType) => {
    if (!pointerType) return;
    lastPointerTypeRef.current = pointerType;
    setPointerModeOverride((prev) => (prev === pointerType ? prev : pointerType));
  }, []);

  const sphereItems = useMemo(() => CHARACTERS, []);

  const filteredGridEntries = useMemo(() => {
    const filterObj = TEAM_FILTERS.find((f) => f.id === teamFilter);
    if (!filterObj?.match) return NAVIGATION_ORDER;
    return NAVIGATION_ORDER.filter(
      (entry) => entry.char.team === filterObj.match
    );
  }, [teamFilter]);

  const updatePresentationState = useCallback((nextState) => {
    presentationStateRef.current = nextState;
    setPresentationState(nextState);
  }, []);

  const getSlotImgElements = useCallback((slotIndex) => {
    return slotIndex === 0
      ? {
          previewImg: previewSlot0Ref.current,
          artworkImg: artworkSlot0Ref.current,
        }
      : {
          previewImg: previewSlot1Ref.current,
          artworkImg: artworkSlot1Ref.current,
        };
  }, []);

  const applyActiveSlotToDOM = useCallback((slotIndex) => {
    const slots = [
      { preview: previewSlot0Ref.current, artwork: artworkSlot0Ref.current },
      { preview: previewSlot1Ref.current, artwork: artworkSlot1Ref.current },
    ];

    slots.forEach((slot, idx) => {
      const isActive = idx === slotIndex;
      const opacity = isActive ? '1' : '0';
      const visibility = isActive ? 'visible' : 'hidden';
      const zIndex = isActive ? '2' : '1';

      if (slot.preview) {
        slot.preview.style.opacity = opacity;
        slot.preview.style.visibility = visibility;
        slot.preview.style.zIndex = zIndex;
      }
      if (slot.artwork) {
        slot.artwork.style.opacity = opacity;
        slot.artwork.style.visibility = visibility;
        slot.artwork.style.zIndex = zIndex;
      }
    });
  }, []);

  const isBufferSlotReadyForCharacter = useCallback(
    (slotIndex, character) => {
      if (!character) return false;
      const meta = bufferSlotsRef.current[slotIndex];
      if (!meta || !meta.ready || meta.charId !== character.id) return false;
      const { previewImg, artworkImg } = getSlotImgElements(slotIndex);
      return (
        isDomImgReadyForCharacter(
          previewImg,
          character.previewImage,
          character.id
        ) &&
        isDomImgReadyForCharacter(
          artworkImg,
          character.artworkImage,
          character.id
        )
      );
    },
    [getSlotImgElements]
  );

  const prepareCharacterInBufferSlot = useCallback(
    (character, targetSlot, opId) => {
      if (!character) return Promise.resolve(false);

      if (isBufferSlotReadyForCharacter(targetSlot, character)) {
        return Promise.resolve(true);
      }

      const { previewImg, artworkImg } = getSlotImgElements(targetSlot);
      if (!previewImg || !artworkImg) {
        return Promise.resolve(false);
      }

      bufferSlotsRef.current[targetSlot] = {
        charId: character.id,
        previewUrl: character.previewImage,
        artworkUrl: character.artworkImage,
        ready: false,
      };

      if (targetSlot !== activeSlotRef.current) {
        previewImg.style.opacity = '0';
        previewImg.style.visibility = 'hidden';
        previewImg.style.zIndex = '1';
        artworkImg.style.opacity = '0';
        artworkImg.style.visibility = 'hidden';
        artworkImg.style.zIndex = '1';
      }

      const cacheEntry = getOrCreateCacheEntry(character);

      return Promise.all([
        loadAndDecodeDomImg(
          previewImg,
          character.previewImage,
          character.id,
          ''
        ),
        loadAndDecodeDomImg(
          artworkImg,
          character.artworkImage,
          character.id,
          `${character.name} expanded character artwork`
        ),
      ]).then(([previewOk, artworkOk]) => {
        const bothReady =
          Boolean(previewOk && artworkOk) &&
          isDomImgReadyForCharacter(
            previewImg,
            character.previewImage,
            character.id
          ) &&
          isDomImgReadyForCharacter(
            artworkImg,
            character.artworkImage,
            character.id
          );

        if (bothReady && cacheEntry) {
          cacheEntry.previewReady = true;
          cacheEntry.previewDecoded = true;
          cacheEntry.artworkReady = true;
          cacheEntry.artworkDecoded = true;
          cacheEntry.lastUsed = ++cacheAccessCounter;
          pruneCharacterAssetCache(isMobile, character.id);
        }

        const slotMeta = bufferSlotsRef.current[targetSlot];
        if (!slotMeta || slotMeta.charId !== character.id) {
          return false;
        }

        slotMeta.ready = bothReady;

        if (typeof opId === 'number' && opId !== operationIdRef.current) {
          return false;
        }

        return bothReady;
      });
    },
    [getSlotImgElements, isBufferSlotReadyForCharacter, isMobile]
  );

  /**
   * Measure stage, foreground sphere tile, and desktop adjacent dossier dimensions
   */
  const updateStageGeometry = useCallback(() => {
    const stageEl = stageContainerRef.current;
    const stageW = stageEl ? Math.max(280, stageEl.clientWidth) : 960;
    const stageH = stageEl ? Math.max(360, stageEl.clientHeight) : 640;

    // On desktop when stage width >= 960px, present an adjacent editorial dossier next to the 3:4 poster
    const hasAdjacentSpace = !isMobile && stageW >= 960;
    const padX = isMobile ? 14 : hasAdjacentSpace ? 36 : 28;
    const padY = isMobile ? 16 : 28;
    const availW = Math.max(220, stageW - padX * 2);
    const availH = Math.max(280, stageH - padY * 2);

    let posterH = Math.round(
      Math.min(availH, availW / ARTWORK_ASPECT_RATIO)
    );
    let posterW = Math.round(posterH * ARTWORK_ASPECT_RATIO);
    let detailsW = 0;
    let posterShiftX = 0;
    let detailsOffsetX = 0;

    if (hasAdjacentSpace) {
      const gap = 36;
      const maxCombinedW = stageW - padX * 2;
      const targetDetailsW = clamp(Math.round(stageW * 0.34), 300, 408);

      if (posterW + gap + targetDetailsW > maxCombinedW) {
        const constrainedPosterW = maxCombinedW - gap - 290;
        if (constrainedPosterW >= 320) {
          posterW = Math.min(posterW, constrainedPosterW);
          posterH = Math.round(posterW / ARTWORK_ASPECT_RATIO);
        }
      }

      detailsW = clamp(maxCombinedW - posterW - gap, 280, 408);
      if (posterW + gap + detailsW <= maxCombinedW) {
        posterShiftX = -Math.round((detailsW + gap) / 2);
        detailsOffsetX = Math.round((posterW + gap) / 2);
      } else {
        detailsW = 0;
      }
    }

    const rawTileD =
      infiniteMenuRef.current?.getFrontTileDiameter?.() ||
      (isMobile ? 204 : 260);
    const tileD = Math.round(
      clamp(rawTileD, 148, Math.min(posterW * 0.86, posterH * 0.66))
    );

    geometryRef.current = {
      stageW,
      stageH,
      tileD,
      posterW,
      posterH,
      posterShiftX,
      detailsOffsetX,
      detailsW,
    };

    const nextEnabled = detailsW > 0;
    setDesktopDossierLayout((prev) => {
      if (
        prev.enabled === nextEnabled &&
        prev.width === detailsW &&
        prev.maxHeight === posterH
      ) {
        return prev;
      }
      return {
        enabled: nextEnabled,
        width: detailsW,
        maxHeight: posterH,
      };
    });
  }, [isMobile]);

  /**
   * Pure deterministic visual derivation from progress p ∈ [0, 1].
   */
  const applyProgressToDOM = useCallback((rawP) => {
    const p = clamp(rawP, 0, 1);
    progressRef.current = p;

    const stageEl = stageContainerRef.current;
    if (stageEl) {
      stageEl.setAttribute('data-transition-progress', p.toFixed(3));
    }

    const { tileD, posterW, posterH, posterShiftX, detailsOffsetX, detailsW } =
      geometryRef.current;

    // 1. SPHERE WRAPPER: Remains 100% opaque while preview window locks on (p < 0.14),
    // then yields smoothly while the expanding window covers the stage.
    const sphereEl = sphereWrapperRef.current;
    if (sphereEl) {
      if (isGridActiveRef.current) {
        sphereEl.style.opacity = '0';
        sphereEl.style.transform = 'scale(1)';
      } else {
        const sphereFade = smoothstep(0.14, 0.82, p);
        const sphereOpacity = 1 - sphereFade;
        const sphereScale = 1 - 0.035 * sphereFade;
        sphereEl.style.opacity = sphereOpacity.toFixed(4);
        sphereEl.style.transform = `scale(${sphereScale.toFixed(4)})`;
      }
    }

    // 2. TRANSITION ROOT & STAGE BACKDROP VEIL
    const rootEl = transitionRootRef.current;
    if (rootEl) {
      if (p <= 0.001) {
        rootEl.style.opacity = '0';
        rootEl.style.visibility = 'hidden';
      } else {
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
    const maxInsetX = Math.max(0, (posterW - tileD) / 2);
    const maxInsetY = Math.max(0, (posterH - tileD) / 2);
    const startRadius = Math.round(tileD * 0.12);
    const endRadius = 12;

    const windowExpand = smoothstep(0.02, 0.94, p);
    const curInsetX = maxInsetX * (1 - windowExpand);
    const curInsetY = maxInsetY * (1 - windowExpand);
    const curRadius = startRadius + (endRadius - startRadius) * windowExpand;
    const shiftProgress = smoothstep(0.14, 0.92, p);
    const curShiftX = posterShiftX * shiftProgress;

    const windowEl = windowFrameRef.current;
    if (windowEl) {
      windowEl.style.width = `${posterW}px`;
      windowEl.style.height = `${posterH}px`;
      windowEl.style.transform = `translate3d(${curShiftX.toFixed(2)}px, 0, 0)`;
      windowEl.style.clipPath = `inset(${curInsetY.toFixed(2)}px ${curInsetX.toFixed(2)}px ${curInsetY.toFixed(2)}px ${curInsetX.toFixed(2)}px round ${curRadius.toFixed(2)}px)`;
    }

    // 4. PERSISTENT PREVIEW BASE LAYER
    const previewEl = previewLayerRef.current;
    if (previewEl) {
      const visW = posterW - 2 * curInsetX;
      const visH = posterH - 2 * curInsetY;
      const coverScale = Math.max(visW, visH) / Math.max(1, tileD);
      const previewScale = 1 + (coverScale - 1) * smoothstep(0.0, 0.88, p);
      const previewOpacity = 1 - smoothstep(0.68, 0.96, p);

      previewEl.style.width = `${tileD}px`;
      previewEl.style.height = `${tileD}px`;
      previewEl.style.opacity = previewOpacity.toFixed(4);
      previewEl.style.transform = `scale(${previewScale.toFixed(4)})`;
    }

    // 5. EXPANDED ARTWORK REVEAL LAYER
    const artworkEl = artworkLayerRef.current;
    if (artworkEl) {
      const revealProgress = smoothstep(0.08, 0.98, p);
      const easeX = 1 - Math.pow(1 - revealProgress, 1.35);
      const easeTop = 1 - Math.pow(1 - revealProgress, 1.45);
      const easeBottom = 1 - Math.pow(1 - revealProgress, 1.2);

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

      const artworkOpacity = smoothstep(0.06, 0.28, p);
      const artworkScale = 0.88 + 0.12 * smoothstep(0.04, 1.0, p);

      artworkEl.style.opacity = artworkOpacity.toFixed(4);
      artworkEl.style.transform = `scale(${artworkScale.toFixed(4)})`;
      artworkEl.style.clipPath = `inset(${artInsetTop.toFixed(2)}px ${artInsetX.toFixed(2)}px ${artInsetBottom.toFixed(2)}px ${artInsetX.toFixed(2)}px round ${artRadius.toFixed(2)}px)`;
    }

    // 6. SUBTLE EDITORIAL WINDOW FRAME BORDER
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

    // 7. DESKTOP ADJACENT EDITORIAL DOSSIER
    const detailsEl = desktopDetailsRef.current;
    if (detailsEl) {
      if (detailsW <= 0 || p <= 0.35) {
        detailsEl.style.opacity = '0';
        detailsEl.style.visibility = 'hidden';
        detailsEl.style.pointerEvents = 'none';
        detailsEl.style.transform = `translate3d(${(detailsOffsetX + 18).toFixed(2)}px, 0, 0)`;
      } else {
        const detailsAlpha = smoothstep(0.45, 0.95, p);
        const detailsSlide = (1 - smoothstep(0.45, 1.0, p)) * 18;
        detailsEl.style.opacity = detailsAlpha.toFixed(4);
        detailsEl.style.visibility = detailsAlpha > 0.02 ? 'visible' : 'hidden';
        detailsEl.style.pointerEvents = p > 0.85 ? 'auto' : 'none';
        detailsEl.style.transform = `translate3d(${(detailsOffsetX + detailsSlide).toFixed(2)}px, 0, 0)`;
      }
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

      const duration = Math.max(
        180,
        Math.round(fullDuration * Math.pow(delta, 0.85))
      );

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

  // Initialize stage geometry, ResizeObserver, initial active slot visibility, and initial DOM progress = 0
  useEffect(() => {
    updateStageGeometry();
    applyActiveSlotToDOM(activeSlotRef.current);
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
  }, [applyActiveSlotToDOM, applyProgressToDOM, updateStageGeometry]);

  // Pre-decode default character (Shoyo Hinata) directly into Buffer Slot 0 on mount
  useEffect(() => {
    if (typeof window === 'undefined' || !DEFAULT_CHARACTER) return undefined;
    let cancelled = false;

    prepareCharacterInBufferSlot(DEFAULT_CHARACTER, 0);
    preloadCharacterWithNeighbors(DEFAULT_CHARACTER_INDEX, isMobile);

    const timers = [];
    if (!isMobile) {
      const nearbyOffsets = [-2, 2, -3, 3];
      nearbyOffsets.forEach((offset, idx) => {
        const charIdx =
          (DEFAULT_CHARACTER_INDEX + offset + CHARACTERS.length) %
          CHARACTERS.length;
        const t = window.setTimeout(() => {
          if (cancelled) return;
          preloadCharacterAssets(CHARACTERS[charIdx], false);
        }, 350 + idx * 140);
        timers.push(t);
      });
    }

    return () => {
      cancelled = true;
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [isMobile, prepareCharacterInBufferSlot]);

  useEffect(() => {
    return () => {
      stopProgressAnimation();
      clearSettleTimer();
    };
  }, [clearSettleTimer, stopProgressAnimation]);

  // Sync Sphere orientation when switching back from Grid -> Sphere without reopening artwork
  useEffect(() => {
    const wasGrid = prevIsGridActiveRef.current;
    prevIsGridActiveRef.current = isGridActive;

    if (wasGrid && !isGridActive && !webglUnavailable) {
      clearSettleTimer();
      suppressAutoSettleRef.current = true;
      lastRevealedSessionCharIdRef.current = activeCharacterIdRef.current;
      const targetIdx = activeCharacterIndexRef.current;
      infiniteMenuRef.current?.navigateToItem?.(targetIdx, null, true);
      window.requestAnimationFrame(() => {
        updateStageGeometry();
        applyProgressToDOM(0);
      });
    }
  }, [
    applyProgressToDOM,
    clearSettleTimer,
    isGridActive,
    updateStageGeometry,
    webglUnavailable,
  ]);

  // Ensure stage geometry refreshes whenever artwork visibility or view mode updates
  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      updateStageGeometry();
      applyProgressToDOM(progressRef.current);
    });
    return () => window.cancelAnimationFrame(raf);
  }, [
    applyProgressToDOM,
    isGridActive,
    presentationState,
    updateStageGeometry,
  ]);

  /**
   * Forward Transition with Atomic Double-Buffered Commit
   */
  const beginCharacterArtworkReveal = useCallback(
    (char, index) => {
      if (!char) return;
      if (
        artworkDragRef.current.active ||
        (!isGridActiveRef.current && isMovingRef.current) ||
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

      if (
        (presentationStateRef.current === ARCHIVE_STATES.REVEALING_ARTWORK ||
          presentationStateRef.current === ARCHIVE_STATES.ARTWORK_ACTIVE) &&
        displayedCharacterRef.current?.id === resolvedChar.id &&
        isBufferSlotReadyForCharacter(activeSlotRef.current, resolvedChar)
      ) {
        return;
      }

      clearSettleTimer();
      const opId = ++operationIdRef.current;

      activeCharacterIdRef.current = resolvedChar.id;
      activeCharacterIndexRef.current = normIndex;
      latestSettledCharRef.current = resolvedChar;
      latestSettledIndexRef.current = normIndex;
      setActiveCharacterIndex(normIndex);
      setActiveCharacterId(resolvedChar.id);
      setMobileDetailsOpen(false);
      preloadCharacterWithNeighbors(normIndex, isMobile);

      const currentActiveSlot = activeSlotRef.current;
      const alternateSlot = 1 - currentActiveSlot;
      let targetSlot = alternateSlot;

      if (isBufferSlotReadyForCharacter(currentActiveSlot, resolvedChar)) {
        targetSlot = currentActiveSlot;
      } else if (isBufferSlotReadyForCharacter(alternateSlot, resolvedChar)) {
        targetSlot = alternateSlot;
      }

      const wasAlreadyExpanded =
        progressRef.current >= 0.98 &&
        (presentationStateRef.current === ARCHIVE_STATES.ARTWORK_ACTIVE ||
          presentationStateRef.current === ARCHIVE_STATES.REVEALING_ARTWORK);

      const commitAndStartReveal = () => {
        if (
          opId !== operationIdRef.current ||
          (!isGridActiveRef.current && isMovingRef.current) ||
          artworkDragRef.current.active ||
          latestSettledCharRef.current?.id !== resolvedChar.id
        ) {
          return;
        }

        if (!isBufferSlotReadyForCharacter(targetSlot, resolvedChar)) {
          updatePresentationState(ARCHIVE_STATES.EXPLORING);
          return;
        }

        // If already open in Grid mode and stepping Prev/Next, swap atomically in place at p = 1
        if (wasAlreadyExpanded && isGridActiveRef.current) {
          activeSlotRef.current = targetSlot;
          applyActiveSlotToDOM(targetSlot);
          setActiveSlot(targetSlot);
          displayedCharacterRef.current = resolvedChar;
          setDisplayedCharacter(resolvedChar);
          lastRevealedSessionCharIdRef.current = resolvedChar.id;
          applyProgressToDOM(1);
          updatePresentationState(ARCHIVE_STATES.ARTWORK_ACTIVE);
          return;
        }

        applyProgressToDOM(0);

        activeSlotRef.current = targetSlot;
        applyActiveSlotToDOM(targetSlot);
        setActiveSlot(targetSlot);

        displayedCharacterRef.current = resolvedChar;
        setDisplayedCharacter(resolvedChar);
        lastRevealedSessionCharIdRef.current = resolvedChar.id;

        updatePresentationState(ARCHIVE_STATES.REVEALING_ARTWORK);

        const startRevealFrame = () => {
          if (
            opId !== operationIdRef.current ||
            (!isGridActiveRef.current && isMovingRef.current) ||
            artworkDragRef.current.active ||
            displayedCharacterRef.current?.id !== resolvedChar.id
          ) {
            return;
          }
          updateStageGeometry();
          animateProgressTo(1, () => {
            if (
              opId === operationIdRef.current &&
              presentationStateRef.current === ARCHIVE_STATES.REVEALING_ARTWORK
            ) {
              updatePresentationState(ARCHIVE_STATES.ARTWORK_ACTIVE);
              transitionRootRef.current?.focus({ preventScroll: true });
            }
          });
        };

        if (isGridActiveRef.current) {
          // Wait one layout commit so the Grid collapses into the fixed exhibition stage before measuring
          window.requestAnimationFrame(() => {
            window.requestAnimationFrame(startRevealFrame);
          });
        } else {
          window.requestAnimationFrame(startRevealFrame);
        }
      };

      if (isBufferSlotReadyForCharacter(targetSlot, resolvedChar)) {
        commitAndStartReveal();
        return;
      }

      if (!wasAlreadyExpanded) {
        updatePresentationState(ARCHIVE_STATES.CHARACTER_SETTLING);
      }

      prepareCharacterInBufferSlot(resolvedChar, targetSlot, opId).then(
        (ready) => {
          if (opId !== operationIdRef.current) {
            return;
          }
          if (!ready) {
            if (
              presentationStateRef.current === ARCHIVE_STATES.CHARACTER_SETTLING
            ) {
              updatePresentationState(ARCHIVE_STATES.EXPLORING);
            }
            return;
          }
          commitAndStartReveal();
        }
      );
    },
    [
      animateProgressTo,
      applyActiveSlotToDOM,
      applyProgressToDOM,
      clearSettleTimer,
      isBufferSlotReadyForCharacter,
      isMobile,
      prepareCharacterInBufferSlot,
      updatePresentationState,
      updateStageGeometry,
    ]
  );

  /**
   * Reverse Transition: Fold the currently active artwork back into sphere/grid
   */
  const reverseToSpherePreview = useCallback(
    (restoreFocus = false) => {
      const currentState = presentationStateRef.current;
      if (
        currentState === ARCHIVE_STATES.EXPLORING ||
        currentState === ARCHIVE_STATES.REVERSING_TO_PREVIEW
      ) {
        return;
      }

      clearSettleTimer();
      setMobileDetailsOpen(false);
      const opId = ++operationIdRef.current;
      if (!isGridActiveRef.current) {
        infiniteMenuRef.current?.wake?.();
      }

      const focusBack = () => {
        if (!restoreFocus) return;
        if (isGridActiveRef.current) {
          window.requestAnimationFrame(() => {
            const cardEl = gridCardRefs.current[activeCharacterIdRef.current];
            cardEl?.focus?.({ preventScroll: true });
          });
        } else {
          infiniteMenuRef.current?.getRoot?.()?.focus({ preventScroll: true });
        }
      };

      if (progressRef.current <= 0.002) {
        stopProgressAnimation();
        applyProgressToDOM(0);
        updatePresentationState(ARCHIVE_STATES.EXPLORING);
        focusBack();
        return;
      }

      updatePresentationState(ARCHIVE_STATES.REVERSING_TO_PREVIEW);

      animateProgressTo(0, () => {
        if (opId !== operationIdRef.current) return;

        updatePresentationState(ARCHIVE_STATES.EXPLORING);
        focusBack();

        if (
          !isGridActiveRef.current &&
          !suppressAutoSettleRef.current &&
          !isTouchModeActive() &&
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
              !isGridActiveRef.current &&
              !suppressAutoSettleRef.current &&
              !isTouchModeActive() &&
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
      isTouchModeActive,
      stopProgressAnimation,
      updatePresentationState,
    ]
  );

  const scheduleCharacterSettle = useCallback(
    (resolvedChar, normIndex) => {
      if (isGridActiveRef.current || suppressAutoSettleRef.current) return;
      if (!resolvedChar || !hasUserInteractedRef.current) return;
      if (isTouchModeActive()) return;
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
          !isGridActiveRef.current &&
          !suppressAutoSettleRef.current &&
          !isTouchModeActive() &&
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
    [
      beginCharacterArtworkReveal,
      clearSettleTimer,
      isTouchModeActive,
      updatePresentationState,
    ]
  );

  const handleFocusCandidate = useCallback(
    (item, index) => {
      if (isGridActiveRef.current) return;
      const normIndex =
        typeof index === 'number' && index >= 0
          ? index % CHARACTERS.length
          : DEFAULT_CHARACTER_INDEX;
      const resolvedChar = item || CHARACTERS[normIndex];
      if (!resolvedChar) return;

      activeCharacterIdRef.current = resolvedChar.id;
      activeCharacterIndexRef.current = normIndex;
      latestSettledCharRef.current = resolvedChar;
      latestSettledIndexRef.current = normIndex;
      setActiveCharacterIndex(normIndex);
      setActiveCharacterId(resolvedChar.id);
      preloadCharacterWithNeighbors(normIndex, isMobile);
    },
    [isMobile]
  );

  const handleMovementChange = useCallback(
    (moving, currentItem, currentIndex, pointerType) => {
      if (isGridActiveRef.current) return;
      if (pointerType) syncPointerMode(pointerType);
      isMovingRef.current = moving;
      setIsMoving(moving);

      if (moving) {
        lastRevealedSessionCharIdRef.current = null;
        clearSettleTimer();
        if (
          presentationStateRef.current === ARCHIVE_STATES.CHARACTER_SETTLING
        ) {
          operationIdRef.current += 1;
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
      activeCharacterIndexRef.current = normIndex;
      if (pendingNavCharIdRef.current === resolvedChar.id) {
        pendingNavCharIdRef.current = null;
      }
      setActiveCharacterIndex(normIndex);
      setActiveCharacterId(resolvedChar.id);
      preloadCharacterWithNeighbors(normIndex, isMobile);

      scheduleCharacterSettle(resolvedChar, normIndex);
    },
    [
      clearSettleTimer,
      isMobile,
      scheduleCharacterSettle,
      syncPointerMode,
      updatePresentationState,
    ]
  );

  const handleInteractionCancel = useCallback(() => {
    clearSettleTimer();
    if (presentationStateRef.current === ARCHIVE_STATES.CHARACTER_SETTLING) {
      operationIdRef.current += 1;
      updatePresentationState(ARCHIVE_STATES.EXPLORING);
    }
  }, [clearSettleTimer, updatePresentationState]);

  const handleActiveChange = useCallback(
    (item, index) => {
      if (isGridActiveRef.current) return;
      const normIndex =
        typeof index === 'number' && index >= 0
          ? index % CHARACTERS.length
          : DEFAULT_CHARACTER_INDEX;
      const resolvedChar = item || CHARACTERS[normIndex];
      if (!resolvedChar) return;

      latestSettledCharRef.current = resolvedChar;
      latestSettledIndexRef.current = normIndex;
      activeCharacterIdRef.current = resolvedChar.id;
      activeCharacterIndexRef.current = normIndex;
      setActiveCharacterIndex(normIndex);
      setActiveCharacterId(resolvedChar.id);
      preloadCharacterWithNeighbors(normIndex, isMobile);

      scheduleCharacterSettle(resolvedChar, normIndex);
    },
    [isMobile, scheduleCharacterSettle]
  );

  const handleItemClick = useCallback(
    (item, index, pointerType) => {
      if (pointerType) syncPointerMode(pointerType);
      if (
        presentationStateRef.current === ARCHIVE_STATES.REVERSING_TO_PREVIEW ||
        (!isGridActiveRef.current && isMovingRef.current)
      ) {
        return;
      }
      suppressAutoSettleRef.current = false;
      hasUserInteractedRef.current = true;
      const normIndex =
        typeof index === 'number' && index >= 0
          ? index % CHARACTERS.length
          : DEFAULT_CHARACTER_INDEX;
      const resolvedChar = item || CHARACTERS[normIndex];
      if (!resolvedChar) return;
      beginCharacterArtworkReveal(resolvedChar, normIndex);
    },
    [beginCharacterArtworkReveal, syncPointerMode]
  );

  const markSphereInteraction = useCallback(
    (e) => {
      if (e?.pointerType) {
        syncPointerMode(e.pointerType);
        if (e.pointerType === 'touch') {
          clearSettleTimer();
        }
      }
      suppressAutoSettleRef.current = false;
      pendingNavCharIdRef.current = null;
      hasUserInteractedRef.current = true;
      lastRevealedSessionCharIdRef.current = null;
    },
    [clearSettleTimer, syncPointerMode]
  );

  const releaseTransitionCapture = useCallback((el, pointerId) => {
    const dragState = artworkDragRef.current;
    if (!dragState.captured) return;
    dragState.captured = false;
    try {
      if (el?.hasPointerCapture?.(pointerId)) {
        el.releasePointerCapture(pointerId);
      }
    } catch {
      // Ignore invalid pointer capture release on interrupted touch gestures
    }
  }, []);

  const handleTransitionPointerDown = useCallback(
    (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;

      const currentState = presentationStateRef.current;
      if (
        currentState !== ARCHIVE_STATES.ARTWORK_ACTIVE &&
        currentState !== ARCHIVE_STATES.REVEALING_ARTWORK
      ) {
        return;
      }

      // In Grid mode, keep pointer drag calm (users close via ×, Escape, or Prev/Next arrows)
      if (isGridActiveRef.current) return;

      if (e.pointerType === 'touch') {
        artworkTouchPointersRef.current.add(e.pointerId);
        if (artworkTouchPointersRef.current.size > 1) {
          const prev = artworkDragRef.current;
          if (prev.active && prev.routedToSphere) {
            infiniteMenuRef.current?.endExternalDrag?.(
              prev.pointerId,
              e.clientX,
              e.clientY,
              true
            );
          }
          releaseTransitionCapture(e.currentTarget, prev.pointerId);
          artworkDragRef.current.active = false;
          artworkDragRef.current.routedToSphere = false;
          artworkDragRef.current.gestureState = GESTURE.PAGE_SCROLL;
          return;
        }
      }

      syncPointerMode(e.pointerType || 'mouse');
      const isTouch = e.pointerType === 'touch';
      let captured = false;

      if (!isTouch) {
        try {
          e.currentTarget.setPointerCapture?.(e.pointerId);
          captured = true;
        } catch {
          captured = false;
        }
      }

      artworkDragRef.current = {
        active: true,
        gestureState: isTouch ? GESTURE.PENDING : GESTURE.SPHERE_DRAG,
        pointerId: e.pointerId,
        pointerType: e.pointerType || 'mouse',
        startX: e.clientX,
        startY: e.clientY,
        routedToSphere: false,
        captured,
      };
    },
    [releaseTransitionCapture, syncPointerMode]
  );

  const handleTransitionPointerMove = useCallback(
    (e) => {
      const dragState = artworkDragRef.current;
      if (!dragState.active || e.pointerId !== dragState.pointerId) return;
      if (e.pointerType === 'touch' && artworkTouchPointersRef.current.size > 1) {
        return;
      }
      if (dragState.gestureState === GESTURE.PAGE_SCROLL) return;

      const totalDx = e.clientX - dragState.startX;
      const totalDy = e.clientY - dragState.startY;
      const dist = Math.hypot(totalDx, totalDy);

      if (dragState.gestureState === GESTURE.PENDING) {
        if (dist < GESTURE_THRESHOLD_PX) return;
        if (Math.abs(totalDx) > Math.abs(totalDy) * GESTURE_HORIZONTAL_RATIO) {
          dragState.gestureState = GESTURE.SPHERE_DRAG;
          try {
            e.currentTarget.setPointerCapture?.(e.pointerId);
            dragState.captured = true;
          } catch {
            dragState.captured = false;
          }
        } else {
          dragState.gestureState = GESTURE.PAGE_SCROLL;
          return;
        }
      }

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

  const handleTransitionPointerUp = useCallback(
    (e) => {
      if (e.pointerType === 'touch') {
        artworkTouchPointersRef.current.delete(e.pointerId);
      }
      const dragState = artworkDragRef.current;
      if (!dragState.active || e.pointerId !== dragState.pointerId) return;

      const wasRouted = dragState.routedToSphere;
      dragState.active = false;
      dragState.routedToSphere = false;
      dragState.gestureState = GESTURE.IDLE;
      dragState.pointerId = -1;
      releaseTransitionCapture(e.currentTarget, e.pointerId);

      if (wasRouted) {
        infiniteMenuRef.current?.endExternalDrag?.(
          e.pointerId,
          e.clientX,
          e.clientY,
          false
        );
      }
    },
    [releaseTransitionCapture]
  );

  const handleTransitionPointerCancel = useCallback(
    (e) => {
      if (e.pointerType === 'touch') {
        artworkTouchPointersRef.current.delete(e.pointerId);
      }
      const dragState = artworkDragRef.current;
      if (!dragState.active || e.pointerId !== dragState.pointerId) return;

      const wasRouted = dragState.routedToSphere;
      dragState.active = false;
      dragState.routedToSphere = false;
      dragState.gestureState = GESTURE.IDLE;
      dragState.pointerId = -1;
      releaseTransitionCapture(e.currentTarget, e.pointerId);

      if (wasRouted) {
        infiniteMenuRef.current?.endExternalDrag?.(
          e.pointerId,
          e.clientX,
          e.clientY,
          true
        );
      }
      handleInteractionCancel();
    },
    [handleInteractionCancel, releaseTransitionCapture]
  );

  const handleTransitionLostPointerCapture = useCallback((e) => {
    if (e.pointerType === 'touch') {
      artworkTouchPointersRef.current.delete(e.pointerId);
    }
    const dragState = artworkDragRef.current;
    if (!dragState.active || e.pointerId !== dragState.pointerId) return;
    dragState.captured = false;
    const wasRouted = dragState.routedToSphere;
    dragState.active = false;
    dragState.routedToSphere = false;
    dragState.gestureState = GESTURE.IDLE;
    dragState.pointerId = -1;
    if (wasRouted) {
      infiniteMenuRef.current?.endExternalDrag?.(
        e.pointerId,
        e.clientX,
        e.clientY,
        true
      );
    }
  }, []);

  const handleCloseArtwork = useCallback(
    (e) => {
      e?.stopPropagation?.();
      lastRevealedSessionCharIdRef.current = activeCharacterIdRef.current;
      clearSettleTimer();
      reverseToSpherePreview(true);
    },
    [clearSettleTimer, reverseToSpherePreview]
  );

  const handleNavButtonPointerDown = useCallback((e) => {
    lastButtonPointerTypeRef.current = e.pointerType || null;
  }, []);

  const handleStepPlayer = useCallback(
    (step, e) => {
      const activeList =
        isGridActiveRef.current && filteredGridEntries.length > 0
          ? filteredGridEntries
          : NAVIGATION_ORDER;
      const len = activeList.length;
      if (!len) return;

      const activatingType =
        lastButtonPointerTypeRef.current ||
        e?.nativeEvent?.pointerType ||
        (e?.detail === 0 ? 'keyboard' : isTouchModeActive() ? 'touch' : 'mouse');
      lastButtonPointerTypeRef.current = null;

      syncPointerMode(activatingType);
      suppressAutoSettleRef.current = false;
      hasUserInteractedRef.current = true;
      lastRevealedSessionCharIdRef.current = null;
      clearSettleTimer();

      const baseId =
        pendingNavCharIdRef.current ||
        activeCharacterIdRef.current ||
        DEFAULT_CHARACTER_ID;
      const currentOrderIdx = activeList.findIndex(
        (entry) => entry.id === baseId
      );
      const safeStart = currentOrderIdx >= 0 ? currentOrderIdx : 0;
      const nextOrderIdx = (safeStart + step + len) % len;
      const target = activeList[nextOrderIdx];

      pendingNavCharIdRef.current = target.id;
      activeCharacterIdRef.current = target.id;
      activeCharacterIndexRef.current = target.charIndex;
      latestSettledCharRef.current = target.char;
      latestSettledIndexRef.current = target.charIndex;
      setActiveCharacterIndex(target.charIndex);
      setActiveCharacterId(target.id);
      preloadCharacterWithNeighbors(target.charIndex, isMobile);

      const isExpanded =
        presentationStateRef.current === ARCHIVE_STATES.ARTWORK_ACTIVE ||
        presentationStateRef.current === ARCHIVE_STATES.REVEALING_ARTWORK;

      if (isGridActiveRef.current) {
        if (isExpanded) {
          beginCharacterArtworkReveal(target.char, target.charIndex);
        }
        return;
      }

      if (isExpanded) {
        reverseToSpherePreview(false);
      }

      infiniteMenuRef.current?.navigateToItem?.(
        target.charIndex,
        activatingType
      );
    },
    [
      beginCharacterArtworkReveal,
      clearSettleTimer,
      filteredGridEntries,
      isMobile,
      isTouchModeActive,
      reverseToSpherePreview,
      syncPointerMode,
    ]
  );

  const handleSelectGridCard = useCallback(
    (entry) => {
      if (!entry?.char) return;
      hasUserInteractedRef.current = true;
      clearSettleTimer();

      beginCharacterArtworkReveal(entry.char, entry.charIndex);

      // Wait for stage collapse layout commit, then ensure the exhibition stage is cleanly in view
      window.requestAnimationFrame(() => {
        const stageEl = stageContainerRef.current;
        if (!stageEl || typeof window === 'undefined') return;
        const rect = stageEl.getBoundingClientRect();
        const navH =
          Number.parseFloat(
            getComputedStyle(document.documentElement).getPropertyValue(
              '--nav-height'
            )
          ) || 72;
        if (rect.top < navH + 6 || rect.bottom > window.innerHeight) {
          const targetTop = Math.max(0, rect.top + window.scrollY - navH - 12);
          window.scrollTo({
            top: targetTop,
            behavior: prefersReducedMotion ? 'auto' : 'smooth',
          });
        }
      });
    },
    [beginCharacterArtworkReveal, clearSettleTimer, prefersReducedMotion]
  );

  const activeCharacter = useMemo(() => {
    return (
      CHARACTERS[activeCharacterIndex] ||
      CHARACTERS.find((c) => c.id === activeCharacterId) ||
      DEFAULT_CHARACTER
    );
  }, [activeCharacterIndex, activeCharacterId]);

  const handleInspectActive = useCallback(() => {
    if (!activeCharacter) return;
    suppressAutoSettleRef.current = false;
    hasUserInteractedRef.current = true;
    clearSettleTimer();
    if (!isGridActiveRef.current && isMovingRef.current) {
      infiniteMenuRef.current?.navigateToItem?.(
        activeCharacterIndexRef.current,
        null,
        true
      );
      isMovingRef.current = false;
      setIsMoving(false);
    }
    beginCharacterArtworkReveal(activeCharacter, activeCharacterIndex);
  }, [
    activeCharacter,
    activeCharacterIndex,
    beginCharacterArtworkReveal,
    clearSettleTimer,
  ]);

  const handleSwitchViewMode = useCallback(
    (nextMode) => {
      if (webglUnavailable || nextMode === viewMode) return;

      // Invalidate pending async decode / reveal / settle operations
      operationIdRef.current += 1;
      clearSettleTimer();
      stopProgressAnimation();

      // Prevent desktop auto-settle from immediately reopening after view switches
      suppressAutoSettleRef.current = true;
      lastRevealedSessionCharIdRef.current = activeCharacterIdRef.current;
      pendingNavCharIdRef.current = null;

      // Cancel any in-flight drag or sphere motion
      artworkTouchPointersRef.current.clear();
      artworkDragRef.current.active = false;
      artworkDragRef.current.routedToSphere = false;
      artworkDragRef.current.gestureState = GESTURE.IDLE;
      artworkDragRef.current.pointerId = -1;
      artworkDragRef.current.captured = false;
      isMovingRef.current = false;
      setIsMoving(false);

      // Immediately close expanded artwork and dismiss associated dossier cleanly
      setMobileDetailsOpen(false);
      applyProgressToDOM(0);
      updatePresentationState(ARCHIVE_STATES.EXPLORING);

      // Restore focus safely if active element was inside the closing transition overlay
      if (
        typeof document !== 'undefined' &&
        transitionRootRef.current?.contains(document.activeElement)
      ) {
        const targetBtn =
          nextMode === 'grid'
            ? gridSwitchBtnRef.current
            : sphereSwitchBtnRef.current;
        targetBtn?.focus?.({ preventScroll: true });
      }

      isGridActiveRef.current = nextMode === 'grid';
      setViewMode(nextMode);
    },
    [
      applyProgressToDOM,
      clearSettleTimer,
      stopProgressAnimation,
      updatePresentationState,
      viewMode,
      webglUnavailable,
    ]
  );

  const handleTransitionWheel = useCallback(
    (e) => {
      if (isGridActiveRef.current) return;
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
   * Keyboard Accessibility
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

      if (isGridActiveRef.current) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
          e.preventDefault();
          handleStepPlayer(1);
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          e.preventDefault();
          handleStepPlayer(-1);
        }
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
  }, [handleStepPlayer, reverseToSpherePreview]);

  const currentTransitionChar =
    displayedCharacter || activeCharacter || DEFAULT_CHARACTER;

  const activeArchiveEntry =
    ARCHIVE_ENTRY_BY_ID.get(activeCharacter?.id) || NAVIGATION_ORDER[0];
  const transitionArchiveEntry =
    ARCHIVE_ENTRY_BY_ID.get(currentTransitionChar?.id) || activeArchiveEntry;

  const activeTeamMeta = getTeamMeta(activeCharacter?.team);
  const transitionTeamMeta = getTeamMeta(currentTransitionChar?.team);

  const isArtworkCapturingInput =
    presentationState === ARCHIVE_STATES.REVEALING_ARTWORK ||
    presentationState === ARCHIVE_STATES.ARTWORK_ACTIVE;

  const isSphereCapturingInput =
    !isGridActive &&
    (presentationState === ARCHIVE_STATES.EXPLORING ||
      presentationState === ARCHIVE_STATES.CHARACTER_SETTLING ||
      presentationState === ARCHIVE_STATES.REVERSING_TO_PREVIEW);

  // Conservative sphere configuration: improves visibility of neighboring portraits
  // and communicates spherical depth while keeping the centered portrait dominant.
  const sphereConfig = useMemo(() => {
    if (isMobile) {
      return {
        count: 72,
        tileSize: 0.72,
        roundness: 0.12,
        zoom: 1.32,
        pullBack: 0.85,
        stretch: 0.55,
        inertia: 0.55,
        dim: 0.2,
      };
    }
    return {
      count: 108,
      tileSize: 0.72,
      roundness: 0.12,
      zoom: 1.24,
      pullBack: 0.88,
      stretch: 0.6,
      inertia: 0.55,
      dim: 0.22,
    };
  }, [isMobile]);

  const slot0VisibleStyle = useMemo(
    () => ({
      opacity: activeSlot === 0 ? 1 : 0,
      visibility: activeSlot === 0 ? 'visible' : 'hidden',
      zIndex: activeSlot === 0 ? 2 : 1,
    }),
    [activeSlot]
  );

  const slot1VisibleStyle = useMemo(
    () => ({
      opacity: activeSlot === 1 ? 1 : 0,
      visibility: activeSlot === 1 ? 'visible' : 'hidden',
      zIndex: activeSlot === 1 ? 2 : 1,
    }),
    [activeSlot]
  );

  const isTransitionStageActive =
    presentationState !== ARCHIVE_STATES.EXPLORING;

  const stageFixedHeight =
    !isGridActive || isTransitionStageActive
      ? 'h-[460px] sm:h-[580px] lg:h-[640px] max-h-[calc(100dvh-var(--nav-height,68px)-64px)] min-h-[420px]'
      : 'min-h-[440px] sm:min-h-[540px]';

  return (
    <section
      id="characters"
      aria-label="Character Archive"
      className="py-20 sm:py-28 px-4 sm:px-6 lg:px-8 paper-canvas relative theme-border-b overflow-x-clip"
    >
      <div className="max-w-7xl mx-auto relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-10">
          <ScrollReveal
            variant="eyebrow"
            className="flex items-center justify-center gap-2 text-xs font-medium text-[var(--text-muted)] mb-4"
          >
            <span className="font-mono text-[var(--accent-primary)]">02</span>
            <span aria-hidden="true">·</span>
            <span>Roster</span>
            <span aria-hidden="true">·</span>
            <span>Karasuno &amp; Rivals</span>
          </ScrollReveal>

          <HeadingReveal
            as="h2"
            primaryText="Meet the"
            accentText="players"
            className="font-display text-[clamp(2.4rem,5.5vw,4.5rem)] leading-[0.98] text-[var(--text-primary)] mb-5"
          />

          <LeadTextReveal
            text="Explore sixteen players from Karasuno, Nekoma and Aoba Johsai. Every player brings a different story to the court."
            className="text-[var(--text-secondary)] text-base sm:text-lg leading-[1.65] max-w-[58ch] mx-auto"
          />
        </div>

        {/* Exhibition Toolbar: Team Filters (in Grid) + Compact View Switch */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
          {/* Left slot: Team filters in Grid mode, or quiet exhibition roster index in Sphere mode */}
          <div className="min-h-[44px] flex items-center flex-wrap gap-1.5 sm:gap-2">
            {isGridActive && !isTransitionStageActive ? (
              <motion.div
                key="team-filters"
                initial={prefersReducedMotion ? false : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: prefersReducedMotion ? 0.01 : 0.18,
                  ease: MOTION_TOKENS.ease.editorial,
                }}
                role="group"
                aria-label="Filter players by school"
                className="flex flex-wrap items-center gap-1.5"
              >
                {TEAM_FILTERS.map((filter) => {
                  const isSelected = teamFilter === filter.id;
                  const teamColor =
                    filter.id === 'karasuno'
                      ? 'var(--team-karasuno)'
                      : filter.id === 'nekoma'
                        ? 'var(--rival-nekoma)'
                        : filter.id === 'aobajohsai'
                          ? 'var(--rival-aobajohsai)'
                          : 'var(--accent-primary)';
                  const teamSoft =
                    filter.id === 'karasuno'
                      ? 'var(--team-karasuno-soft)'
                      : filter.id === 'nekoma'
                        ? 'var(--rival-nekoma-soft)'
                        : filter.id === 'aobajohsai'
                          ? 'var(--rival-aobajohsai-soft)'
                          : 'var(--accent-soft)';
                  const teamText =
                    filter.id === 'karasuno'
                      ? 'var(--team-karasuno-text)'
                      : filter.id === 'nekoma'
                        ? 'var(--rival-nekoma-text)'
                        : filter.id === 'aobajohsai'
                          ? 'var(--rival-aobajohsai-text)'
                          : 'var(--text-primary)';

                  return (
                    <button
                      key={filter.id}
                      type="button"
                      onClick={() => setTeamFilter(filter.id)}
                      aria-pressed={isSelected}
                      style={
                        isSelected
                          ? {
                              backgroundColor: teamSoft,
                              borderColor: teamColor,
                              color: teamText,
                            }
                          : undefined
                      }
                      className={`min-h-[40px] px-3.5 rounded-full text-xs sm:text-[13px] font-medium border inline-flex items-center gap-2 transition-colors duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] ${
                        isSelected
                          ? 'font-semibold'
                          : 'bg-[var(--bg-card)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {filter.id !== 'all' && (
                        <span
                          aria-hidden="true"
                          style={{ backgroundColor: teamColor }}
                          className="w-1.5 h-1.5 rounded-full shrink-0"
                        />
                      )}
                      <span>{filter.label}</span>
                    </button>
                  );
                })}
              </motion.div>
            ) : (
              <motion.div
                key="sphere-status"
                initial={prefersReducedMotion ? false : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: prefersReducedMotion ? 0.01 : 0.18,
                  ease: MOTION_TOKENS.ease.editorial,
                }}
                className="flex items-center gap-2.5 text-xs font-mono text-[var(--text-muted)]"
              >
                <span
                  aria-hidden="true"
                  style={{ backgroundColor: activeTeamMeta.accent }}
                  className="w-2 h-2 rounded-full transition-colors duration-200"
                />
                <span>
                  <span className="hidden sm:inline">Interactive Exhibition · </span>
                  16 Players
                </span>
              </motion.div>
            )}
          </div>

          {/* Right slot: Compact Sphere / Grid View Switch */}
          <div className="flex items-center justify-between sm:justify-end gap-2">
            {!webglUnavailable ? (
              <div
                role="group"
                aria-label="Character Archive view mode"
                className="inline-flex items-center p-1 rounded-full bg-[var(--bg-card)] border border-[var(--border-subtle)] shadow-xs"
              >
                <button
                  ref={sphereSwitchBtnRef}
                  type="button"
                  onClick={() => handleSwitchViewMode('sphere')}
                  aria-pressed={viewMode === 'sphere'}
                  className={`min-h-[38px] px-3.5 rounded-full text-xs sm:text-[13px] font-medium inline-flex items-center gap-1.5 transition-colors duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] ${
                    viewMode === 'sphere'
                      ? 'bg-[var(--text-primary)] text-[var(--bg-canvas)] shadow-xs'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <Orbit className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Sphere</span>
                </button>
                <button
                  ref={gridSwitchBtnRef}
                  type="button"
                  onClick={() => handleSwitchViewMode('grid')}
                  aria-pressed={viewMode === 'grid'}
                  className={`min-h-[38px] px-3.5 rounded-full text-xs sm:text-[13px] font-medium inline-flex items-center gap-1.5 transition-colors duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] ${
                    viewMode === 'grid'
                      ? 'bg-[var(--text-primary)] text-[var(--bg-canvas)] shadow-xs'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Grid</span>
                </button>
              </div>
            ) : (
              <span className="text-xs font-mono text-[var(--text-muted)] px-3 py-1.5 rounded-full bg-[var(--bg-card)] border border-[var(--border-subtle)]">
                Grid Mode · WebGL Unavailable
              </span>
            )}
          </div>
        </div>

        {/* Interactive Stage Container */}
        <div
          ref={stageContainerRef}
          data-presentation-state={presentationState}
          data-view-mode={isGridActive ? 'grid' : 'sphere'}
          data-active-character={activeCharacter?.id}
          data-displayed-character={currentTransitionChar?.id}
          data-active-buffer={activeSlot}
          data-moving={!isGridActive && isMoving ? 'true' : 'false'}
          data-transition-progress="0.000"
          className={`relative w-full ${stageFixedHeight} rounded-2xl overflow-hidden bg-[var(--bg-card)] theme-border shadow-[var(--shadow-card)] select-none`}
        >
          {/* Subtle Architectural Stage Framing behind Sphere (reduces empty void without adding clutter) */}
          {!isGridActive && !isArtworkCapturingInput && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-0 overflow-hidden flex items-center justify-center"
            >
              <div
                style={{
                  background: `radial-gradient(circle at center, ${activeTeamMeta.soft} 0%, transparent 62%)`,
                  transition: prefersReducedMotion
                    ? 'none'
                    : 'background 320ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
                className="w-[82%] max-w-[680px] aspect-square rounded-full opacity-70"
              />
              <div className="absolute w-[min(78%,490px)] aspect-square rounded-full border border-[var(--border-subtle)]/65" />
              <div className="absolute inset-x-8 sm:inset-x-14 top-1/2 h-px bg-[var(--border-subtle)]/35" />
            </div>
          )}

          {/* STATE A1 — EXPLORATION SPHERE (Mounted permanently to preserve WebGL2 context, orientation & inertia; paused in Grid mode) */}
          {!webglUnavailable && (
            <div
              ref={sphereWrapperRef}
              inert={isGridActive || isArtworkCapturingInput}
              onPointerDownCapture={markSphereInteraction}
              onKeyDownCapture={(e) => {
                if (
                  e.key === 'ArrowRight' ||
                  e.key === 'ArrowLeft' ||
                  e.key === 'ArrowUp' ||
                  e.key === 'ArrowDown' ||
                  e.key === 'Enter'
                ) {
                  syncPointerMode('keyboard');
                  markSphereInteraction();
                }
              }}
              aria-hidden={isGridActive || isArtworkCapturingInput}
              style={{
                willChange: 'transform, opacity',
              }}
              className={`transition-opacity ${
                prefersReducedMotion ? 'duration-0' : 'duration-200 ease-out'
              } ${
                isGridActive
                  ? 'absolute top-0 inset-x-0 h-[460px] sm:h-[580px] lg:h-[640px] opacity-0 invisible pointer-events-none z-0'
                  : `absolute inset-0 w-full h-full opacity-100 visible ${
                      isSphereCapturingInput
                        ? 'pointer-events-auto z-10'
                        : 'pointer-events-none z-0'
                    }`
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
                paused={isGridActive}
                theme={isDark ? 'dark' : 'light'}
                accentColor={isDark ? '#FF6E40' : '#D94E1F'}
                backgroundColor="transparent"
                onActiveChange={handleActiveChange}
                onFocusCandidate={handleFocusCandidate}
                onItemClick={handleItemClick}
                onMovementChange={handleMovementChange}
                onInteractionCancel={handleInteractionCancel}
                onWebGLError={() => setWebglUnavailable(true)}
              />
            </div>
          )}

          {/* STATE A2 — EDITORIAL GRID EXPLORATION (Active in Grid mode or WebGL-unavailable fallback) */}
          {isGridActive && !isTransitionStageActive && (
            <div className="relative z-10 w-full p-4 sm:p-6 lg:p-8">
              <motion.div
                key={teamFilter}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: prefersReducedMotion ? 0.01 : 0.24,
                  ease: MOTION_TOKENS.ease.editorial,
                }}
                className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4 lg:gap-5"
              >
                {filteredGridEntries.map((entry, idx) => {
                  const { char } = entry;
                  const teamMeta = getTeamMeta(char.team);
                  const isSelected = activeCharacter?.id === char.id;

                  return (
                    <motion.button
                      key={char.id}
                      ref={(el) => {
                        if (el) gridCardRefs.current[char.id] = el;
                      }}
                      type="button"
                      initial={
                        prefersReducedMotion ? false : { opacity: 0, y: 10 }
                      }
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: prefersReducedMotion ? 0.01 : 0.26,
                        delay: prefersReducedMotion
                          ? 0
                          : Math.min(idx * 0.022, 0.22),
                        ease: MOTION_TOKENS.ease.editorial,
                      }}
                      onClick={() => handleSelectGridCard(entry)}
                      aria-pressed={isSelected}
                      aria-label={`Inspect ${char.name}, number ${char.number}, ${char.team}`}
                      style={
                        isSelected
                          ? {
                              borderColor: teamMeta.accent,
                              boxShadow: `0 0 0 1px ${teamMeta.rim}`,
                            }
                          : undefined
                      }
                      className={`archive-grid-card group relative flex flex-col text-left rounded-xl overflow-hidden border bg-[var(--bg-card-elevated)] transition-colors duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] ${
                        isSelected
                          ? 'border-[var(--accent-primary)]'
                          : 'border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      {/* Preserved 1:1 original portrait asset with zero overlapping badges */}
                      <div className="relative aspect-square w-full overflow-hidden bg-[var(--bg-canvas-alt)]">
                        <img
                          src={char.previewImage}
                          alt={char.name}
                          loading="eager"
                          decoding="async"
                          onError={(e) => {
                            const img = e.currentTarget;
                            if (img.dataset.retried) return;
                            img.dataset.retried = '1';
                            window.setTimeout(() => {
                              img.src = char.previewImage;
                            }, 300);
                          }}
                          className={`w-full h-full object-cover object-center ${
                            prefersReducedMotion
                              ? ''
                              : 'transition-transform duration-300 ease-out group-hover:scale-[1.03]'
                          }`}
                        />
                      </div>

                      {/* Clean editorial footer strip */}
                      <div className="relative px-3 py-2.5 sm:px-3.5 sm:py-3 flex flex-col gap-1 border-t border-[var(--border-subtle)]">
                        <span
                          aria-hidden="true"
                          style={{ backgroundColor: teamMeta.accent }}
                          className={`absolute left-0 top-0 bottom-0 w-[3px] transition-opacity duration-200 ${
                            isSelected
                              ? 'opacity-100'
                              : 'opacity-45 group-hover:opacity-90'
                          }`}
                        />
                        <div className="flex items-center justify-between gap-2 pl-1">
                          <span className="font-mono text-[10px] sm:text-[11px] tabular-nums text-[var(--text-muted)]">
                            {entry.archiveCode} · #{char.number}
                          </span>
                          <span
                            style={{ color: teamMeta.text }}
                            className="font-mono text-[10px] font-medium truncate"
                          >
                            {teamMeta.shortLabel}
                          </span>
                        </div>
                        <span className="pl-1 font-display text-sm sm:text-[15px] leading-tight text-[var(--text-primary)] truncate">
                          {char.name}
                        </span>
                        <span className="pl-1 text-[11px] sm:text-xs text-[var(--text-muted)] truncate">
                          {char.position}
                        </span>
                      </div>
                    </motion.button>
                  );
                })}
              </motion.div>
            </div>
          )}

          {/* STATE B — DOUBLE-BUFFERED, PROGRESS-BASED CHARACTER TRANSITION LAYER */}
          <div
            ref={transitionRootRef}
            tabIndex={isArtworkCapturingInput ? 0 : -1}
            role="region"
            aria-label={
              currentTransitionChar
                ? `${currentTransitionChar.name} expanded character artwork and profile. Press Escape to return.`
                : 'Expanded character artwork'
            }
            aria-hidden={!isArtworkCapturingInput}
            onPointerDown={handleTransitionPointerDown}
            onPointerMove={handleTransitionPointerMove}
            onPointerUp={handleTransitionPointerUp}
            onPointerCancel={handleTransitionPointerCancel}
            onLostPointerCapture={handleTransitionLostPointerCapture}
            onWheel={handleTransitionWheel}
            style={{
              touchAction: 'pan-y pinch-zoom',
              willChange: 'opacity',
            }}
            className={`absolute inset-0 w-full h-full flex items-center justify-center opacity-0 invisible ${
              isGridActive
                ? 'cursor-default'
                : 'cursor-grab active:cursor-grabbing'
            } focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--accent-primary)] ${
              isArtworkCapturingInput
                ? 'pointer-events-auto z-20'
                : 'pointer-events-none z-20'
            }`}
          >
            {/* Stage Backdrop Layer */}
            <div
              ref={backdropRef}
              aria-hidden="true"
              style={{ willChange: 'opacity' }}
              className="absolute inset-0 opacity-0 bg-[var(--bg-card)] pointer-events-none"
            >
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_55%,rgba(18,16,12,0.06)_100%)] dark:bg-[radial-gradient(circle_at_center,transparent_50%,rgba(0,0,0,0.45)_100%)]" />
            </div>

            {/* Morphing Window Frame: 1:1 rounded-square tile -> 3:4 poster frame */}
            <div
              ref={windowFrameRef}
              style={{
                willChange: 'clip-path, transform',
              }}
              className="relative z-10 flex items-center justify-center overflow-hidden shadow-[0_22px_54px_-12px_rgba(16,14,10,0.28)] dark:shadow-[0_26px_64px_-12px_rgba(0,0,0,0.82)] pointer-events-none select-none"
            >
              {/* LAYER 1: Double-Buffered Preview Base Layer */}
              <div
                ref={previewLayerRef}
                aria-hidden="true"
                style={{
                  willChange: 'transform, opacity',
                }}
                className="absolute flex items-center justify-center pointer-events-none select-none"
              >
                <img
                  ref={previewSlot0Ref}
                  data-buffer-slot="0"
                  alt=""
                  draggable={false}
                  decoding="async"
                  style={slot0VisibleStyle}
                  className="absolute inset-0 w-full h-full object-cover object-center select-none pointer-events-none"
                />
                <img
                  ref={previewSlot1Ref}
                  data-buffer-slot="1"
                  alt=""
                  draggable={false}
                  decoding="async"
                  style={slot1VisibleStyle}
                  className="absolute inset-0 w-full h-full object-cover object-center select-none pointer-events-none"
                />
              </div>

              {/* LAYER 2: Double-Buffered Progressive Artwork Reveal Layer */}
              <div
                ref={artworkLayerRef}
                style={{
                  willChange: 'transform, opacity, clip-path',
                }}
                className="relative w-full h-full flex items-center justify-center pointer-events-none select-none"
              >
                <img
                  ref={artworkSlot0Ref}
                  data-buffer-slot="0"
                  alt=""
                  draggable={false}
                  decoding="async"
                  style={slot0VisibleStyle}
                  className="absolute inset-0 w-full h-full object-contain object-center select-none pointer-events-none"
                />
                <img
                  ref={artworkSlot1Ref}
                  data-buffer-slot="1"
                  alt=""
                  draggable={false}
                  decoding="async"
                  style={slot1VisibleStyle}
                  className="absolute inset-0 w-full h-full object-contain object-center select-none pointer-events-none"
                />
              </div>

              {/* Subtle Editorial Window Frame Highlight */}
              <div
                ref={windowBorderRef}
                aria-hidden="true"
                style={{
                  willChange: 'top, bottom, left, right, opacity',
                }}
                className="absolute opacity-0 pointer-events-none border border-[var(--accent-primary)]/70 shadow-[inset_0_0_24px_rgba(255,110,64,0.14)]"
              />
            </div>

            {/* Desktop Adjacent Editorial Dossier (never overlaps artwork; glides in at p=0.45..1) */}
            {desktopDossierLayout.enabled && currentTransitionChar && (
              <aside
                ref={desktopDetailsRef}
                aria-label={`${currentTransitionChar.name} player profile`}
                onPointerDown={(e) => e.stopPropagation()}
                onWheel={(e) => e.stopPropagation()}
                style={{
                  width: desktopDossierLayout.width,
                  maxHeight: desktopDossierLayout.maxHeight,
                  willChange: 'transform, opacity',
                }}
                className="archive-dossier-panel absolute z-20 opacity-0 invisible overflow-y-auto overscroll-contain rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card-elevated)]/95 p-6 shadow-[var(--shadow-card)] select-text cursor-auto"
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span
                    style={{
                      backgroundColor: transitionTeamMeta.soft,
                      color: transitionTeamMeta.text,
                      borderColor: transitionTeamMeta.rim,
                    }}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border font-mono text-[11px] font-medium"
                  >
                    <span
                      aria-hidden="true"
                      style={{ backgroundColor: transitionTeamMeta.accent }}
                      className="w-1.5 h-1.5 rounded-full"
                    />
                    <span>{currentTransitionChar.team}</span>
                  </span>
                  <span className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
                    {transitionArchiveEntry.archiveCode} / {TOTAL_ARCHIVE_COUNT}
                  </span>
                </div>

                <h3 className="font-display text-2xl xl:text-[28px] leading-[1.06] text-[var(--text-primary)] mb-1">
                  {currentTransitionChar.name}
                </h3>
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[var(--text-muted)] mb-4">
                  <span className="font-jp">{currentTransitionChar.japaneseName}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono text-[var(--text-secondary)]">
                    No. {currentTransitionChar.number}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{currentTransitionChar.position}</span>
                </div>

                <div
                  aria-hidden="true"
                  style={{ backgroundColor: transitionTeamMeta.accent }}
                  className="w-10 h-[2px] rounded-full mb-4 opacity-85"
                />

                <div className="space-y-4 text-sm leading-[1.6]">
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-[0.09em] text-[var(--text-muted)] mb-1">
                      Signature Ability
                    </div>
                    <p className="font-medium text-[var(--text-primary)]">
                      {currentTransitionChar.ability}
                    </p>
                  </div>

                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-[0.09em] text-[var(--text-muted)] mb-1">
                      Biography
                    </div>
                    <p className="text-[var(--text-secondary)]">
                      {currentTransitionChar.description}
                    </p>
                  </div>

                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-[0.09em] text-[var(--text-muted)] mb-1">
                      Playing Style
                    </div>
                    <p className="text-[var(--text-secondary)]">
                      {currentTransitionChar.playingStyle}
                    </p>
                  </div>
                </div>
              </aside>
            )}

            {/* Accessible Close Control while artwork is expanded (min 44x44px touch target) */}
            {isArtworkCapturingInput && (
              <button
                type="button"
                onClick={handleCloseArtwork}
                onPointerDown={(e) => e.stopPropagation()}
                aria-label={`Close ${currentTransitionChar?.name || 'character'} artwork and return to ${
                  isGridActive ? 'grid' : 'sphere'
                }`}
                className="absolute top-3 right-3 sm:top-4 sm:right-4 z-30 w-11 h-11 rounded-full theme-control inline-flex items-center justify-center shadow-[var(--shadow-card)] hover:bg-[var(--accent-primary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-on-primary)] active:scale-95 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Mobile / Narrow-Viewport Compact Expandable Details Area Below Artwork */}
        <AnimatePresence>
          {isArtworkCapturingInput &&
            !desktopDossierLayout.enabled &&
            currentTransitionChar && (
              <motion.div
                key="mobile-character-dossier"
                initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={
                  prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }
                }
                transition={{
                  duration: prefersReducedMotion ? 0.01 : 0.24,
                  ease: MOTION_TOKENS.ease.editorial,
                }}
                className="archive-dossier-panel mt-3 relative rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] overflow-hidden shadow-[var(--shadow-card)]"
              >
                <span
                  aria-hidden="true"
                  style={{ backgroundColor: transitionTeamMeta.accent }}
                  className="absolute left-0 top-0 bottom-0 w-[3px]"
                />
                <div className="p-4 pl-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-mono mb-1">
                        <span
                          style={{ color: transitionTeamMeta.text }}
                          className="font-semibold"
                        >
                          {currentTransitionChar.team}
                        </span>
                        <span aria-hidden="true" className="text-[var(--text-muted)]">
                          ·
                        </span>
                        <span className="text-[var(--text-secondary)]">
                          No. {currentTransitionChar.number}
                        </span>
                        <span aria-hidden="true" className="text-[var(--text-muted)]">
                          ·
                        </span>
                        <span className="text-[var(--text-muted)]">
                          {currentTransitionChar.position}
                        </span>
                      </div>
                      <div className="flex items-baseline gap-2 flex-wrap">
                        <h3 className="font-display text-lg leading-tight text-[var(--text-primary)]">
                          {currentTransitionChar.name}
                        </h3>
                        <span className="font-jp text-xs text-[var(--text-muted)]">
                          {currentTransitionChar.japaneseName}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1.5">
                        <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--text-muted)] mr-1.5">
                          Ability:
                        </span>
                        <span className="font-medium text-[var(--text-primary)]">
                          {currentTransitionChar.ability}
                        </span>
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setMobileDetailsOpen((prev) => !prev)}
                      aria-expanded={mobileDetailsOpen}
                      aria-controls="mobile-player-dossier"
                      className="min-h-[44px] px-3 rounded-full theme-control inline-flex items-center gap-1.5 text-xs font-medium shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                    >
                      <span>{mobileDetailsOpen ? 'Hide' : 'Details'}</span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform duration-200 ${
                          mobileDetailsOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  </div>

                  <AnimatePresence initial={false}>
                    {mobileDetailsOpen && (
                      <motion.div
                        id="mobile-player-dossier"
                        initial={
                          prefersReducedMotion
                            ? false
                            : { height: 0, opacity: 0 }
                        }
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={
                          prefersReducedMotion
                            ? { opacity: 0 }
                            : { height: 0, opacity: 0 }
                        }
                        transition={{
                          duration: prefersReducedMotion ? 0.01 : 0.24,
                          ease: MOTION_TOKENS.ease.editorial,
                        }}
                        className="overflow-hidden"
                      >
                        <div className="pt-3 mt-3 border-t border-[var(--border-subtle)] space-y-2.5 text-xs sm:text-sm leading-[1.6]">
                          <div>
                            <div className="font-mono text-[10px] uppercase tracking-[0.09em] text-[var(--text-muted)] mb-0.5">
                              Biography
                            </div>
                            <p className="text-[var(--text-secondary)]">
                              {currentTransitionChar.description}
                            </p>
                          </div>
                          <div>
                            <div className="font-mono text-[10px] uppercase tracking-[0.09em] text-[var(--text-muted)] mb-0.5">
                              Playing Style
                            </div>
                            <p className="text-[var(--text-secondary)]">
                              {currentTransitionChar.playingStyle}
                            </p>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            )}
        </AnimatePresence>

        {/* Active Player Identity Ledger + Sequential Navigation */}
        {activeCharacter && (
          <div className="archive-identity-bar mt-3 sm:mt-4 relative rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-4 py-3.5 sm:px-5 sm:py-4 shadow-xs overflow-hidden">
            <span
              aria-hidden="true"
              style={{
                backgroundColor: activeTeamMeta.accent,
                transition: prefersReducedMotion
                  ? 'none'
                  : 'background-color 240ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
              className="absolute left-0 top-0 bottom-0 w-[3px]"
            />

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3.5 pl-1">
              {/* Synchronized Identity Display */}
              <motion.div
                key={activeCharacter.id}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: prefersReducedMotion ? 0.01 : 0.18,
                  ease: MOTION_TOKENS.ease.editorial,
                }}
                className="flex flex-wrap items-center gap-x-4 gap-y-1.5 min-w-0"
              >
                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
                    {activeArchiveEntry.archiveCode} / {TOTAL_ARCHIVE_COUNT}
                  </span>
                  <span
                    style={{
                      backgroundColor: activeTeamMeta.soft,
                      color: activeTeamMeta.text,
                      borderColor: activeTeamMeta.rim,
                    }}
                    className="px-2 py-0.5 rounded-md border font-mono text-xs font-semibold tabular-nums"
                  >
                    #{activeCharacter.number}
                  </span>
                </div>

                <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5 min-w-0">
                  <span className="font-display text-lg sm:text-xl leading-tight text-[var(--text-primary)]">
                    {activeCharacter.name}
                  </span>
                  <span className="font-jp text-xs sm:text-sm text-[var(--text-muted)]">
                    {activeCharacter.japaneseName}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs sm:text-[13px] text-[var(--text-secondary)]">
                  <span
                    style={{ color: activeTeamMeta.text }}
                    className="font-medium"
                  >
                    {activeCharacter.school || activeCharacter.team}
                  </span>
                  <span aria-hidden="true" className="text-[var(--text-muted)]">
                    ·
                  </span>
                  <span>{activeCharacter.position}</span>
                </div>
              </motion.div>

              {/* Controls: Prev / Next + Expand/Close Action */}
              <div className="flex items-center justify-between md:justify-end gap-2 shrink-0">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onPointerDown={handleNavButtonPointerDown}
                    onClick={(e) => handleStepPlayer(-1, e)}
                    aria-label="Previous player"
                    className="w-11 h-11 rounded-full theme-control inline-flex items-center justify-center active:scale-95 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                  >
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onPointerDown={handleNavButtonPointerDown}
                    onClick={(e) => handleStepPlayer(1, e)}
                    aria-label="Next player"
                    className="w-11 h-11 rounded-full theme-control inline-flex items-center justify-center active:scale-95 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                  >
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                {!isArtworkCapturingInput ? (
                  <button
                    type="button"
                    onClick={handleInspectActive}
                    className="min-h-[44px] px-4 rounded-full theme-control inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-medium hover:text-[var(--accent-primary)] active:scale-95 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                  >
                    <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>View Profile</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleCloseArtwork}
                    className="min-h-[44px] px-4 rounded-full theme-control inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-medium hover:text-[var(--accent-primary)] active:scale-95 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Close</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Quiet Interactive Guide */}
        <p className="mt-3 text-center text-xs text-[var(--text-muted)] font-mono">
          {isGridActive
            ? isArtworkCapturingInput
              ? isTouchInput
                ? 'Tap × to return to the player grid'
                : 'Press Esc or click × to return to the player grid'
              : 'Select any player card to inspect their artwork and profile'
            : isArtworkCapturingInput
              ? isTouchInput
                ? 'Tap × to return · Use the arrows to browse players'
                : 'Drag or press Esc to return · Use the arrows to browse'
              : isTouchInput
                ? 'Swipe to rotate · Tap the centred player to expand'
                : 'Drag to rotate · Pause on a player to reveal their poster'}
        </p>
      </div>
    </section>
  );
}
