export const SITE_NAME = 'Haikyuu!! — The Flight of the Crows';
export const SITE_CREATOR = 'Shivam Suthar';
export const SOCIAL_IMAGE_PATH = '/assets/social/haikyuu-social-preview.png';
export const SOCIAL_IMAGE_WIDTH = 1200;
export const SOCIAL_IMAGE_HEIGHT = 630;
export const SOCIAL_IMAGE_ALT =
  'Haikyuu!! — The Flight of the Crows, featuring Shoyo Hinata in a cinematic volleyball editorial.';

const PLACEHOLDER_HOST_PATTERN =
  /localhost|127\.0\.0\.1|0\.0\.0\.0|your-final-domain|your-production-domain|example\.com|my_app_url/i;

function normalizeCandidateOrigin(rawValue: string | undefined): string | null {
  if (!rawValue) return null;
  const trimmed = rawValue.trim();
  if (!trimmed) return null;

  const withScheme = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  try {
    const parsed = new URL(withScheme);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    if (PLACEHOLDER_HOST_PATTERN.test(parsed.hostname)) {
      return null;
    }
    // Enforce HTTPS for public canonical/social URLs
    const normalizedProtocol = 'https:';
    return `${normalizedProtocol}//${parsed.host}`.replace(/\/+$/, '');
  } catch {
    return null;
  }
}

export function resolveProductionOrigin(): string | null {
  const vercelProd = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const vercelDeploy =
    process.env.VERCEL_ENV === 'production' ? process.env.VERCEL_URL : undefined;

  const candidates = [
    process.env.NEXT_PUBLIC_SITE_URL,
    process.env.SITE_URL,
    vercelProd,
    vercelDeploy,
    process.env.APP_URL,
  ];

  for (const candidate of candidates) {
    const valid = normalizeCandidateOrigin(candidate);
    if (valid) return valid;
  }

  return null;
}

export const PRODUCTION_ORIGIN = resolveProductionOrigin();
export const IS_INDEXABLE_DEPLOYMENT =
  Boolean(PRODUCTION_ORIGIN) && process.env.VERCEL_ENV !== 'preview';
