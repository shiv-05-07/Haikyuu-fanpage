'use client';

import { useEffect } from 'react';

export default function LiquidGlassProvider() {
  useEffect(() => {
    import('@zerowing/liquid-glass').catch(() => {});
  }, []);

  return null;
}
