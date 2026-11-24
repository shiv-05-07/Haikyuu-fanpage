'use client';

export default function Footer() {
  return (
    <footer className="bg-[#101010] text-neutral-400 py-16 px-6 border-t border-neutral-800">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
        
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#F26A21] rounded-lg flex items-center justify-center font-display text-2xl text-white shadow-lg">
            烏
          </div>
          <div className="flex flex-col">
            <span className="font-display text-2xl tracking-wider text-white">
              HAIKYUU!!
            </span>
            <span className="text-[10px] tracking-widest text-[#F26A21] font-semibold font-jp">
              ハイキュー!! — 飛べ
            </span>
          </div>
        </div>

        {/* Links */}
        <div className="flex flex-wrap items-center justify-center gap-6 text-sm font-semibold text-neutral-300">
          <a href="#story" className="hover:text-[#F26A21] transition-colors">Story</a>
          <a href="#characters" className="hover:text-[#F26A21] transition-colors">Characters</a>
          <a href="#rivalries" className="hover:text-[#F26A21] transition-colors">Rivalries</a>
          <a href="#timeline" className="hover:text-[#F26A21] transition-colors">Timeline</a>
          <a href="#gallery" className="hover:text-[#F26A21] transition-colors">Gallery</a>
          <a href="#quiz" className="hover:text-[#F26A21] transition-colors">Fan Quiz</a>
        </div>

        {/* Copyright */}
        <div className="text-xs text-neutral-500 text-center md:text-right">
          <p>© {new Date().getFullYear()} Haikyuu!! Fan Experience.</p>
          <p className="mt-1">Created with passion for Haruichi Furudate’s legendary masterpiece.</p>
        </div>

      </div>
    </footer>
  );
}
