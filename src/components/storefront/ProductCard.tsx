"use client";

import React from "react";
import Image from "next/image";
import { Heart, ShoppingBag, Star } from "lucide-react";
import { getProductSlug, resolveProductPricing, StoreProduct } from "@/lib/storeData";

interface ProductCardProps {
  product: StoreProduct;
  isSaved: boolean;
  selectedColorName?: string;
  onSelectColor: (colorName: string) => void;
  onToggleWishlist: () => void;
  onOpenModal: () => void;
  onQuickAdd?: () => void;
  reviewCount?: number;
  averageRating?: number;
}

export function ProductCard({
  product,
  isSaved,
  selectedColorName,
  onSelectColor,
  onToggleWishlist,
  onOpenModal,
  onQuickAdd,
  reviewCount = 0,
  averageRating = 0,
}: ProductCardProps) {
  const activeColorName = selectedColorName || product.colors[0]?.name;
  const activeColorObj = product.colors.find((c) => c.name === activeColorName);
  const displayImage = activeColorObj?.image || product.image;
  const { finalPrice: displayPrice, regularPrice: compareAt, discountPercent: discountPct } =
    resolveProductPricing(product, activeColorName, product.sizes[0]);
  const productUrl = `/product/${getProductSlug(product)}`;

  return (
    <div className="group bg-white border border-[#E7E2DA] hover:border-[#B59461] transition flex flex-col justify-between">
      <div className="relative aspect-[3/4] bg-[#F3EFE8] overflow-hidden">
        <Image
          src={displayImage}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 25vw"
          unoptimized={displayImage.startsWith("data:") || displayImage.startsWith("/api/") || displayImage.startsWith("http")}
          onClick={onOpenModal}
          className="object-cover group-hover:scale-105 transition duration-700 cursor-pointer"
        />

        <button
          type="button"
          onClick={onToggleWishlist}
          className="absolute top-3 right-3 p-2 rounded-full bg-white/90 hover:bg-white text-[#1C1917] shadow-sm transition cursor-pointer z-10"
          title={isSaved ? "Remove from Wishlist" : "Save to Wishlist"}
        >
          <Heart
            className={`w-3.5 h-3.5 ${isSaved ? "fill-[#B59461] text-[#B59461]" : "text-[#44403C]"}`}
          />
        </button>

        <div className="absolute top-3 left-3 flex flex-col gap-1 z-10">
          {product.stock <= 15 && (
            <span className="px-2 py-0.5 bg-[#1C1917]/85 text-[#FAF8F5] text-[9px] uppercase tracking-wider font-medium">
              {product.stock === 0 ? "Pre-Order" : "Low Stock"}
            </span>
          )}
          {product.isHot && (
            <span className="px-2 py-0.5 bg-rose-600 text-white text-[9px] uppercase tracking-wider font-semibold">
              HOT
            </span>
          )}
          {product.isBestSeller && (
            <span className="px-2 py-0.5 bg-[#B59461] text-white text-[9px] uppercase tracking-wider font-semibold">
              Best Seller
            </span>
          )}
          {discountPct > 0 && (
            <span className="px-2 py-0.5 bg-emerald-700 text-white text-[9px] uppercase tracking-wider font-semibold">
              {discountPct}% OFF
            </span>
          )}
          {product.comboOffer?.enabled && (
            <span className="px-2 py-0.5 bg-sky-700 text-white text-[9px] uppercase tracking-wider font-semibold">
              {product.comboOffer.label || `Buy ${product.comboOffer.buyQty} Get ${product.comboOffer.freeQty} Free`}
            </span>
          )}
        </div>
      </div>

      <div className="p-3.5 sm:p-4 space-y-2.5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span
              className="text-[10px] uppercase tracking-wider text-[#9A7B4F] font-medium truncate"
              title={product.subCategory || product.fabric}
            >
              {product.subCategory || product.fabric}
            </span>
            <div className="flex items-center gap-1.5 shrink-0">
              {product.colors.map((c) => {
                const isColorSelected = activeColorName === c.name;
                return (
                  <button
                    key={c.name}
                    type="button"
                    title={c.name}
                    aria-label={`Select ${c.name}`}
                    onClick={() => onSelectColor(c.name)}
                    className={`w-3 h-3 rounded-full border transition cursor-pointer ${
                      isColorSelected
                        ? "ring-1 ring-offset-1 ring-[#B59461] border-[#1C1917] scale-110"
                        : "border-[#D6CFC5] hover:scale-110"
                    }`}
                    style={{ backgroundColor: c.hex }}
                  />
                );
              })}
            </div>
          </div>

          <a
            href={productUrl}
            onClick={(e) => {
              e.preventDefault();
              onOpenModal();
            }}
            className="block"
          >
            <h3 className="font-serif text-sm sm:text-base font-medium text-[#1C1917] group-hover:text-[#9A7B4F] transition cursor-pointer line-clamp-2">
              {product.name}
            </h3>
          </a>
          <p className="text-[11px] text-[#78716C] mt-0.5">
            Color: <span className="text-[#44403C]">{activeColorName}</span>
          </p>
          {reviewCount > 0 && (
            <div className="flex items-center gap-1 mt-1 text-[10.5px] text-[#57534E]">
              <Star className="w-3 h-3 fill-[#D4AF37] text-[#D4AF37]" />
              <span className="font-medium text-[#1C1917]">{averageRating.toFixed(1)}</span>
              <span>({reviewCount} {reviewCount === 1 ? "review" : "reviews"})</span>
            </div>
          )}
        </div>

        <div className="pt-2.5 border-t border-[#F0ECE4] flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-baseline gap-1.5">
            <span className="font-serif font-bold text-sm sm:text-base text-[#1C1917]">
              ৳ {displayPrice.toLocaleString()}
            </span>
            {compareAt && (
              <span className="text-[11px] text-[#78716C] line-through">
                ৳ {compareAt.toLocaleString()}
              </span>
            )}
            {discountPct > 0 && (
              <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                -{discountPct}%
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            {onQuickAdd && (
              <button
                type="button"
                onClick={onQuickAdd}
                disabled={product.stock <= 0}
                title="Quick Add to Bag"
                className="p-1.5 border border-[#D6CFC5] hover:border-[#1C1917] hover:bg-[#FAF8F5] disabled:opacity-40 text-[#44403C] hover:text-[#1C1917] transition cursor-pointer"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={onOpenModal}
              className="px-3 py-1.5 bg-white hover:bg-[#1C1917] hover:text-white text-[#1C1917] border border-[#1C1917]/80 text-[10px] uppercase tracking-[0.14em] font-medium transition cursor-pointer"
            >
              Shop Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
