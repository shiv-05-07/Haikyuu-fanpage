import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import './globals.css';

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

export const metadata: Metadata = {
  title: 'Haikyuu!! — The Flight of the Crows',
  description:
    'An immersive cinematic anime and manga-inspired interactive fan experience dedicated to Haikyuu!!',
  openGraph: {
    title: 'Haikyuu!! — The Flight of the Crows',
    description:
      'An immersive cinematic anime and manga-inspired interactive fan experience dedicated to Haikyuu!!',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Haikyuu!! — The Flight of the Crows',
    description:
      'An immersive cinematic anime and manga-inspired interactive fan experience dedicated to Haikyuu!!',
  },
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
        <link
          rel="preload"
          as="image"
          href="/assets/aistudio/hinataspike.webp"
          fetchPriority="high"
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
