'use client';

import { DepthLayer } from './MotionSystem';

export default function ParallaxSection({
  children,
  className = '',
  offset = 0,
  speed = 1,
  axis = 'y',
  zIndex,
  style,
}) {
  if (!offset) {
    return (
      <div
        className={className}
        style={zIndex !== undefined ? { zIndex, ...style } : style}
      >
        {children}
      </div>
    );
  }

  return (
    <DepthLayer
      offset={offset}
      speed={speed}
      axis={axis}
      className={className}
      style={zIndex !== undefined ? { zIndex, ...style } : style}
    >
      {children}
    </DepthLayer>
  );
}
