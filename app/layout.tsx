import type {Metadata} from 'next';
import './globals.css';
import LiquidGlassProvider from '@/components/LiquidGlassProvider';

export const metadata: Metadata = {
  title: 'Haikyuu!! — The Flight of the Crows',
  description: 'An immersive cinematic anime and manga-inspired interactive fan experience dedicated to Haikyuu!!',
  openGraph: {
    title: 'Haikyuu!! — The Flight of the Crows',
    description: 'An immersive cinematic anime and manga-inspired interactive fan experience dedicated to Haikyuu!!',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Haikyuu!! — The Flight of the Crows',
    description: 'An immersive cinematic anime and manga-inspired interactive fan experience dedicated to Haikyuu!!',
  },
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Noto+Sans+JP:wght@400;700;900&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans antialiased bg-[#F5F2EA] text-[#101010] dark:bg-[#101010] dark:text-[#F5F2EA] selection:bg-[#F26A21] selection:text-white transition-colors duration-300" suppressHydrationWarning>
        <LiquidGlassProvider />
        {children}
      </body>
    </html>
  );
}
