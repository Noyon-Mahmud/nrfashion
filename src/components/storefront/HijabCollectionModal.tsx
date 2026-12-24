"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import { ChevronRight, ShoppingBag, Sparkles, X } from "lucide-react";
import { StoreProduct } from "@/lib/storeData";

export type HijabSpotlightFilter = "all" | "readymade" | "instant" | "salat" | "cap";

interface HijabCollectionModalProps {
  isOpen: boolean;
  activeCategory: HijabSpotlightFilter;
  onChangeCategory: (cat: HijabSpotlightFilter) => void;
  hijabProducts: StoreProduct[];
  onClose: () => void;
  onOpenProductModal: (product: StoreProduct, preferredColor?: string) => void;
  onQuickAddColor: (product: StoreProduct, colorName: string, openCheckoutDirectly: boolean) => void;
}

const SIDEBAR_CATEGORIES: {
  key: HijabSpotlightFilter;
  label: string;
  match: (p: StoreProduct) => boolean;
}[] = [
  {
    key: "all",
    label: "All Hijabs & Caps",
    match: () => true,
  },
  {
    key: "readymade",
    label: "Malaysian & Readymade",
    match: (p) =>
      (p.subCategory || "").toLowerCase().includes("malaysian") ||
      (p.subCategory || "").toLowerCase() === "readymade hijab" ||
      p.name.toLowerCase().includes("readymade"),
  },
  {
    key: "instant",
    label: "Instant & Short Hijab",
    match: (p) =>
      (p.subCategory || "").toLowerCase().includes("instant") ||
      (p.subCategory || "").toLowerCase().includes("short"),
  },
  {
    key: "salat",
    label: "Salat & Orna Scarf",
    match: (p) =>
      (p.subCategory || "").toLowerCase().includes("salat") ||
      (p.subCategory || "").toLowerCase().includes("orna"),
  },
  {
    key: "cap",
    label: "Inner Cap / Hijab Cap",
    match: (p) =>
      p.category === "Essentials" ||
      p.category === "Undercaps" ||
      (p.subCategory || "").toLowerCase().includes("inner cap"),
  },
];

function getShadeImage(product: StoreProduct, colorName: string): string {
  const c = colorName.toLowerCase();
  const isCap =
    product.category === "Essentials" ||
    product.category === "Undercaps" ||
    (product.subCategory || "").toLowerCase().includes("inner cap");

  if (isCap) {
    if (c.includes("black") || c.includes("noir")) return "/products/shades/cap-black.jpg";
    if (c.includes("rose") || c.includes("pink") || c.includes("blush"))
      return "/products/shades/cap-rose.jpg";
    if (c.includes("sand") || c.includes("nude") || c.includes("beige"))
      return "/products/inner-cap-studio-210.jpg";
    return "/products/inner-cap-210.jpg";
  }

  if (c.includes("emerald") || c.includes("green") || c.includes("olive") || c.includes("sage")) {
    return "/products/shades/hijab-emerald.jpg";
  }
  if (c.includes("pearl") || c.includes("white") || c.includes("cream") || c.includes("ivory")) {
    return "/products/shades/hijab-pearl.jpg";
  }
  if (c.includes("maroon") || c.includes("burgundy") || c.includes("wine") || c.includes("mauve")) {
    return "/products/shades/hijab-maroon.jpg";
  }
  if (c.includes("black") || c.includes("noir")) {
    return "/products/shades/hijab-black.jpg";
  }
  if (c.includes("rose") || c.includes("champagne") || c.includes("blush")) {
    return "/products/hijab-drape-201.jpg";
  }
  return product.image;
}

