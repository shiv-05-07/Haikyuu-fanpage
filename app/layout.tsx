import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import {
  IS_INDEXABLE_DEPLOYMENT,
  PRODUCTION_ORIGIN,
  SITE_CREATOR,
  SITE_NAME,
  SOCIAL_IMAGE_ALT,
  SOCIAL_IMAGE_HEIGHT,
  SOCIAL_IMAGE_PATH,
  SOCIAL_IMAGE_WIDTH,
} from '@/lib/siteConfig';

const bricolageGrotesque = localFont({
  src: './fonts/bricolage-grotesque-latin.woff2',
  weight: '400 800',
  style: 'normal',
  display: 'swap',
  variable: '--font-bricolage',
});

const fraunces = localFont({
  src: './fonts/fraunces-italic-latin.woff2',
  weight: '400 500',
  style: 'italic',
  display: 'swap',
  variable: '--font-fraunces',
});

const jetbrainsMono = localFont({
  src: './fonts/jetbrains-mono-latin.woff2',
  weight: '400 600',
  style: 'normal',
  display: 'swap',
  variable: '--font-jetbrains-mono',
});

const SITE_DESCRIPTION =
  'An immersive interactive Haikyuu!! fan experience. Explore iconic characters, legendary rivalries, volleyball tactics, memorable artwork and discover your fan rank through the Volleyball IQ Challenge.';

const OG_DESCRIPTION =
  'An immersive interactive Haikyuu!! fan experience. Explore iconic characters, legendary rivalries, volleyball tactics, memorable artwork and discover your fan rank.';

export const metadata: Metadata = {
  ...(PRODUCTION_ORIGIN ? { metadataBase: new URL(PRODUCTION_ORIGIN) } : {}),
  title: SITE_NAME,
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  creator: SITE_CREATOR,
  authors: [{ name: SITE_CREATOR }],
  category: 'Interactive fan experience / Anime / Sports storytelling',
  ...(PRODUCTION_ORIGIN ? { alternates: { canonical: '/' } } : {}),
  robots: {
    index: IS_INDEXABLE_DEPLOYMENT,
    follow: IS_INDEXABLE_DEPLOYMENT,
  },
  openGraph: {
    title: SITE_NAME,
    description: OG_DESCRIPTION,
    siteName: SITE_NAME,
    type: 'website',
    locale: 'en_US',
    ...(PRODUCTION_ORIGIN ? { url: `${PRODUCTION_ORIGIN}/` } : {}),
    images: [
      {
        url: SOCIAL_IMAGE_PATH,
        width: SOCIAL_IMAGE_WIDTH,
        height: SOCIAL_IMAGE_HEIGHT,
        alt: SOCIAL_IMAGE_ALT,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_NAME,
    description: 'An immersive interactive Haikyuu fan experience.',
    images: [
      {
        url: SOCIAL_IMAGE_PATH,
        alt: SOCIAL_IMAGE_ALT,
      },
    ],
  },
};

const jsonLdPayload = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      name: SITE_NAME,
      description: SITE_DESCRIPTION,
      inLanguage: 'en',
      creator: {
        '@type': 'Person',
        name: SITE_CREATOR,
      },
      ...(PRODUCTION_ORIGIN ? { url: `${PRODUCTION_ORIGIN}/` } : {}),
    },
    {
      '@type': 'WebPage',
      name: SITE_NAME,
      description: SITE_DESCRIPTION,
      inLanguage: 'en',
      ...(PRODUCTION_ORIGIN
        ? {
            url: `${PRODUCTION_ORIGIN}/`,
            primaryImageOfPage: {
              '@type': 'ImageObject',
              url: `${PRODUCTION_ORIGIN}${SOCIAL_IMAGE_PATH}`,
              width: SOCIAL_IMAGE_WIDTH,
              height: SOCIAL_IMAGE_HEIGHT,
            },
          }
        : {}),
    },
  ],
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#121212' },
    { media: '(prefers-color-scheme: light)', color: '#ECE9E1' },
  ],
};

// Synchronously applies stored theme before first paint (defaults to Warm Obsidian dark mode).
const themeInitScript = `(function(){try{var s=localStorage.getItem('haikyuu_theme');var t=(s==='light'||s==='dark')?s:'dark';var d=document.documentElement;if(t==='dark'){d.classList.add('dark');d.setAttribute('data-theme','dark');}else{d.classList.remove('dark');d.setAttribute('data-theme','light');}}catch(e){document.documentElement.classList.add('dark');document.documentElement.setAttribute('data-theme','dark');}})();`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      data-theme="dark"
      className={`dark ${bricolageGrotesque.variable} ${fraunces.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdPayload) }}
        />
      </head>
      <body
        className="font-sans antialiased bg-[var(--bg-canvas)] text-[var(--text-primary)] selection:bg-[var(--accent-primary)] selection:text-[var(--accent-on-primary)] transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
        suppressHydrationWarning
      >
        {children}
        {/* Global SVG gooey filter for liquid blob-fill buttons (never display:none so Firefox/Safari apply it) */}
        <svg
          aria-hidden="true"
          width="0"
          height="0"
          style={{ position: 'fixed', width: 0, height: 0, overflow: 'hidden', pointerEvents: 'none' }}
          xmlns="http://www.w3.org/2000/svg"
          version="1.1"
        >
          <defs>
            <filter id="goo">
              <feGaussianBlur in="SourceGraphic" result="blur" stdDeviation="10" />
              <feColorMatrix
                in="blur"
                mode="matrix"
                values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 21 -7"
                result="goo"
              />
              <feBlend in2="goo" in="SourceGraphic" result="mix" />
            </filter>
          </defs>
        </svg>
      </body>
    </html>
  );
}
