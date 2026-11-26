'use client';

import { useState, useRef, useEffect, useCallback, memo } from 'react';
import { GALLERY_ITEMS } from '@/data/haikyuuData';
import { X, Eye, ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react';
import { motion, AnimatePresence, useMotionValue, animate } from 'motion/react';
import {
  ScrollReveal,
  HeadingReveal,
  LeadTextReveal,
  usePrefersReducedMotion,
} from './MotionSystem';

const ORBIT_PARTICLES = [
  { id: 1, top: '12%', left: '14%', size: 4, opacity: 0.35, duration: 5.2 },
  { id: 2, top: '24%', left: '84%', size: 6, opacity: 0.45, duration: 6.4 },
  { id: 3, top: '76%', left: '12%', size: 5, opacity: 0.3, duration: 5.8 },
  { id: 4, top: '82%', left: '88%', size: 4, opacity: 0.4, duration: 6.1 },
  { id: 5, top: '18%', left: '52%', size: 3, opacity: 0.25, duration: 4.9 },
  { id: 6, top: '68%', left: '72%', size: 5, opacity: 0.35, duration: 5.5 },
  { id: 7, top: '42%', left: '8%', size: 3, opacity: 0.3, duration: 6.7 },
  { id: 8, top: '48%', left: '92%', size: 4, opacity: 0.3, duration: 5.3 },
];

const SLOT_IDS = [0, 1, 2, 3, 4, 5, 6];

const CARD_SPRING = {
  type: 'spring',
  stiffness: 210,
  damping: 26,
  mass: 0.95,
};

const INSTANT_TRANSITION = { duration: 0 };

/**
 * Computes responsive asymmetric curved ribbon coordinates for each relative offset:
 * - Left side (-2, -1): sits lower than center, curving gently upward toward the active frame.
 * - Center (0): primary focal anchor, level, sharpest, highest z-index.
 * - Right side (+1, +2): +1 rises slightly above center, then +2 curves gracefully downward.
 */
function getCurvedCardPose(offset, viewportWidth, prefersReducedMotion) {
  const isSmallMobile = viewportWidth < 430;
  const isMobile = viewportWidth < 640;
  const isTablet = viewportWidth >= 640 && viewportWidth < 1024;

  const rotFactor = prefersReducedMotion ? 0 : 1;
  // On mobile (< 640px), omit imperceptible 2-3deg rotateY so cards stay fast 2D GPU affine layers
  const rotYFactor = isMobile || prefersReducedMotion ? 0 : 1;

  if (offset === 0) {
    return {
      pose: {
        x: '0%',
        y: 0,
        scale: 1,
        rotate: 0,
        rotateY: 0,
        opacity: 1,
      },
      zIndex: 30,
    };
  }

  if (offset === -1) {
    return {
      pose: {
        x: isSmallMobile ? '-44%' : isMobile ? '-47%' : isTablet ? '-53%' : '-57%',
        y: isMobile ? 14 : isTablet ? 18 : 22,
        scale: isMobile ? 0.84 : isTablet ? 0.84 : 0.85,
        rotate: (isMobile ? -1.5 : isTablet ? -1.8 : -2.2) * rotFactor,
        rotateY: (isTablet ? 3 : 4) * rotYFactor,
        opacity: isMobile ? 0.48 : isTablet ? 0.6 : 0.66,
      },
      zIndex: 20,
    };
  }

  if (offset === 1) {
    return {
      pose: {
        x: isSmallMobile ? '44%' : isMobile ? '47%' : isTablet ? '52%' : '56%',
        y: isMobile ? -14 : isTablet ? -20 : -24,
        scale: isMobile ? 0.84 : isTablet ? 0.85 : 0.86,
        rotate: (isMobile ? 1.4 : isTablet ? 1.6 : 1.8) * rotFactor,
        rotateY: (isTablet ? -3 : -4) * rotYFactor,
        opacity: isMobile ? 0.5 : isTablet ? 0.62 : 0.7,
      },
      zIndex: 22,
    };
  }

  if (offset === -2) {
    return {
      pose: {
        x: isSmallMobile ? '-82%' : isMobile ? '-86%' : isTablet ? '-92%' : '-102%',
        y: isMobile ? 28 : isTablet ? 36 : 46,
        scale: isMobile ? 0.71 : isTablet ? 0.72 : 0.73,
        rotate: (isMobile ? -3 : isTablet ? -3.8 : -4.5) * rotFactor,
        rotateY: (isTablet ? 4 : 5) * rotYFactor,
        opacity: isMobile ? 0.18 : isTablet ? 0.3 : 0.36,
      },
      zIndex: 10,
    };
  }

  if (offset === 2) {
    return {
      pose: {
        x: isSmallMobile ? '82%' : isMobile ? '86%' : isTablet ? '92%' : '101%',
        y: isMobile ? 14 : isTablet ? 16 : 20,
        scale: isMobile ? 0.71 : isTablet ? 0.73 : 0.74,
        rotate: (isMobile ? 3.2 : isTablet ? 4.2 : 4.8) * rotFactor,
        rotateY: (isTablet ? -4 : -5) * rotYFactor,
        opacity: isMobile ? 0.18 : isTablet ? 0.3 : 0.36,
      },
      zIndex: 12,
    };
  }

  if (offset <= -3) {
    return {
      pose: {
        x: isMobile ? '-120%' : '-136%',
        y: isMobile ? 42 : 70,
        scale: 0.64,
        rotate: (isMobile ? -4.5 : -7) * rotFactor,
        rotateY: 6 * rotYFactor,
        opacity: 0,
      },
      zIndex: 4,
    };
  }

  return {
    pose: {
      x: isMobile ? '120%' : '136%',
      y: isMobile ? 36 : 58,
      scale: 0.64,
      rotate: (isMobile ? 4.5 : 7) * rotFactor,
      rotateY: -6 * rotYFactor,
      opacity: 0,
    },
    zIndex: 4,
  };
}

/**
 * Isolated static & CSS-composited galaxy/orbital background.
 * Uses pure radial-gradient falloff (avoiding a 580-860px blur-3xl pass over glass wings)
 * and GPU-only CSS keyframes instead of 8 JS animation loops.
 */
const OrbitAtmosphere = memo(function OrbitAtmosphere() {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden flex items-center justify-center">
      {/* Soft Radial Aura Glow (naturally feathered multi-stop gradient, zero blur filter pass) */}
      <div
        className="w-[640px] sm:w-[920px] h-[640px] sm:h-[920px] rounded-full opacity-55 dark:opacity-40 transition-opacity duration-700"
        style={{
          background:
            'radial-gradient(circle, rgba(242,106,33,0.18) 0%, rgba(242,106,33,0.08) 36%, rgba(242,106,33,0.02) 58%, transparent 74%)',
        }}
      />

      {/* Outer Orbital Ring */}
      <div className="absolute w-[360px] sm:w-[760px] lg:w-[1080px] h-[240px] sm:h-[420px] lg:h-[520px] rounded-full border border-neutral-900/10 dark:border-white/10 -rotate-6" />

      {/* Inner Dashed Orbital Ring */}
      <div className="absolute w-[310px] sm:w-[620px] lg:w-[880px] h-[195px] sm:h-[340px] lg:h-[420px] rounded-full border border-dashed border-[#F26A21]/25 dark:border-[#F26A21]/30 rotate-3" />

      {/* Restrained Floating Orbital Particles (Compositor-Only CSS Animation) */}
      {ORBIT_PARTICLES.map((particle) => (
        <span
          key={particle.id}
          className="gallery-orbit-particle absolute rounded-full bg-[#F26A21]"
          style={{
            top: particle.top,
            left: particle.left,
            width: `${particle.size}px`,
            height: `${particle.size}px`,
            boxShadow: '0 0 10px rgba(242, 106, 33, 0.45)',
            '--orbit-duration': `${particle.duration}s`,
            '--orbit-op-min': particle.opacity * 0.7,
            '--orbit-op-max': particle.opacity,
          }}
        />
      ))}
    </div>
  );
});