export function HijabCollectionModal({
  isOpen,
  activeCategory,
  onChangeCategory,
  hijabProducts,
  onClose,
  onOpenProductModal,
  onQuickAddColor,
}: HijabCollectionModalProps) {
  const [sortBy, setSortBy] = useState<"featured" | "low-high" | "high-low">("featured");

  const variantCards = useMemo(() => {
    const catDef = SIDEBAR_CATEGORIES.find((c) => c.key === activeCategory) || SIDEBAR_CATEGORIES[0];
    const matchingProducts = hijabProducts.filter(catDef.match);

    const expanded = matchingProducts.flatMap((product) =>
      product.colors.map((color) => ({
        key: `${product.id}-${color.name}`,
        product,
        colorName: color.name,
        colorHex: color.hex,
        variantImage: getShadeImage(product, color.name),
      }))
    );

    if (sortBy === "low-high") {
      return [...expanded].sort((a, b) => a.product.price - b.product.price);
    }
    if (sortBy === "high-low") {
      return [...expanded].sort((a, b) => b.product.price - a.product.price);
    }
    return expanded;
  }, [hijabProducts, activeCategory, sortBy]);

  if (!isOpen) return null;

  const activeLabel =
    SIDEBAR_CATEGORIES.find((c) => c.key === activeCategory)?.label || "All Hijabs & Caps";

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-2 sm:p-5 overflow-y-auto">
      <div className="bg-[#FAF8F5] border border-[#C5A880]/50 w-full max-w-7xl max-h-[94vh] flex flex-col shadow-2xl overflow-hidden">
        {/* TOP HEADER BAR */}
        <div className="bg-[#1C1917] text-[#FAF8F5] px-4 sm:px-6 py-4 flex items-center justify-between gap-4 border-b border-[#C5A880]/40 shrink-0">
          <div className="space-y-0.5 min-w-0">
            <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.22em] text-[#C5A880]">
              <Sparkles className="w-3 h-3 text-[#D4AF37]" />
              <span>NR Fashion</span>
              <ChevronRight className="w-3 h-3" />
              <span className="truncate">{activeLabel}</span>
            </div>
            <h3 className="font-serif text-lg sm:text-2xl text-[#FAF8F5] font-normal">
              {activeLabel}{" "}
              <span className="text-xs sm:text-sm font-sans text-[#C5A880] font-normal">
                ({variantCards.length} Shades Available)
              </span>
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-[#FAF8F5] transition cursor-pointer shrink-0"
            aria-label="Close Collection Window"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* BODY: LEFT SIDEBAR + RIGHT 5-COLUMN GRID */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="flex flex-col lg:flex-row gap-6">
            {/* LEFT CATEGORY SIDEBAR */}
            <aside className="w-full lg:w-56 shrink-0 space-y-5">
              <div className="bg-white border border-[#E7E2DA] p-4 space-y-3">
                <div className="text-[10px] uppercase tracking-[0.22em] text-[#9A7B4F] font-semibold border-b border-[#F0ECE4] pb-2">
                  By Category
                </div>
                <ul className="space-y-1.5 text-xs">
                  {SIDEBAR_CATEGORIES.map((cat) => {
                    const count = hijabProducts.filter(cat.match).reduce(
                      (sum, p) => sum + p.colors.length,
                      0
                    );
                    const isSelected = activeCategory === cat.key;
                    return (
                      <li key={cat.key}>
                        <button
                          type="button"
                          onClick={() => onChangeCategory(cat.key)}
                          className={`w-full flex items-center justify-between px-2.5 py-2 text-left transition cursor-pointer ${
                            isSelected
                              ? "bg-[#1C1917] text-[#FAF8F5] font-medium"
                              : "text-[#44403C] hover:bg-[#FAF8F5] hover:text-[#1C1917]"
                          }`}
                        >
                          <span className="truncate">{cat.label}</span>
                          <span
                            className={`text-[10px] font-mono ${
                              isSelected ? "text-[#D4AF37]" : "text-[#78716C]"
                            }`}
                          >
                            {count}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="bg-white border border-[#E7E2DA] p-4 space-y-2">
                <label className="block text-[10px] uppercase tracking-[0.22em] text-[#9A7B4F] font-semibold">
                  Sort Collection
                </label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                  className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#E7E2DA] text-xs text-[#1C1917] focus:outline-none focus:border-[#B59461] cursor-pointer"
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="low-high">Price: Low to High</option>
                  <option value="high-low">Price: High to Low</option>
                </select>
              </div>
            </aside>

            {/* RIGHT 5-COLUMN SHADE GRID */}
            <div className="flex-1">
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
                {variantCards.map(({ key, product, colorName, colorHex, variantImage }) => (
                  <div
                    key={key}
                    className="group bg-white border border-[#E7E2DA] hover:border-[#B59461] transition flex flex-col justify-between shadow-2xs hover:shadow-md"
                  >
                    <div className="relative aspect-[3/4] bg-[#F3EFE8] overflow-hidden">
                      <Image
                        src={variantImage}
                        alt={`${product.name} - ${colorName}`}
                        fill
                        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 18vw"
                        unoptimized={variantImage.startsWith("data:")}
                        onClick={() => onOpenProductModal(product, colorName)}
                        className="object-cover group-hover:scale-105 transition duration-500 cursor-pointer"
                      />
                      <span className="absolute top-2 left-2 inline-flex items-center gap-1.5 px-2 py-0.5 bg-white/95 border border-[#E7E2DA] text-[9px] font-medium text-[#1C1917] shadow-2xs">
                        <span
                          className="w-2.5 h-2.5 rounded-full border border-stone-300"
                          style={{ backgroundColor: colorHex }}
                        />
                        <span>{colorName}</span>
                      </span>
                    </div>

                    <div className="p-2.5 space-y-2 flex-1 flex flex-col justify-between">
                      <div>
                        <h4
                          onClick={() => onOpenProductModal(product, colorName)}
                          className="font-serif text-xs sm:text-[13px] font-medium text-[#1C1917] group-hover:text-[#9A7B4F] transition cursor-pointer line-clamp-2 leading-snug"
                        >
                          {product.name} — {colorName}
                        </h4>
                        <div className="font-serif font-semibold text-xs sm:text-sm text-[#1C1917] mt-1">
                          ৳ {product.price.toLocaleString()}
                        </div>
                      </div>

                      <div className="pt-2 border-t border-[#F0ECE4] flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onQuickAddColor(product, colorName, false)}
                          disabled={product.stock <= 0}
                          title={`Add ${colorName} to Bag`}
                          className="p-1.5 border border-[#D6CFC5] hover:border-[#1C1917] hover:bg-[#FAF8F5] disabled:opacity-40 text-[#1C1917] transition cursor-pointer shrink-0"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            product.stock > 0
                              ? onQuickAddColor(product, colorName, true)
                              : onOpenProductModal(product, colorName)
                          }
                          className="flex-1 py-1.5 px-2 bg-white hover:bg-[#1C1917] text-[#1C1917] hover:text-[#FAF8F5] border border-[#1C1917]/75 text-[10px] uppercase tracking-[0.12em] font-medium transition cursor-pointer text-center"
                        >
                          Buy Now →
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
