'use client';

import { useState } from 'react';
import { Menu, X, Trophy, Volume2, VolumeX } from 'lucide-react';
import ThemeToggle from './ThemeToggle';

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);

  const toggleSound = () => {
    setSoundEnabled(!soundEnabled);
  };

  return (
    <header className="sticky top-0 z-50 backdrop-blur-md bg-[#F5F2EA]/90 dark:bg-[#101010]/90 border-b border-neutral-200 dark:border-neutral-800 transition-colors">
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between gap-8">
        
        {/* Zone 1: Brand Wordmark */}
        <a href="#" className="flex items-center gap-3 group shrink-0">
          <div className="w-10 h-10 bg-[#F26A21] rounded-lg flex items-center justify-center font-display text-2xl text-white shadow-lg shadow-[#F26A21]/30 group-hover:scale-105 transition-transform">
            烏
          </div>
          <div className="flex flex-col">
            <span className="font-display text-2xl tracking-wider text-neutral-900 dark:text-neutral-100">
              HAIKYUU!!
            </span>
            <span className="text-[10px] tracking-widest text-[#F26A21] font-semibold uppercase font-jp">
              ハイキュー!!
            </span>
          </div>
        </a>

        {/* Zone 2: Navigation Links (4-5 items, whitespace-nowrap) */}
        <nav className="hidden lg:flex items-center gap-8 text-sm font-semibold text-neutral-600 dark:text-neutral-300">
          <a href="#story" className="hover:text-[#F26A21] dark:hover:text-[#F26A21] transition-colors whitespace-nowrap shrink-0">
            Story
          </a>
          <a href="#characters" className="hover:text-[#F26A21] dark:hover:text-[#F26A21] transition-colors whitespace-nowrap shrink-0">
            Characters
          </a>
          <a href="#rivalries" className="hover:text-[#F26A21] dark:hover:text-[#F26A21] transition-colors whitespace-nowrap shrink-0">
            Rivalries
          </a>
          <a href="#timeline" className="hover:text-[#F26A21] dark:hover:text-[#F26A21] transition-colors whitespace-nowrap shrink-0">
            Timeline
          </a>
          <a href="#gallery" className="hover:text-[#F26A21] dark:hover:text-[#F26A21] transition-colors whitespace-nowrap shrink-0">
            Gallery
          </a>
          <a href="#quiz" className="hover:text-[#F26A21] dark:hover:text-[#F26A21] transition-colors whitespace-nowrap shrink-0 flex items-center gap-1">
            <Trophy className="w-3.5 h-3.5 text-[#F26A21]" /> Quiz
          </a>
        </nav>

        {/* Zone 3: Primary Action & Theme Toggle */}
        <div className="flex items-center gap-4 shrink-0">
          <button
            onClick={toggleSound}
            aria-label="Toggle ambient sound effect"
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full border border-neutral-300 dark:border-neutral-700 hover:border-[#F26A21] transition-colors text-neutral-700 dark:text-neutral-300"
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5 text-[#F26A21]" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span>{soundEnabled ? 'SE ON' : 'SE OFF'}</span>
          </button>

          <ThemeToggle />

          <a
            href="#quiz"
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white bg-[#F26A21] hover:bg-[#d55512] rounded-lg shadow-md shadow-[#F26A21]/20 transition-all whitespace-nowrap shrink-0"
          >
            Play Challenge
          </a>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2.5 text-neutral-800 dark:text-neutral-200"
            aria-label="Open mobile menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileMenuOpen && (
        <div className="lg:hidden absolute top-full left-0 w-full bg-[#F5F2EA] dark:bg-[#101010] border-b border-neutral-200 dark:border-neutral-800 p-6 flex flex-col gap-4 shadow-xl">
          <a
            href="#story"
            onClick={() => setMobileMenuOpen(false)}
            className="text-lg font-semibold text-neutral-800 dark:text-neutral-200 hover:text-[#F26A21]"
          >
            Story
          </a>
          <a
            href="#characters"
            onClick={() => setMobileMenuOpen(false)}
            className="text-lg font-semibold text-neutral-800 dark:text-neutral-200 hover:text-[#F26A21]"
          >
            Characters
          </a>
          <a
            href="#rivalries"
            onClick={() => setMobileMenuOpen(false)}
            className="text-lg font-semibold text-neutral-800 dark:text-neutral-200 hover:text-[#F26A21]"
          >
            Rivalries
          </a>
          <a
            href="#timeline"
            onClick={() => setMobileMenuOpen(false)}
            className="text-lg font-semibold text-neutral-800 dark:text-neutral-200 hover:text-[#F26A21]"
          >
            Timeline
          </a>
          <a
            href="#gallery"
            onClick={() => setMobileMenuOpen(false)}
            className="text-lg font-semibold text-neutral-800 dark:text-neutral-200 hover:text-[#F26A21]"
          >
            Gallery
          </a>
          <a
            href="#quiz"
            onClick={() => setMobileMenuOpen(false)}
            className="text-lg font-semibold text-[#F26A21]"
          >
            Fan Quiz Challenge
          </a>
        </div>
      )}
    </header>
  );
}
