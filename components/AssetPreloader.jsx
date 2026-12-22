'use client';

import { useEffect } from 'react';
import { startIdleAssetPreload } from '@/lib/imagePreloader';

export default function AssetPreloader() {
  useEffect(() => {
    return startIdleAssetPreload();
  }, []);

  return null;
}
