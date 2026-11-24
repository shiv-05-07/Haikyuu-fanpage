'use client';

import { useState, useEffect } from 'react';
import { Sun, Moon } from 'lucide-react';

export default function ThemeToggle() {
  const [isDark, setIsDark] = useState(() => {
    if (typeof window === 'undefined') return false;
    const stored = localStorage.getItem('haikyuu_theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    return stored ? stored === 'dark' : prefersDark;
  });

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('haikyuu_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('haikyuu_theme', 'light');
    }
  }, [isDark]);

  const toggleTheme = () => {
    setIsDark(!isDark);
  };

  return (
    <button
      onClick={toggleTheme}
      aria-label="Toggle theme"
      className="p-2.5 rounded-full border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-800 dark:text-neutral-200 hover:border-[#F26A21] dark:hover:border-[#F26A21] transition-colors shadow-sm"
    >
      {isDark ? <Sun className="w-4 h-4 text-[#F26A21]" /> : <Moon className="w-4 h-4 text-[#F26A21]" />}
    </button>
  );
}
