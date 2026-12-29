import type { MetadataRoute } from 'next';
import {
  IS_INDEXABLE_DEPLOYMENT,
  PRODUCTION_ORIGIN,
} from '@/lib/siteConfig';

export default function sitemap(): MetadataRoute.Sitemap {
  if (!IS_INDEXABLE_DEPLOYMENT || !PRODUCTION_ORIGIN) {
    return [];
  }

  return [
    {
      url: `${PRODUCTION_ORIGIN}/`,
      lastModified: new Date('2026-12-29'),
      changeFrequency: 'monthly',
      priority: 1,
    },
  ];
}
