'use client';

import { useState } from 'react';
import { GALLERY_ITEMS } from '@/data/haikyuuData';
import { Sparkles, Image as ImageIcon, X, Eye } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function Gallery() {
  const [activeImage, setActiveImage] = useState(null);
  const [loadedImages, setLoadedImages] = useState({});

  const handleImageLoad = (id) => {
    setLoadedImages((prev) => ({ ...prev, [id]: true }));
  };

  return (
    <section id="gallery" className="py-28 px-6 bg-[#EAE5D9] dark:bg-[#141414] relative overflow-hidden transition-colors">
      <div className="absolute inset-0 bg-halftone opacity-15 pointer-events-none" />
      <div className="absolute inset-0 bg-speed-lines opacity-20 pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10">
        
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-3xl mx-auto mb-20"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F26A21]/10 border border-[#F26A21]/30 text-[#F26A21] text-xs font-bold uppercase tracking-widest mb-4">
            <ImageIcon className="w-3.5 h-3.5" />
            <span>Curated Collection</span>
          </div>
          <h2 className="font-display text-5xl sm:text-7xl tracking-tight text-neutral-900 dark:text-neutral-50 mb-6">
            FRAMES THAT LIVE <span className="text-[#F26A21]">FOREVER</span>
          </h2>
          <p className="text-neutral-700 dark:text-neutral-300 text-lg sm:text-xl font-medium">
            Iconic anime moments, emotional character triumphs, and high-velocity volleyball action sequences. Click any frame to inspect in full screen.
          </p>
        </motion.div>

        {/* Gallery Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {GALLERY_ITEMS.map((item, idx) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
              whileHover={{ y: -8, scale: 1.02 }}
              onClick={() => setActiveImage(item)}
              className="group cursor-pointer rounded-2xl bg-white dark:bg-neutral-900 border-2 border-neutral-900 dark:border-neutral-800 shadow-[6px_6px_0px_0px_#101010] dark:shadow-[6px_6px_0px_0px_#F26A21] overflow-hidden flex flex-col relative"
            >
              <div className="relative h-64 bg-neutral-900 overflow-hidden">
                {!loadedImages[item.id] && (
                  <div className="absolute inset-0 bg-neutral-300 dark:bg-neutral-800 animate-pulse flex items-center justify-center">
                    <span className="text-xs uppercase tracking-widest text-neutral-500 font-bold">Loading Frame...</span>
                  </div>
                )}
                <img
                  src={item.image}
                  alt={item.title}
                  onLoad={() => handleImageLoad(item.id)}
                  className={`w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ${loadedImages[item.id] ? 'opacity-100' : 'opacity-0'}`}
                  referrerPolicy="no-referrer"
                />
                <div className="absolute top-4 left-4 bg-neutral-900/95 text-white font-mono text-xs px-3 py-1 rounded-lg border border-neutral-700 shadow-md">
                  {item.category}
                </div>
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <div className="px-4 py-2 bg-[#F26A21] text-white font-bold text-xs uppercase tracking-widest rounded-xl shadow-lg flex items-center gap-2 transform translate-y-2 group-hover:translate-y-0 transition-transform">
                    <Eye className="w-4 h-4" /> Inspect Frame
                  </div>
                </div>
              </div>
              <div className="p-6">
                <h3 className="font-display text-2xl text-neutral-900 dark:text-neutral-50 mb-2 group-hover:text-[#F26A21] transition-colors">
                  {item.title}
                </h3>
                <p className="text-neutral-700 dark:text-neutral-300 text-sm">
                  {item.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>

      </div>

      {/* Fullscreen Lightbox Modal */}
      <AnimatePresence>
        {activeImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative max-w-5xl w-full bg-neutral-900 border-2 border-neutral-700 rounded-3xl overflow-hidden shadow-2xl"
            >
              <button
                onClick={() => setActiveImage(null)}
                aria-label="Close lightbox"
                className="absolute top-4 right-4 z-10 p-2.5 rounded-full bg-black/80 text-white hover:bg-[#F26A21] transition-colors"
              >
                <X className="w-6 h-6" />
              </button>

              <div className="max-h-[75vh] bg-black flex items-center justify-center overflow-hidden">
                <img
                  src={activeImage.image}
                  alt={activeImage.title}
                  className="max-h-[75vh] w-auto object-contain"
                  referrerPolicy="no-referrer"
                />
              </div>

              <div className="p-6 bg-neutral-900 border-t border-neutral-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <span className="text-xs uppercase tracking-widest text-[#F26A21] font-bold">
                    {activeImage.category}
                  </span>
                  <h3 className="font-display text-3xl text-white">
                    {activeImage.title}
                  </h3>
                  <p className="text-neutral-400 text-sm">
                    {activeImage.description}
                  </p>
                </div>
                <button
                  onClick={() => setActiveImage(null)}
                  className="px-6 py-2.5 bg-[#F26A21] hover:bg-[#d55512] text-white text-xs font-bold uppercase tracking-wider rounded-lg transition-colors whitespace-nowrap"
                >
                  Close View
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
