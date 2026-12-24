"use client";

import React, { useRef, useState } from "react";
import { Pause, Play, Sparkles, ArrowRight } from "lucide-react";

interface HijabVideoSectionProps {
  onExploreHijabs?: () => void;
}

export function HijabVideoSection({ onExploreHijabs }: HijabVideoSectionProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play();
      setIsPlaying(true);
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-16 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.25em] text-[#9A7B4F] font-semibold">
            <Sparkles className="w-3 h-3 text-[#B59461]" />
            Hijab In Motion · Editorial Film
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl font-normal text-[#1C1917]">
            The Art of Modest Draping
          </h2>
        </div>

        <p className="text-xs sm:text-[13px] text-[#57534E] max-w-md leading-relaxed">
          Effortless grace in every fold — watch our signature georgette, satin silk, and chiffon hijabs styled for everyday elegance.
        </p>
      </div>

      <div className="relative overflow-hidden bg-[#1C1917] border border-[#E7E2DA] shadow-sm group">
        <div className="relative aspect-[16/9] sm:aspect-[21/9] w-full overflow-hidden">
          <video
            ref={videoRef}
            src="/videos/hijab-lookbook.mp4"
            poster="/videos/hijab-lookbook-poster.jpg"
            preload="none"
            autoPlay
            loop
            muted
            playsInline
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            className="w-full h-full object-cover object-center"
          />

          {/* Subtle Editorial Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#1C1917]/80 via-[#1C1917]/20 to-transparent pointer-events-none" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#1C1917]/65 via-transparent to-transparent pointer-events-none" />

          {/* Top-right Play/Pause Control */}
          <div className="absolute top-4 right-4 z-10 flex items-center gap-2">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? "Pause lookbook video" : "Play lookbook video"}
              className="w-10 h-10 rounded-full bg-white/15 backdrop-blur-md border border-white/30 text-white hover:bg-white/25 transition flex items-center justify-center cursor-pointer"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
            </button>
          </div>

          {/* Bottom-left Editorial Copy & CTA */}
          <div className="absolute bottom-5 left-5 sm:bottom-8 sm:left-8 z-10 max-w-lg space-y-2.5 sm:space-y-3">
            <span className="inline-block px-2.5 py-1 bg-white/15 backdrop-blur-md border border-white/25 text-[10px] uppercase tracking-[0.2em] text-[#FAF8F5] font-medium">
              NR Fashion · Lookbook
            </span>
            <h3 className="font-serif text-xl sm:text-3xl lg:text-4xl text-white font-normal tracking-wide leading-tight">
              Timeless Hijab Silhouettes
            </h3>
            <p className="hidden sm:block text-xs sm:text-sm text-[#FAF8F5]/85 leading-relaxed">
              Breathable fabrics, fluid drapes, and rich neutral tones crafted for modern modest wear across Bangladesh.
            </p>
            {onExploreHijabs && (
              <div className="pt-1">
                <button
                  type="button"
                  onClick={onExploreHijabs}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-[#1C1917] hover:bg-[#FAF8F5] text-[11px] font-semibold uppercase tracking-[0.18em] transition cursor-pointer shadow-sm"
                >
                  Explore Hijab Collection
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
