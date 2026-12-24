"use client";

import React from "react";
import { ArrowRight, Sparkles } from "lucide-react";
import { PromoBannerItem } from "@/lib/storeData";

interface PromoBannersSectionProps {
  banners: PromoBannerItem[];
  onBannerClick: (linkUrl: string) => void;
}

export function PromoBannersSection({
  banners,
  onBannerClick,
}: PromoBannersSectionProps) {
  const activeBanners = banners.filter((b) => b.active);
  if (activeBanners.length === 0) return null;

  const gridClass =
    activeBanners.length === 1
      ? "grid-cols-1"
      : activeBanners.length === 2
      ? "grid-cols-1 md:grid-cols-2"
      : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3";

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 sm:pt-10">
      <div className={`grid ${gridClass} gap-4 sm:gap-6`}>
        {activeBanners.map((b) => (
          <div
            key={b.id}
            onClick={() => onBannerClick(b.linkUrl)}
            className="group relative overflow-hidden bg-[#1C1917] border border-[#E7E2DA] shadow-sm cursor-pointer min-h-[220px] sm:min-h-[260px] flex items-end"
          >
            {b.imageUrl && (
              <img
                src={b.imageUrl}
                alt={b.title}
                className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-105 transition duration-700"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#1C1917]/90 via-[#1C1917]/45 to-transparent" />

            <div className="relative z-10 p-5 sm:p-6 space-y-2 w-full">
              {b.badge && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-white/15 backdrop-blur-xs border border-white/25 text-[10px] uppercase tracking-[0.2em] text-[#FDE68A] font-semibold">
                  <Sparkles className="w-3 h-3" />
                  <span>{b.badge}</span>
                </span>
              )}
              <h3 className="font-serif text-xl sm:text-2xl text-white font-normal leading-snug">
                {b.title}
              </h3>
              {b.subtitle && (
                <p className="text-xs text-[#FAF8F5]/85 line-clamp-2 max-w-md">
                  {b.subtitle}
                </p>
              )}
              <div className="pt-1">
                <span className="inline-flex items-center gap-1.5 px-4 py-2 bg-white text-[#1C1917] group-hover:bg-[#FAF8F5] text-[10px] uppercase tracking-[0.18em] font-semibold transition">
                  <span>{b.buttonText || "Shop Offer"}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