/**
 * Memoized Gallery Card Slot.
 * Stays mounted in a fixed 7-slot DOM pool to eliminate mount/unmount & image re-decode stutters.
 */
const GalleryCard = memo(function GalleryCard({
  item,
  idx,
  totalItems,
  offset,
  pose,
  zIndex,
  instantSnap,
  prefersReducedMotion,
  onSelectCard,
  onImageLoad,
}) {
  const isCenter = offset === 0;
  const isInteractive = Math.abs(offset) <= 2;

  const transition =
    instantSnap || prefersReducedMotion ? INSTANT_TRANSITION : CARD_SPRING;

  return (
    <motion.article
      aria-hidden={!isCenter}
      initial={false}
      animate={pose}
      transition={transition}
      onClick={() => onSelectCard(item, offset)}
      style={{
        zIndex,
        pointerEvents: isInteractive ? 'auto' : 'none',
        backfaceVisibility: 'hidden',
        WebkitBackfaceVisibility: 'hidden',
        willChange: Math.abs(offset) <= 2 ? 'transform, opacity' : 'auto',
      }}
      className={`absolute w-[90vw] sm:w-[82vw] md:w-[76vw] max-w-[390px] sm:max-w-[640px] md:max-w-[760px] lg:max-w-[880px] rounded-xl bg-white dark:bg-neutral-900 border overflow-hidden flex flex-col ${
        isCenter
          ? 'border-[#F26A21] dark:border-[#F26A21] shadow-[0_24px_65px_-15px_rgba(242,106,33,0.32),0_14px_35px_-10px_rgba(0,0,0,0.3)] cursor-pointer'
          : 'border-neutral-300 dark:border-neutral-800 shadow-md hover:opacity-85 cursor-pointer'
      }`}
    >
      {/* Substantially Enlarged Image Display Area with Isolated GPU Layer */}
      <div
        className="relative isolate h-[340px] sm:h-[440px] md:h-[490px] lg:h-[540px] bg-neutral-950 overflow-hidden group flex items-center justify-center"
        style={{ contain: 'layout paint' }}
      >
        {/* Softly blurred, enlarged background layer promoted to its own GPU layer */}
        <img
          src={item.image}
          alt=""
          aria-hidden="true"
          decoding="async"
          draggable={false}
          style={{ transform: 'translate3d(0, 0, 0) scale(1.1)' }}
          className="absolute inset-0 w-full h-full object-cover object-center blur-xl brightness-[0.45] saturate-125 opacity-90 pointer-events-none select-none"
        />
        {/* Subtle ambient radial vignette */}
        <div className="absolute inset-0 bg-black/15 pointer-events-none" />

        {/* Complete, uncropped foreground artwork using object-fit: contain */}
        <img
          src={item.image}
          alt={item.title}
          loading="eager"
          decoding="async"
          draggable={false}
          onLoad={(e) => onImageLoad(item.id, e)}
          className={`relative z-10 w-full h-full object-contain object-center transition-transform duration-700 drop-shadow-[0_10px_28px_rgba(0,0,0,0.65)] ${
            isCenter ? 'group-hover:scale-[1.03]' : ''
          }`}
        />

        {/* Subtle Bottom Scrim for Contrast */}
        <div className="absolute inset-x-0 bottom-0 h-20 z-10 bg-gradient-to-t from-black/65 via-black/20 to-transparent pointer-events-none" />

        {/* Category Badge & Frame Index (Live backdrop-blur reserved for active center card) */}
        <div className="absolute top-3.5 left-3.5 right-3.5 z-20 flex items-center justify-between pointer-events-none">
          <span
            className={`text-white font-mono text-xs px-3 py-1 rounded border border-white/15 shadow ${
              isCenter ? 'bg-[#101010]/85 backdrop-blur-md' : 'bg-[#101010]/90'
            }`}
          >
            {item.category}
          </span>
          <span
            className={`text-[#F26A21] font-mono text-xs font-bold px-2.5 py-1 rounded border border-[#F26A21]/35 ${
              isCenter ? 'bg-[#101010]/85 backdrop-blur-md' : 'bg-[#101010]/90'
            }`}
          >
            0{idx + 1} / 0{totalItems}
          </span>
        </div>

        {/* Hover / Active Fullscreen Affordance */}
        {isCenter && (
          <div className="absolute inset-0 z-20 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center">
            <div className="px-4 py-2.5 bg-[#F26A21] text-white font-bold text-xs uppercase tracking-widest rounded shadow-lg flex items-center gap-2 transform group-hover:scale-105 transition-transform">
              <Eye className="w-4 h-4" /> Inspect Frame
            </div>
          </div>
        )}

        {/* Quick Expand Corner Icon on Center Card */}
        {isCenter && (
          <div className="absolute bottom-3 right-3 z-20 sm:opacity-85 group-hover:opacity-100 transition-opacity pointer-events-none">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-black/75 backdrop-blur-md text-white text-[11px] font-medium border border-white/15">
              <Maximize2 className="w-3 h-3 text-[#F26A21]" />
              <span>Click to expand</span>
            </div>
          </div>
        )}
      </div>

      {/* Compact, Balanced Caption & Description Footer */}
      <div className="px-5 py-4 sm:px-6 sm:py-5 bg-white dark:bg-neutral-900 flex flex-col justify-between">
        <div className="flex items-baseline justify-between gap-3 mb-1">
          <h3
            className={`font-display text-2xl sm:text-3xl tracking-wide ${
              isCenter
                ? 'text-neutral-900 dark:text-neutral-50'
                : 'text-neutral-700 dark:text-neutral-300'
            }`}
          >
            {item.title}
          </h3>
          <span className="text-xs font-semibold uppercase tracking-widest text-[#F26A21] shrink-0">
            {item.category}
          </span>
        </div>
        <p className="text-neutral-700 dark:text-neutral-300 text-sm sm:text-base font-normal line-clamp-2">
          {item.description}
        </p>
      </div>
    </motion.article>
  );
});

