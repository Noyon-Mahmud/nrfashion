"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import { ArrowRight, Heart, ShoppingBag, Sparkles } from "lucide-react";
import { StoreProduct } from "@/lib/storeData";
import { HijabCollectionModal, HijabSpotlightFilter } from "@/components/storefront/HijabCollectionModal";

interface HijabAtelierSectionProps {
  hijabProducts: StoreProduct[];
  wishlistIds: string[];
  cardColors: Record<string, string>;
  collectionModalFilter: HijabSpotlightFilter | null;
  onChangeCollectionModalFilter: (filter: HijabSpotlightFilter | null) => void;
  onSelectColor: (productId: string, colorName: string) => void;
  onToggleWishlist: (id: string, name: string) => void;
  onOpenModal: (product: StoreProduct, preferredColor?: string) => void;
  onQuickAdd: (product: StoreProduct, preferredColor?: string) => void;
  onBuyNow: (product: StoreProduct, preferredColor?: string) => void;
}

const SPOTLIGHT_CARDS: {
  key: Exclude<HijabSpotlightFilter, "all">;
  title: string;
  subtitle: string;
  image: string;
  match: (p: StoreProduct) => boolean;
}[] = [
  {
    key: "readymade",
    title: "Malaysian & Readymade",
    subtitle: "Effortless Chiffon & Georgette",
    image: "/products/hijab-drape-201.jpg",
    match: (p) =>
      (p.subCategory || "").toLowerCase().includes("malaysian") ||
      (p.subCategory || "").toLowerCase() === "readymade hijab" ||
      p.name.toLowerCase().includes("readymade"),
  },
  {
    key: "instant",
    title: "Instant & Short Hijab",
    subtitle: "Ready-to-Wear Daily Drapes",
    image: "/products/short-hijab-202.jpg",
    match: (p) =>
      (p.subCategory || "").toLowerCase().includes("instant") ||
      (p.subCategory || "").toLowerCase().includes("short"),
  },
  {
    key: "salat",
    title: "Salat & Orna Scarf",
    subtitle: "Full-Coverage Modest Silk & Cotton",
    image: "/products/salat-hijab-203.jpg",
    match: (p) =>
      (p.subCategory || "").toLowerCase().includes("salat") ||
      (p.subCategory || "").toLowerCase().includes("orna"),
  },
  {
    key: "cap",
    title: "Inner Cap / Hijab Cap",
    subtitle: "Breathable Anti-Slip Undercaps",
    image: "/products/inner-cap-studio-210.jpg",
    match: (p) =>
      p.category === "Essentials" ||
      p.category === "Undercaps" ||
      (p.subCategory || "").toLowerCase().includes("inner cap"),
  },
];

