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
    { media: '(prefers-color-scheme: dark)', color: '#0B0B0A' },
    { media: '(prefers-color-scheme: light)', color: '#F5F2EB' },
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
        className="font-sans antialiased bg-[var(--bg-canvas)] text-[var(--text-primary)] selection:bg-[var(--accent-primary)] selection:text-[var(--accent-on-primary)] transition-colors duration-200"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