export default function Gallery() {
  const [{ current: virtualIndex, prev: prevVirtualIndex }, setVirtualNav] =
    useState({ current: 0, prev: 0 });
  const [activeImage, setActiveImage] = useState(null);
  const [imageRatios, setImageRatios] = useState({});
  const [viewport, setViewport] = useState({ width: 1280, height: 800 });

  const totalItems = GALLERY_ITEMS.length;
  const activeIndex = ((virtualIndex % totalItems) + totalItems) % totalItems;
  const prefersReducedMotion = usePrefersReducedMotion();

  const carouselRegionRef = useRef(null);
  const pointerStartX = useRef(null);
  const pointerStartY = useRef(null);
  const pointerDeltaX = useRef(0);
  const isMouseDraggingRef = useRef(false);
  const hasDraggedRef = useRef(false);
  const activeImageRef = useRef(null);
  const imageRatiosRef = useRef({});
  const dragOffsetX = useMotionValue(0);

  useEffect(() => {
    activeImageRef.current = activeImage;
  }, [activeImage]);

  // Track viewport width (and height only when lightbox is open or width changes)
  // so mobile URL-bar scroll resizing never forces gallery re-renders
  useEffect(() => {
    const updateViewport = () => {
      const nextW = window.innerWidth;
      const nextH = window.innerHeight;
      setViewport((prev) => {
        if (prev.width === nextW && !activeImageRef.current) {
          return prev;
        }
        if (prev.width === nextW && prev.height === nextH) {
          return prev;
        }
        return { width: nextW, height: nextH };
      });
    };
    updateViewport();
    window.addEventListener('resize', updateViewport, { passive: true });
    return () => window.removeEventListener('resize', updateViewport);
  }, []);

  const recordImageDimensions = useCallback((id, e) => {
    if (imageRatiosRef.current[id]) return;
    const img = e.currentTarget;
    if (img && img.naturalWidth && img.naturalHeight) {
      const ratio = img.naturalWidth / img.naturalHeight;
      imageRatiosRef.current[id] = ratio;
      setImageRatios((prev) => {
        if (prev[id] && Math.abs(prev[id] - ratio) < 0.01) return prev;
        return { ...prev, [id]: ratio };
      });
    }
  }, []);

  const goNext = useCallback(() => {
    setVirtualNav((state) => ({
      prev: state.current,
      current: state.current + 1,
    }));
  }, []);

  const goPrev = useCallback(() => {
    setVirtualNav((state) => ({
      prev: state.current,
      current: state.current - 1,
    }));
  }, []);

  const goToSlide = useCallback(
    (targetIdx) => {
      setVirtualNav((state) => {
        const currentMod =
          ((state.current % totalItems) + totalItems) % totalItems;
        let delta = targetIdx - currentMod;
        if (delta > totalItems / 2) delta -= totalItems;
        if (delta <= -totalItems / 2) delta += totalItems;
        if (delta === 0) return state;
        return {
          prev: state.current,
          current: state.current + delta,
        };
      });
    },
    [totalItems]
  );

  // Keyboard navigation when lightbox is open
  useEffect(() => {
    if (!activeImage) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setActiveImage(null);
      } else if (e.key === 'ArrowRight') {
        const nextIdx = (activeIndex + 1) % totalItems;
        setVirtualNav((state) => ({
          prev: state.current,
          current: state.current + 1,
        }));
        setActiveImage(GALLERY_ITEMS[nextIdx]);
      } else if (e.key === 'ArrowLeft') {
        const prevIdx = (activeIndex - 1 + totalItems) % totalItems;
        setVirtualNav((state) => ({
          prev: state.current,
          current: state.current - 1,
        }));
        setActiveImage(GALLERY_ITEMS[prevIdx]);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeImage, activeIndex, totalItems]);

  const snapDragTrackBack = useCallback(() => {
    if (prefersReducedMotion) {
      dragOffsetX.set(0);
    } else {
      animate(dragOffsetX, 0, {
        type: 'spring',
        stiffness: 340,
        damping: 32,
      });
    }
  }, [dragOffsetX, prefersReducedMotion]);

  // Touch & Mouse Drag Handlers (zero React state updates during pointer movement)
  const handleTouchStart = (e) => {
    if (!e.touches || e.touches.length === 0) return;
    pointerStartX.current = e.touches[0].clientX;
    pointerStartY.current = e.touches[0].clientY;
    pointerDeltaX.current = 0;
    hasDraggedRef.current = false;
  };

  const handleTouchMove = (e) => {
    if (
      pointerStartX.current === null ||
      !e.touches ||
      e.touches.length === 0
    ) {
      return;
    }
    const dx = e.touches[0].clientX - pointerStartX.current;
    const dy = e.touches[0].clientY - pointerStartY.current;
    // Only engage horizontal drag feedback when horizontal delta leads vertical scroll
    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 8) {
      hasDraggedRef.current = true;
      pointerDeltaX.current = dx;
      if (!prefersReducedMotion) {
        const clamped = Math.max(-90, Math.min(90, dx * 0.42));
        dragOffsetX.set(clamped);
      }
    }
  };

  const handleTouchEnd = () => {
    if (pointerStartX.current !== null && Math.abs(pointerDeltaX.current) > 42) {
      if (pointerDeltaX.current < 0) {
        goNext();
      } else {
        goPrev();
      }
    }
    snapDragTrackBack();
    pointerStartX.current = null;
    pointerStartY.current = null;
    pointerDeltaX.current = 0;
    if (hasDraggedRef.current) {
      setTimeout(() => {
        hasDraggedRef.current = false;
      }, 60);
    }
  };

  const handleMouseDown = (e) => {
    if (e.button !== 0) return;
    pointerStartX.current = e.clientX;
    pointerDeltaX.current = 0;
    hasDraggedRef.current = false;
    isMouseDraggingRef.current = true;
    if (carouselRegionRef.current) {
      carouselRegionRef.current.classList.remove('cursor-grab');
      carouselRegionRef.current.classList.add('cursor-grabbing');
    }
  };

  const handleMouseMove = (e) => {
    if (!isMouseDraggingRef.current || pointerStartX.current === null) return;
    const dx = e.clientX - pointerStartX.current;
    pointerDeltaX.current = dx;
    if (Math.abs(dx) > 10) {
      hasDraggedRef.current = true;
      if (!prefersReducedMotion) {
        const clamped = Math.max(-90, Math.min(90, dx * 0.35));
        dragOffsetX.set(clamped);
      }
    }
  };

  const handleMouseUp = () => {
    if (!isMouseDraggingRef.current) return;
    isMouseDraggingRef.current = false;
    if (carouselRegionRef.current) {
      carouselRegionRef.current.classList.remove('cursor-grabbing');
      carouselRegionRef.current.classList.add('cursor-grab');
    }
    if (Math.abs(pointerDeltaX.current) > 50) {
      if (pointerDeltaX.current < 0) {
        goNext();
      } else {
        goPrev();
      }
    }
    snapDragTrackBack();
    pointerStartX.current = null;
    pointerDeltaX.current = 0;
    if (hasDraggedRef.current) {
      setTimeout(() => {
        hasDraggedRef.current = false;
      }, 60);
    }
  };

  const handleCardClick = useCallback((item, offset) => {
    if (hasDraggedRef.current) {
      hasDraggedRef.current = false;
      return;
    }
    if (offset === 0) {
      setActiveImage(item);
    } else if (offset !== 0) {
      setVirtualNav((state) => ({
        prev: state.current,
        current: state.current + offset,
      }));
    }
  }, []);

  const handleCarouselKeyDown = (e) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      goNext();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goPrev();
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setActiveImage(GALLERY_ITEMS[activeIndex]);
    }
  };

  // Calculate dynamic fullscreen modal dimensions adapted to the active image's natural aspect ratio
  const getLightboxDimensions = () => {
    if (!activeImage) return { width: 880, imageHeight: 540 };
    const ratio = imageRatios[activeImage.id] || 1.33;
    const isMobile = viewport.width < 640;

    const horizontalMargin = isMobile ? 16 : 64;
    const captionReserve = isMobile ? 116 : 104;
    const verticalMargin = isMobile ? 24 : 56;

    const maxAvailW = Math.min(viewport.width - horizontalMargin, 1280);
    const maxAvailH = Math.max(
      viewport.height - captionReserve - verticalMargin,
      260
    );

    let fitW = maxAvailW;
    let fitH = fitW / ratio;

    if (fitH > maxAvailH) {
      fitH = maxAvailH;
      fitW = fitH * ratio;
    }

    const minCardWidth = isMobile
      ? Math.min(280, maxAvailW)
      : Math.min(380, maxAvailW);
    return {
      width: Math.round(Math.max(fitW, minCardWidth)),
      imageHeight: Math.round(fitH),
    };
  };

  const lightboxDims = getLightboxDimensions();

  return (
    <section
      id="gallery"
      className="py-24 sm:py-28 px-2 sm:px-6 bg-[#EAE5D9] dark:bg-[#141414] relative overflow-hidden transition-colors border-b border-neutral-300 dark:border-neutral-800"
    >
      {/* Subtle Manga Halftone Pattern */}
      <div className="absolute inset-0 bg-halftone opacity-10 pointer-events-none" />

      {/* Galaxy / Orbital Atmosphere Layer */}
      <OrbitAtmosphere />

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16 px-2">
          <ScrollReveal
            variant="eyebrow"
            className="flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#F26A21] mb-4"
          >
            <span>Archive</span>
            <span aria-hidden="true">·</span>
            <span>Visual Monograph</span>
          </ScrollReveal>

          <HeadingReveal
            as="h2"
            primaryText="FRAMES THAT LIVE"
            accentText="FOREVER"
            className="font-display text-5xl sm:text-7xl tracking-tight text-neutral-900 dark:text-neutral-50 mb-6"
          />

          <LeadTextReveal
            text="Iconic anime moments, emotional character triumphs, and high-velocity volleyball action sequences. Drag, swipe, or use the orbital controls, then click the active frame to inspect in full screen."
            className="text-neutral-700 dark:text-neutral-300 text-base sm:text-lg font-normal"
          />
        </div>

        {/* Asymmetric Curved Ribbon Carousel wrapped in Repeatable ScrollReveal */}
        <ScrollReveal variant="scale-up" delay={0.08}>
          <div
            ref={carouselRegionRef}
            role="region"
            aria-roledescription="carousel"
            aria-label="Frames That Live Forever visual gallery"
            tabIndex={0}
            onKeyDown={handleCarouselKeyDown}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            onTouchCancel={handleTouchEnd}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            className="relative w-full h-[520px] sm:h-[630px] md:h-[680px] lg:h-[730px] flex items-center justify-center select-none cursor-grab focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F26A21] rounded-xl"
            style={{ touchAction: 'pan-y' }}
          >
            {/* Subtle Theme-Aware Liquid-Glass Side Wings Framing the Curved Gallery */}
            <div
              aria-hidden="true"
              className="gallery-glass-wing-left pointer-events-none absolute left-0 sm:left-2 lg:left-4 top-[18%] bottom-[10%] w-12 sm:w-36 md:w-52 lg:w-72 rounded-r-[64px] sm:rounded-r-[112px] rounded-l-2xl -rotate-2 z-[2] transition-colors duration-300"
            />
            <div
              aria-hidden="true"
              className="gallery-glass-wing-right pointer-events-none absolute right-0 sm:right-2 lg:right-4 top-[10%] bottom-[18%] w-12 sm:w-36 md:w-52 lg:w-72 rounded-l-[64px] sm:rounded-l-[112px] rounded-r-2xl rotate-2 z-[2] transition-colors duration-300"
            />

            {/* Desktop & Tablet Previous Arrow — Selective Theme-Aware Glass Control */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goPrev();
              }}
              aria-label="Previous gallery frame"
              className="hidden sm:flex items-center justify-center w-12 h-12 rounded-full glass-control text-neutral-900 dark:text-white hover:bg-[#F26A21] hover:text-white dark:hover:bg-[#F26A21] active:scale-95 transition-all duration-200 absolute left-1 md:left-3 lg:left-6 z-40 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F26A21]"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>

            {/* Desktop & Tablet Next Arrow — Selective Theme-Aware Glass Control */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goNext();
              }}
              aria-label="Next gallery frame"
              className="hidden sm:flex items-center justify-center w-12 h-12 rounded-full glass-control text-neutral-900 dark:text-white hover:bg-[#F26A21] hover:text-white dark:hover:bg-[#F26A21] active:scale-95 transition-all duration-200 absolute right-1 md:right-3 lg:right-6 z-40 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F26A21]"
            >
              <ChevronRight className="w-6 h-6" />
            </button>

            {/* Carousel Track Cards (Fixed 7-Slot Pool + GPU Drag Track) */}
            <motion.div
              style={{ x: dragOffsetX }}
              className="relative z-10 w-full h-full flex items-center justify-center overflow-visible"
            >
              {SLOT_IDS.map((slotId) => {
                const delta = (((slotId - virtualIndex) % 7) + 7) % 7;
                const offset = delta > 3 ? delta - 7 : delta;
                const vIdx = virtualIndex + offset;

                const prevDelta = (((slotId - prevVirtualIndex) % 7) + 7) % 7;
                const prevOffset = prevDelta > 3 ? prevDelta - 7 : prevDelta;
                const prevVIdx = prevVirtualIndex + prevOffset;

                const instantSnap = vIdx !== prevVIdx;
                const idx = ((vIdx % totalItems) + totalItems) % totalItems;
                const item = GALLERY_ITEMS[idx];

                const { pose, zIndex } = getCurvedCardPose(
                  offset,
                  viewport.width,
                  prefersReducedMotion
                );

                return (
                  <GalleryCard
                    key={slotId}
                    item={item}
                    idx={idx}
                    totalItems={totalItems}
                    offset={offset}
                    pose={pose}
                    zIndex={zIndex}
                    instantSnap={instantSnap}
                    prefersReducedMotion={prefersReducedMotion}
                    onSelectCard={handleCardClick}
                    onImageLoad={recordImageDimensions}
                  />
                );
              })}
            </motion.div>
          </div>
        </ScrollReveal>

        {/* Carousel Controls & Pagination Indicators — Selective Glassmorphism */}
        <ScrollReveal
          variant="fade-up"
          delay={0.14}
          className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6"
        >
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous frame"
              className="sm:hidden flex items-center justify-center w-10 h-10 rounded-full glass-control text-neutral-900 dark:text-white active:bg-[#F26A21] active:text-white active:scale-95 transition-all"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div
              role="tablist"
              aria-label="Gallery slide indicators"
              className="flex items-center gap-2.5 px-4 py-2 rounded-full glass-control"
            >
              {GALLERY_ITEMS.map((item, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`View frame ${idx + 1}: ${item.title}`}
                    onClick={() => goToSlide(idx)}
                    className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F26A21] ${
                      isActive
                        ? 'w-8 bg-[#F26A21] shadow-[0_0_8px_rgba(242,106,33,0.6)]'
                        : 'w-2.5 bg-neutral-400 dark:bg-neutral-600 hover:bg-neutral-600 dark:hover:bg-neutral-400'
                    }`}
                  />
                );
              })}
            </div>

            <button
              type="button"
              onClick={goNext}
              aria-label="Next frame"
              className="sm:hidden flex items-center justify-center w-10 h-10 rounded-full glass-control text-neutral-900 dark:text-white active:bg-[#F26A21] active:text-white active:scale-95 transition-all"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </ScrollReveal>
      </div>

      {/* Dynamic Aspect-Ratio Fullscreen Lightbox Modal */}
      <AnimatePresence>
        {activeImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveImage(null)}
            className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-6 bg-black/92 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              style={{
                width: `${lightboxDims.width}px`,
                maxWidth: '96vw',
              }}
              className="relative bg-neutral-950 border border-neutral-800 rounded-xl overflow-hidden shadow-[0_25px_80px_rgba(0,0,0,0.85)] flex flex-col transition-[width] duration-200"
            >
              {/* Top-Right Close Button */}
              <button
                type="button"
                onClick={() => setActiveImage(null)}
                aria-label="Close lightbox"
                className="absolute top-3 right-3 z-30 p-2.5 rounded-full bg-black/80 backdrop-blur-md text-white border border-white/15 hover:bg-[#F26A21] hover:border-[#F26A21] active:scale-95 transition-all cursor-pointer shadow-lg"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Dynamic Image Viewport Sized to the Selected Image's Aspect Ratio */}
              <div
                style={{
                  height: `${lightboxDims.imageHeight}px`,
                  maxHeight: '80vh',
                }}
                className="relative w-full bg-neutral-950 flex items-center justify-center overflow-hidden select-none"
              >
                {/* Soft ambient background fill in case the caption min-width exceeds a very narrow portrait */}
                <img
                  src={activeImage.image}
                  alt=""
                  aria-hidden="true"
                  decoding="async"
                  className="absolute inset-0 w-full h-full object-cover scale-110 blur-2xl brightness-[0.3] opacity-70 pointer-events-none"
                />
                <img
                  src={activeImage.image}
                  alt={activeImage.title}
                  decoding="async"
                  onLoad={(e) => recordImageDimensions(activeImage.id, e)}
                  className="relative z-10 w-full h-full object-contain object-center"
                />
              </div>

              {/* Lightbox Metadata Bar */}
              <div className="px-4 py-3.5 sm:px-6 sm:py-4 bg-neutral-900/95 backdrop-blur-md border-t border-neutral-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-[11px] uppercase tracking-widest text-[#F26A21] font-bold">
                      {activeImage.category}
                    </span>
                  </div>
                  <h3 className="font-display text-2xl sm:text-3xl text-white tracking-wide leading-tight">
                    {activeImage.title}
                  </h3>
                  <p className="text-neutral-300 text-xs sm:text-sm mt-0.5">
                    {activeImage.description}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveImage(null)}
                  className="px-4 py-2 bg-[#F26A21] hover:bg-[#d55512] active:scale-95 text-white text-xs font-bold uppercase tracking-wider rounded transition-all whitespace-nowrap cursor-pointer shrink-0 self-end sm:self-center"
                >
                  Close View
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
