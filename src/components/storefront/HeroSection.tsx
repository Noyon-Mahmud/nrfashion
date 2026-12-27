"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { ArrowRight, Pause, Play, Sparkles } from "lucide-react";

interface HeroSectionProps {
  onExploreHijabs: () => void;
  heroVideoUrl?: string;
  heroPosterUrl?: string;
  heroOfferImg1?: string;
  heroOfferImg2?: string;
  heroBadge?: string;
  heroTitle?: string;
  heroHighlight?: string;
  heroDescription?: string;
}

function extractYouTubeId(url: string): string | null {
  const trimmed = url.trim();
  if (!trimmed) return null;
  const match =
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/.exec(
      trimmed
    );
  return match ? match[1] : null;
}

export function HeroSection({
  onExploreHijabs,
  heroVideoUrl = "/videos/hijab-lookbook.mp4",
  heroPosterUrl = "/videos/hijab-lookbook-poster.jpg",
  heroOfferImg1 = "/products/indian-joypuri-221.jpg",
  heroOfferImg2 = "/products/hijab-102.jpg",
  heroBadge = "Spring / Eid 2026 Collection",
  heroTitle = "Modest Elegance &",
  heroHighlight = "Designer Collections.",
  heroDescription = "Explore authentic Malaysian readymade hijabs, full-coverage slab cotton khimars, exquisite Indian 3-pieces, Joypuri print suits, and trending co-ord sets.",
}: HeroSectionProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [videoReady, setVideoReady] = useState(false);

  const youtubeId = useMemo(() => extractYouTubeId(heroVideoUrl), [heroVideoUrl]);
  const videoSrc = heroVideoUrl?.trim() || "/videos/hijab-lookbook.mp4";

  // Defer video network fetch until after initial paint for fast page load
  useEffect(() => {
    const timer = setTimeout(() => setVideoReady(true), 120);
    return () => clearTimeout(timer);
  }, [videoSrc]);

  const toggleVideo = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play().catch(() => {});
      setIsPlaying(true);
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  return (
    <section className="relative overflow-hidden border-b border-[#E7E2DA] bg-[#F3EFE8]">
      {/* Lightweight Poster Layer for Instant First Paint */}
      <Image
        src={heroPosterUrl || "/videos/hijab-lookbook-poster.jpg"}
        alt=""
        fill
        priority
        unoptimized={Boolean(heroPosterUrl?.startsWith("/api/") || heroPosterUrl?.startsWith("http"))}
        sizes="100vw"
        className="object-cover object-center scale-[1.02] pointer-events-none select-none opacity-60"
      />

      {/* Deferred Background Video (YouTube or Direct/Uploaded MP4) */}
      {videoReady && youtubeId ? (
        <div className="absolute inset-0 overflow-hidden pointer-events-none select-none">
          <iframe
            src={`https://www.youtube.com/embed/${youtubeId}?autoplay=1&mute=1&loop=1&playlist=${youtubeId}&controls=0&showinfo=0&rel=0&playsinline=1&modestbranding=1`}
            title="NR Fashion Background Film"
            allow="autoplay; encrypted-media; picture-in-picture"
            loading="lazy"
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[177.78vh] min-w-full h-[56.25vw] min-h-full pointer-events-none border-0"
          />
        </div>
      ) : (
        videoReady && (
          <video
            key={videoSrc}
            ref={videoRef}
            src={videoSrc}
            poster={heroPosterUrl || "/videos/hijab-lookbook-poster.jpg"}
            preload="none"
            autoPlay
            loop
            muted
            playsInline
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            className="absolute inset-0 w-full h-full object-cover object-center scale-[1.02] pointer-events-none select-none"
          />
        )
      )}

      {/* Responsive Warm Editorial Overlay for Readability */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#FAF8F5]/92 via-[#FAF8F5]/82 to-[#F3EFE8]/92 lg:bg-gradient-to-r lg:from-[#FAF8F5]/95 lg:via-[#FAF8F5]/82 lg:to-[#FAF8F5]/40 pointer-events-none" />
      <div className="absolute inset-0 bg-[#FAF8F5]/15 backdrop-blur-[1.5px] pointer-events-none" />

      {/* Video Play/Pause Control (for direct/uploaded video) */}
      {!youtubeId && (
        <button
          type="button"
          onClick={toggleVideo}
          aria-label={isPlaying ? "Pause background video" : "Play background video"}
          className="absolute bottom-3 right-3 sm:bottom-5 sm:right-5 z-20 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1C1917]/70 hover:bg-[#1C1917] text-[#FAF8F5] backdrop-blur-md border border-white/20 text-[10px] uppercase tracking-[0.16em] font-medium transition cursor-pointer shadow-sm"
        >
          {isPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
          <span className="hidden sm:inline">{isPlaying ? "Pause Film" : "Play Film"}</span>
        </button>
      )}

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-14 grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-10 lg:gap-12 items-center">
        {/* Left Editorial Copy */}
        <div className="lg:col-span-6 space-y-4 sm:space-y-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/75 backdrop-blur-xs border border-[#E7E2DA] text-[10px] uppercase tracking-[0.22em] text-[#9A7B4F] font-semibold">
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>{heroBadge}</span>
          </div>

          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal tracking-tight text-[#1C1917] leading-[1.15]">
            {heroTitle} <br />
            <span className="italic text-[#9A7B4F]">{heroHighlight}</span>
          </h1>

          <p className="text-[#44403C] text-xs sm:text-sm max-w-lg leading-relaxed font-normal">
            {heroDescription}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href="#collection"
              className="min-h-[44px] px-6 py-3 bg-[#1C1917] hover:bg-black text-[#FAF8F5] text-xs uppercase tracking-[0.16em] font-medium transition flex items-center gap-2 shadow-sm"
            >
              <span>View Products</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>

            <button
              type="button"
              onClick={onExploreHijabs}
              className="min-h-[44px] px-5 py-3 bg-white/80 hover:bg-white backdrop-blur-xs border border-[#1C1917]/30 hover:border-[#1C1917] text-[#1C1917] text-xs uppercase tracking-[0.16em] font-medium transition cursor-pointer"
            >
              Explore Hijabs
            </button>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-4 border-t border-[#D6CFC4]/80 max-w-md text-[11px] text-[#44403C]">
            <div>
              <span className="font-serif text-base text-[#1C1917] block">21 Designs</span>
              <span>Original Catalog</span>
            </div>
            <div>
              <span className="font-serif text-base text-[#1C1917] block">100%</span>
              <span>Quality Fabrics</span>
            </div>
            <div>
              <span className="font-serif text-base text-[#1C1917] block">24–48h</span>
              <span>BD Express COD</span>
            </div>
          </div>
        </div>

        {/* Right Dual Offer Image Cards (Clean, No Price Bar, Mobile Optimized) */}
        <div className="lg:col-span-6 grid grid-cols-2 gap-3 sm:gap-5 lg:gap-6 items-start">
          <a
            href="#collection"
            className="group block rounded-2xl overflow-hidden bg-[#EBE6DD] border-2 border-white/90 shadow-xl ring-1 ring-[#C5A880]/30 transition hover:-translate-y-1 hover:shadow-2xl"
          >
            <div className="relative aspect-[4/5] sm:aspect-[3/4] w-full overflow-hidden">
              <Image
                src={heroOfferImg1 || "/products/indian-joypuri-221.jpg"}
                alt="Special Offer 1"
                fill
                priority
                unoptimized={Boolean(
                  heroOfferImg1?.startsWith("/api/") ||
                    heroOfferImg1?.startsWith("http") ||
                    heroOfferImg1?.startsWith("data:")
                )}
                sizes="(max-width: 1024px) 46vw, 25vw"
                className="object-cover group-hover:scale-105 transition duration-700"
              />
            </div>
          </a>

          <a
            href="#collection"
            className="group block mt-3 sm:mt-8 lg:mt-10 rounded-2xl overflow-hidden bg-[#EBE6DD] border-2 border-white/90 shadow-xl ring-1 ring-[#C5A880]/30 transition hover:-translate-y-1 hover:shadow-2xl"
          >
            <div className="relative aspect-[4/5] sm:aspect-[3/4] w-full overflow-hidden">
              <Image
                src={heroOfferImg2 || "/products/hijab-102.jpg"}
                alt="Special Offer 2"
                fill
                priority
                unoptimized={Boolean(
                  heroOfferImg2?.startsWith("/api/") ||
                    heroOfferImg2?.startsWith("http") ||
                    heroOfferImg2?.startsWith("data:")
                )}
                sizes="(max-width: 1024px) 46vw, 25vw"
                className="object-cover group-hover:scale-105 transition duration-700"
              />
            </div>
          </a>
        </div>
      </div>
    </section>
  );
}
