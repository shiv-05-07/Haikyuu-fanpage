'use client';

import { useState, useRef, useEffect, useCallback } from 'react';

/**
 * BlobButton — Liquid gooey wave-fill CTA button (desktop hover + mobile touch/press).
 *
 * Variants:
 * - "primary": Orange liquid fill in both themes (#D94E1F light / #FF6E40 dark).
 * - "secondary": Black liquid fill in light mode (#121210), white liquid fill in dark mode (#F4F1EA).
 * - "island-primary": Tuned for the inverted Dynamic Island surface.
 */
export default function BlobButton({
  as,
  href,
  type = 'button',
  variant = 'primary',
  className = '',
  onClick,
  onPointerDown,
  children,
  radius,
  style,
  ref,
  ...rest
}) {
  const [touchActive, setTouchActive] = useState(false);
  const resetTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) {
        window.clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  const triggerTouchPulse = useCallback(() => {
    setTouchActive(true);
    if (resetTimerRef.current) {
      window.clearTimeout(resetTimerRef.current);
    }
    resetTimerRef.current = window.setTimeout(() => {
      setTouchActive(false);
    }, 620);
  }, []);

  const handlePointerDown = (e) => {
    // Give touch/pen users the full rising water fill right on tap
    if (e.pointerType !== 'mouse') {
      triggerTouchPulse();
    }
    onPointerDown?.(e);
  };

  const handleClick = (e) => {
    if (typeof window !== 'undefined' && window.matchMedia?.('(hover: none)').matches) {
      triggerTouchPulse();
    }
    onClick?.(e);
  };

  const Tag = as || (href ? 'a' : 'button');
  const variantClass =
    variant === 'secondary'
      ? 'blob-btn--secondary'
      : variant === 'island-primary'
        ? 'blob-btn--island-primary'
        : 'blob-btn--primary';

  const mergedStyle = radius ? { '--blob-radius': radius, ...style } : style;

  return (
    <Tag
      ref={ref}
      href={href}
      type={Tag === 'button' ? type : undefined}
      onPointerDown={handlePointerDown}
      onClick={handleClick}
      data-blob-active={touchActive ? 'true' : undefined}
      style={mergedStyle}
      className={`blob-btn ${variantClass} ${className}`}
      {...rest}
    >
      <span className="blob-btn__content">{children}</span>
      <span className="blob-btn__inner" aria-hidden="true">
        <span className="blob-btn__blobs">
          <span className="blob-btn__blob" />
          <span className="blob-btn__blob" />
          <span className="blob-btn__blob" />
          <span className="blob-btn__blob" />
        </span>
      </span>
    </Tag>
  );
}