export function HijabAtelierSection({
  hijabProducts,
  wishlistIds,
  cardColors,
  collectionModalFilter,
  onChangeCollectionModalFilter,
  onSelectColor,
  onToggleWishlist,
  onOpenModal,
  onQuickAdd,
  onBuyNow,
}: HijabAtelierSectionProps) {
  const [activeFilter, setActiveFilter] = useState<HijabSpotlightFilter>("all");

  const visibleHijabs = useMemo(() => {
    if (activeFilter === "all") return hijabProducts;
    const def = SPOTLIGHT_CARDS.find((c) => c.key === activeFilter);
    return def ? hijabProducts.filter(def.match) : hijabProducts;
  }, [hijabProducts, activeFilter]);

  return (
    <section
      id="hijab-atelier"
      className="bg-gradient-to-b from-[#F4EFE7] via-[#FAF8F5] to-[#FAF8F5] border-y border-[#E7E2DA] py-14 sm:py-16"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
        {/* SECTION HEADER */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E5DEC9] pb-5">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.28em] text-[#9A7B4F] font-semibold">
              <Sparkles className="w-3 h-3 text-[#C5A880]" />
              <span>Dedicated Modest Headwear ({hijabProducts.length} Styles)</span>
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl font-normal text-[#1C1917]">
              The Hijab &amp; Undercap Atelier
            </h2>
            <p className="text-xs sm:text-sm text-[#57534E] max-w-2xl">
              Curated separately from our apparel line — Malaysian georgette, instant &amp; short hijabs, namaz drapes, orna scarves, and breathable inner caps.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setActiveFilter("all")}
              className={`px-3.5 py-1.5 rounded-full text-xs transition cursor-pointer ${
                activeFilter === "all"
                  ? "bg-[#1C1917] text-[#FAF8F5] font-medium shadow-xs"
                  : "bg-white text-[#57534E] border border-[#E7E2DA] hover:border-[#1C1917] hover:text-[#1C1917]"
              }`}
            >
              All Hijabs &amp; Caps ({hijabProducts.length})
            </button>
            {SPOTLIGHT_CARDS.map((card) => (
              <button
                key={card.key}
                type="button"
                onClick={() => setActiveFilter(card.key)}
                className={`px-3 py-1.5 rounded-full text-xs transition cursor-pointer ${
                  activeFilter === card.key
                    ? "bg-[#1C1917] text-[#FAF8F5] font-medium shadow-xs"
                    : "bg-white text-[#57534E] border border-[#E7E2DA] hover:border-[#1C1917] hover:text-[#1C1917]"
                }`}
              >
                {card.title}
              </button>
            ))}
          </div>
        </div>

        {/* PART A: 4 EDITORIAL CATEGORY SPOTLIGHT CARDS */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {SPOTLIGHT_CARDS.map((card) => {
            const count = hijabProducts.filter(card.match).length;
            const isSelected = activeFilter === card.key;
            return (
              <button
                key={card.key}
                type="button"
                onClick={() => onChangeCollectionModalFilter(card.key)}
                className={`group relative aspect-[4/5] overflow-hidden text-left border transition-all duration-500 cursor-pointer ${
                  isSelected
                    ? "border-[#B59461] ring-2 ring-[#B59461]/40 shadow-lg"
                    : "border-[#E7E2DA] hover:border-[#C5A880] hover:shadow-md"
                }`}
              >
                <Image
                  src={card.image}
                  alt={card.title}
                  fill
                  sizes="(max-width: 640px) 50vw, 25vw"
                  className="object-cover group-hover:scale-105 transition duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1C1917]/90 via-[#1C1917]/30 to-transparent" />

                <div className="absolute top-3 left-3 px-2.5 py-0.5 bg-[#1C1917]/80 backdrop-blur-xs border border-[#C5A880]/40 text-[9px] uppercase tracking-[0.2em] text-[#E8DFD1] font-medium">
                  {count} {count === 1 ? "Style" : "Styles"}
                </div>

                <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 space-y-2">
                  <div className="text-[10px] uppercase tracking-[0.18em] text-[#D4AF37] font-medium">
                    {card.subtitle}
                  </div>
                  <h3 className="font-serif text-base sm:text-lg text-[#FAF8F5] leading-snug">
                    {card.title}
                  </h3>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/95 group-hover:bg-[#D4AF37] text-[#1C1917] text-[10px] uppercase tracking-[0.16em] font-semibold transition">
                    <span>{isSelected ? "Showing Collection" : "Shop Now"}</span>
                    <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* PART B: 5-COLUMN HIJAB & UNDERCAP SHOWCASE GRID */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-4">
          {visibleHijabs.map((p) => {
            const isSaved = wishlistIds.includes(p.id);
            const activeColorName = cardColors[p.id] || p.colors[0]?.name || "Noir Black";
            const isCap = p.category === "Essentials" || p.category === "Undercaps";

            return (
              <div
                key={p.id}
                className="group bg-white border border-[#E7E2DA] hover:border-[#B59461] transition flex flex-col justify-between shadow-2xs hover:shadow-md"
              >
                <div className="relative aspect-[3/4] bg-[#F3EFE8] overflow-hidden">
                  <Image
                    src={p.image}
                    alt={p.name}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                    unoptimized={p.image.startsWith("data:")}
                    onClick={() => onOpenModal(p)}
                    className="object-cover group-hover:scale-105 transition duration-700 cursor-pointer"
                  />

                  <span className="absolute top-2.5 left-2.5 px-2 py-0.5 bg-[#1C1917]/90 border border-[#C5A880]/50 text-[#D4AF37] text-[9px] uppercase tracking-[0.16em] font-semibold z-10">
                    {p.stock === 0 ? "Pre-Order" : isCap ? "Essential" : "New"}
                  </span>

                  <button
                    type="button"
                    onClick={() => onToggleWishlist(p.id, p.name)}
                    className="absolute top-2.5 right-2.5 p-1.5 rounded-full bg-white/90 hover:bg-white text-[#1C1917] shadow-xs transition cursor-pointer z-10"
                    title={isSaved ? "Remove from Wishlist" : "Save to Wishlist"}
                  >
                    <Heart
                      className={`w-3.5 h-3.5 ${
                        isSaved ? "fill-[#B59461] text-[#B59461]" : "text-[#44403C]"
                      }`}
                    />
                  </button>
                </div>

                <div className="p-3 space-y-2 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-1.5 mb-1">
                      <span className="text-[9px] uppercase tracking-wider text-[#9A7B4F] font-medium truncate">
                        {p.subCategory || p.fabric}
                      </span>
                      <div className="flex items-center gap-1 shrink-0">
                        {p.colors.slice(0, 4).map((c) => {
                          const selected = activeColorName === c.name;
                          return (
                            <button
                              key={c.name}
                              type="button"
                              title={c.name}
                              aria-label={`Select ${c.name}`}
                              onClick={() => onSelectColor(p.id, c.name)}
                              className={`w-2.5 h-2.5 rounded-full border transition cursor-pointer ${
                                selected
                                  ? "ring-1 ring-offset-1 ring-[#B59461] border-[#1C1917] scale-110"
                                  : "border-[#D6CFC5]"
                              }`}
                              style={{ backgroundColor: c.hex }}
                            />
                          );
                        })}
                      </div>
                    </div>

                    <h3
                      onClick={() => onOpenModal(p)}
                      className="font-serif text-sm font-medium text-[#1C1917] group-hover:text-[#9A7B4F] transition cursor-pointer line-clamp-2 leading-snug"
                    >
                      {p.name}
                    </h3>
                    <div className="font-serif font-semibold text-sm text-[#1C1917] mt-1">
                      ৳ {p.price.toLocaleString()}
                    </div>
                  </div>

                  {/* Quick Bag + Buy Now */}
                  <div className="pt-2 border-t border-[#F0ECE4] flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onQuickAdd(p)}
                      disabled={p.stock <= 0}
                      title="Quick Add to Bag"
                      className="p-2 border border-[#D6CFC5] hover:border-[#1C1917] hover:text-[#1C1917] hover:bg-[#FAF8F5] disabled:opacity-40 text-[#44403C] transition cursor-pointer shrink-0"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => (p.stock > 0 ? onBuyNow(p) : onOpenModal(p))}
                      className="flex-1 py-1.5 px-2.5 bg-white hover:bg-[#1C1917] text-[#1C1917] hover:text-[#FAF8F5] border border-[#1C1917]/75 text-[10px] uppercase tracking-[0.14em] font-medium transition cursor-pointer text-center"
                    >
                      Buy Now →
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <HijabCollectionModal
          isOpen={collectionModalFilter !== null}
          activeCategory={collectionModalFilter || "all"}
          onChangeCategory={(cat) => onChangeCollectionModalFilter(cat)}
          hijabProducts={hijabProducts}
          onClose={() => onChangeCollectionModalFilter(null)}
          onOpenProductModal={(p, preferredColor) => {
            onChangeCollectionModalFilter(null);
            onOpenModal(p, preferredColor);
          }}
          onQuickAddColor={(p, colorName, openCheckout) => {
            if (openCheckout) {
              onChangeCollectionModalFilter(null);
              onBuyNow(p, colorName);
            } else {
              onQuickAdd(p, colorName);
            }
          }}
        />
      </div>
    </section>
  );
}
