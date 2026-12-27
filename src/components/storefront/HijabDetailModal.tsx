"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Heart,
  Layers,
  Link2,
  MessageCircle,
  Minus,
  Phone,
  Plus,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
  Wind,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { formatBdWhatsAppUrl, getProductSlug, ProductReview, resolveProductPricing, StoreProduct } from "@/lib/storeData";
import { ProductReviewsSection } from "@/components/storefront/ProductReviewsSection";

interface HijabDetailModalProps {
  product: StoreProduct;
  supportPhone: string;
  deliveryInside: number;
  deliveryOutside: number;
  freeDeliveryThreshold: number;
  isSaved: boolean;
  wearWithProducts: StoreProduct[];
  selColor: string;
  setSelColor: (c: string) => void;
  selSize: string;
  setSelSize: (s: string) => void;
  selQty: number;
  setSelQty: React.Dispatch<React.SetStateAction<number>>;
  onClose: () => void;
  onAddToBag: () => void;
  onBuyNow: () => void;
  onToggleWishlist: () => void;
  onSelectProduct: (p: StoreProduct) => void;
  reviews?: ProductReview[];
  showReviews?: boolean;
  defaultReviewerName?: string;
  onReviewAdded?: (r: ProductReview) => void;
}

export function getHijabShadeImage(product: StoreProduct, _colorName: string): string {
  return product.image;
}

export function HijabDetailModal({
  product,
  supportPhone,
  deliveryInside,
  deliveryOutside,
  freeDeliveryThreshold,
  isSaved,
  wearWithProducts,
  selColor,
  setSelColor,
  selSize,
  setSelSize,
  selQty,
  setSelQty,
  onClose,
  onAddToBag,
  onBuyNow,
  onToggleWishlist,
  onSelectProduct,
  reviews = [],
  showReviews = true,
  defaultReviewerName = "",
  onReviewAdded,
}: HijabDetailModalProps) {
  const galleryImages: string[] = [];
  if (product.image && !galleryImages.includes(product.image)) {
    galleryImages.push(product.image);
  }
  if (Array.isArray(product.images)) {
    for (const img of product.images) {
      if (img && !galleryImages.includes(img)) {
        galleryImages.push(img);
      }
    }
  }
  for (const c of product.colors || []) {
    if (c.image && !galleryImages.includes(c.image)) {
      galleryImages.push(c.image);
    }
  }

  const [activeIdx, setActiveIdx] = useState<number>(0);
  const [copiedLink, setCopiedLink] = useState(false);
  const [openAccordion, setOpenAccordion] = useState<"care" | "delivery" | null>("delivery");
  const [isZoomed, setIsZoomed] = useState<boolean>(false);
  const [zoomOrigin, setZoomOrigin] = useState<{ x: number; y: number }>({ x: 50, y: 50 });

  useEffect(() => {
    const matchedColorImg = product.colors.find((c) => c.name === selColor)?.image;
    if (matchedColorImg) {
      const idx = galleryImages.indexOf(matchedColorImg);
      setActiveIdx(idx >= 0 ? idx : 0);
    } else {
      setActiveIdx(0);
    }
    setIsZoomed(false);
    setCopiedLink(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product.id, product.image, selColor]);

  const handleImageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setZoomOrigin({ x, y });
    if (!isZoomed) setIsZoomed(true);
  };

  const safeIdx = activeIdx < galleryImages.length ? activeIdx : 0;
  const mainImage = galleryImages[safeIdx] || product.image;

  const { finalPrice: activeUnitPrice, regularPrice: compareAt, discountPercent, savings } =
    resolveProductPricing(product, selColor, selSize);
  const productSlugUrl = `/product/${getProductSlug(product)}`;

  const handleCopyProductLink = () => {
    const fullUrl =
      typeof window !== "undefined" ? `${window.location.origin}${productSlugUrl}` : productSlugUrl;
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(fullUrl).catch(() => {});
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 1800);
    }
  };

  const handlePrevImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (galleryImages.length <= 1) return;
    setActiveIdx((prev) => (prev - 1 + galleryImages.length) % galleryImages.length);
    setIsZoomed(false);
  };

  const handleNextImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (galleryImages.length <= 1) return;
    setActiveIdx((prev) => (prev + 1) % galleryImages.length);
    setIsZoomed(false);
  };

  const whatsappMessage = `Assalamu Alaikum! I want to order "${product.name}" (Shade: ${selColor}, Size: ${selSize}, Qty: ${selQty}) — Total ৳${(activeUnitPrice * selQty).toLocaleString()}.`;

  return (
    <div className="bg-white min-h-[70vh]">
      {/* BREADCRUMB / BACK BAR BELOW MAIN HEADER */}
      <div className="bg-[#FAF8F5] border-b border-[#E7E2DA] px-4 sm:px-8 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] font-medium text-[#57534E] hover:text-[#1C1917] transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Collection</span>
          </button>
          <div className="hidden sm:block text-[10px] uppercase tracking-[0.24em] text-[#9A7B4F] font-semibold">
            {product.category} {product.subCategory ? `• ${product.subCategory}` : ""}
          </div>
        </div>
      </div>

      <div className="w-full max-w-7xl mx-auto">
        {/* MAIN 2-COLUMN FULL-PAGE LAYOUT */}
        <div className="p-4 sm:p-6 lg:p-8 grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-10 items-start">
          {/* LEFT: CLEAN PRODUCT IMAGE GALLERY */}
          <div className="md:col-span-5 space-y-3">
            <div
              onClick={() => setIsZoomed((z) => !z)}
              onMouseEnter={() => setIsZoomed(true)}
              onMouseMove={handleImageMouseMove}
              onMouseLeave={() => setIsZoomed(false)}
              className={`relative aspect-[4/5] bg-[#F0ECE4] border border-[#E7E2DA] rounded-xl overflow-hidden shadow-xs select-none ${
                isZoomed ? "cursor-zoom-out" : "cursor-zoom-in"
              }`}
            >
              <Image
                src={mainImage}
                alt={`${product.name} - View ${safeIdx + 1}`}
                fill
                sizes="(max-width: 768px) 100vw, 480px"
                unoptimized={mainImage.startsWith("data:") || mainImage.startsWith("/api/")}
                style={{
                  transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                  transform: isZoomed ? "scale(2.1)" : "scale(1)",
                }}
                className="object-cover transition-transform duration-200 ease-out"
              />

              {/* Top Left Badge: Color or Image Counter */}
              <div className="absolute top-3 left-3 flex items-center gap-1.5 pointer-events-none z-10">
                <span className="px-2.5 py-1 bg-[#1C1917]/85 text-[#FAF8F5] rounded text-[10px] uppercase tracking-[0.16em] font-medium">
                  {selColor}
                </span>
                {galleryImages.length > 1 && (
                  <span className="px-2 py-1 bg-white/90 text-[#1C1917] rounded text-[10px] font-mono font-semibold border border-[#E7E2DA]">
                    {safeIdx + 1} / {galleryImages.length}
                  </span>
                )}
              </div>

              {/* Top Right Zoom Toggle */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsZoomed((z) => !z);
                }}
                className="absolute top-3 right-3 px-2.5 py-1.5 bg-white/95 hover:bg-white text-[#1C1917] border border-[#E7E2DA] rounded shadow-sm text-[10px] uppercase tracking-wider font-semibold flex items-center gap-1.5 transition cursor-pointer z-10"
                title={isZoomed ? "Reset Zoom" : "Zoom In Fabric"}
              >
                {isZoomed ? (
                  <>
                    <ZoomOut className="w-3.5 h-3.5 text-[#9A7B4F]" />
                    <span>Reset</span>
                  </>
                ) : (
                  <>
                    <ZoomIn className="w-3.5 h-3.5 text-[#9A7B4F]" />
                    <span>Zoom</span>
                  </>
                )}
              </button>

              {/* Prev / Next Gallery Arrows */}
              {galleryImages.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrevImage}
                    aria-label="Previous image"
                    className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-[#1C1917] shadow-md border border-[#E7E2DA] flex items-center justify-center transition cursor-pointer z-10"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNextImage}
                    aria-label="Next image"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-[#1C1917] shadow-md border border-[#E7E2DA] flex items-center justify-center transition cursor-pointer z-10"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>

            {/* CLEAN MULTI-IMAGE THUMBNAIL GRID */}
            {galleryImages.length > 1 && (
              <div className="grid grid-cols-5 sm:grid-cols-6 gap-2 pt-0.5">
                {galleryImages.map((imgUrl, idx) => {
                  const isActive = idx === safeIdx;
                  return (
                    <button
                      key={`${imgUrl}-${idx}`}
                      type="button"
                      onClick={() => {
                        setActiveIdx(idx);
                        setIsZoomed(false);
                      }}
                      className={`relative aspect-[4/5] rounded-lg bg-[#F0ECE4] overflow-hidden cursor-pointer transition ${
                        isActive
                          ? "ring-2 ring-[#1C1917] ring-offset-1 border border-[#1C1917]"
                          : "border border-[#E7E2DA] opacity-80 hover:opacity-100 hover:border-[#B59461]"
                      }`}
                    >
                      <Image
                        src={imgUrl}
                        alt={`${product.name} photo ${idx + 1}`}
                        fill
                        sizes="88px"
                        unoptimized={imgUrl.startsWith("data:") || imgUrl.startsWith("/api/")}
                        className="object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* RIGHT: LUXURY HIJAB SPECIFICATION & COLOR PANEL */}
          <div className="md:col-span-7 space-y-5 text-xs">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] uppercase tracking-[0.22em] text-[#9A7B4F] font-semibold">
                  {product.fabric}
                </span>
                <span className="px-2 py-0.5 rounded bg-white border border-[#E7E2DA] font-mono text-[10px] text-[#57534E]">
                  SKU: {product.id}
                </span>
                <button
                  type="button"
                  onClick={handleCopyProductLink}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white hover:bg-[#F0ECE4] border border-[#E7E2DA] text-[10px] text-[#57534E] hover:text-[#1C1917] transition cursor-pointer"
                  title="Copy SEO Product URL"
                >
                  {copiedLink ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-600" />
                      <span className="text-emerald-700 font-medium">Copied</span>
                    </>
                  ) : (
                    <>
                      <Link2 className="w-3 h-3 text-[#9A7B4F]" />
                      <span>Copy Link</span>
                    </>
                  )}
                </button>
                {product.isHot && (
                  <span className="px-2 py-0.5 rounded bg-rose-600 text-white text-[9px] uppercase tracking-wider font-semibold">
                    HOT
                  </span>
                )}
                {product.isBestSeller && (
                  <span className="px-2 py-0.5 rounded bg-[#B59461] text-white text-[9px] uppercase tracking-wider font-semibold">
                    Best Seller
                  </span>
                )}
              </div>
              <h2 className="font-serif text-2xl sm:text-[26px] font-normal text-[#1C1917] leading-tight">
                {product.name}
              </h2>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-serif text-2xl font-bold text-[#1C1917]">
                    ৳ {activeUnitPrice.toLocaleString()}
                  </span>
                  {compareAt && (
                    <span className="text-sm text-[#78716C] line-through">
                      ৳ {compareAt.toLocaleString()}
                    </span>
                  )}
                  {discountPercent > 0 && (
                    <span className="px-2 py-0.5 rounded bg-emerald-700 text-white text-[10px] uppercase tracking-wider font-semibold">
                      {discountPercent}% OFF {savings > 0 ? `• Save ৳${savings.toLocaleString()}` : ""}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1 text-[#B59461]">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star key={n} className="w-3.5 h-3.5 fill-[#B59461]" />
                  ))}
                  <span className="text-[11px] text-[#57534E] ml-1 font-medium">4.9</span>
                </div>
              </div>
              {product.comboOffer?.enabled && (
                <div className="mt-2 px-3 py-2 rounded-lg bg-sky-50 border border-sky-200 text-sky-900 text-[11px] font-medium">
                  Combo Offer: <strong>{product.comboOffer.label || `Buy ${product.comboOffer.buyQty} Get ${product.comboOffer.freeQty} Free`}</strong>
                </div>
              )}
              <p className="text-xs text-[#57534E] leading-relaxed pt-1">
                Engineered for effortless, bulk-free draping in Bangladesh&apos;s climate — lightweight, non-slip, and breathable from morning to evening.
              </p>
            </div>

            {/* 4 FEATURE ICONS STRIP */}
            <div className="grid grid-cols-4 gap-2 py-3.5 border-y border-[#E7E2DA] text-center">
              <div className="space-y-1 flex flex-col items-center">
                <ShieldCheck className="w-4 h-4 text-[#9A7B4F]" />
                <span className="text-[10px] text-[#44403C] font-medium">Non-Slip</span>
              </div>
              <div className="space-y-1 flex flex-col items-center">
                <Sparkles className="w-4 h-4 text-[#9A7B4F]" />
                <span className="text-[10px] text-[#44403C] font-medium">Easy Drape</span>
              </div>
              <div className="space-y-1 flex flex-col items-center">
                <Wind className="w-4 h-4 text-[#9A7B4F]" />
                <span className="text-[10px] text-[#44403C] font-medium">Breathable</span>
              </div>
              <div className="space-y-1 flex flex-col items-center">
                <Layers className="w-4 h-4 text-[#9A7B4F]" />
                <span className="text-[10px] text-[#44403C] font-medium">Full Coverage</span>
              </div>
            </div>

            {/* COLOUR SWATCHES */}
            <div className="space-y-2">
              <div className="text-[11px] uppercase tracking-[0.14em] text-[#57534E]">
                Colour: <strong className="text-[#1C1917]">{selColor}</strong>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {product.colors.map((c) => {
                  const active = selColor === c.name;
                  return (
                    <button
                      key={c.name}
                      type="button"
                      title={c.name}
                      aria-label={`Select ${c.name}`}
                      onClick={() => {
                        setSelColor(c.name);
                      }}
                      className={`w-7 h-7 rounded-full border transition cursor-pointer ${
                        active
                          ? "ring-2 ring-offset-2 ring-[#1C1917] border-[#1C1917] scale-105"
                          : "border-[#D6CFC5] hover:scale-105"
                      }`}
                      style={{ backgroundColor: c.hex }}
                    />
                  );
                })}
              </div>
            </div>

            {/* SIZE / FIT */}
            {product.sizes.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-[11px] uppercase tracking-[0.14em] text-[#57534E]">
                  Dimension / Fit
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {product.sizes.map((sz) => {
                    const szPrice = product.sizePrices?.[sz];
                    return (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setSelSize(sz)}
                        className={`px-3 py-1.5 border text-[11px] transition cursor-pointer flex items-center gap-1.5 ${
                          selSize === sz
                            ? "border-[#1C1917] bg-[#1C1917] text-white font-semibold"
                            : "border-[#E7E2DA] bg-white text-[#44403C] hover:border-[#B59461]"
                        }`}
                      >
                        <span>{sz}</span>
                        {szPrice && szPrice > 0 && (
                          <span
                            className={`text-[10px] font-mono ${
                              selSize === sz ? "text-[#e2c9a2]" : "text-[#9A7B4F]"
                            }`}
                          >
                            ৳{szPrice.toLocaleString()}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* QTY + CTA STACK */}
            <div className="space-y-2.5 pt-1">
              <div className="flex items-center gap-2.5">
                <div className="flex items-center border border-[#D6CFC5] bg-white">
                  <button
                    type="button"
                    onClick={() => setSelQty((q) => Math.max(1, q - 1))}
                    className="px-2.5 py-2.5 text-[#44403C] hover:text-[#1C1917] cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-3 font-mono font-semibold text-[#1C1917]">{selQty}</span>
                  <button
                    type="button"
                    onClick={() => setSelQty((q) => Math.min(Math.max(1, product.stock), q + 1))}
                    className="px-2.5 py-2.5 text-[#44403C] hover:text-[#1C1917] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={onAddToBag}
                  disabled={product.stock <= 0}
                  className="flex-1 py-2.5 px-4 bg-[#1C1917] hover:bg-[#292524] disabled:bg-[#A8A29E] text-white font-semibold text-xs uppercase tracking-[0.16em] transition cursor-pointer"
                >
                  {product.stock <= 0
                    ? "Out of Stock"
                    : `Add to Bag • ৳ ${(activeUnitPrice * selQty).toLocaleString()}`}
                </button>
              </div>

              {product.stock > 0 && (
                <button
                  type="button"
                  onClick={onBuyNow}
                  className="w-full py-2.5 px-4 bg-white hover:bg-[#1C1917] text-[#1C1917] hover:text-white border border-[#1C1917] font-semibold text-xs uppercase tracking-[0.16em] transition cursor-pointer"
                >
                  Buy Now (Instant Checkout) →
                </button>
              )}

              <button
                type="button"
                onClick={onToggleWishlist}
                className="w-full py-2 px-4 bg-white hover:bg-[#F3EFE9] border border-[#1C1917] text-[#1C1917] font-medium text-[11px] uppercase tracking-[0.16em] flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <Heart className={`w-3.5 h-3.5 ${isSaved ? "fill-[#B59461] text-[#B59461]" : ""}`} />
                <span>{isSaved ? "Saved in Wishlist" : "Add to Wishlist"}</span>
              </button>

              <div className="grid grid-cols-2 gap-2">
                <a
                  href={formatBdWhatsAppUrl(supportPhone, whatsappMessage)}
                  target="_blank"
                  rel="noreferrer"
                  className="py-2 px-3 bg-[#15803D] hover:bg-[#166534] text-white text-[11px] font-medium flex items-center justify-center gap-1.5 transition"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Order on WhatsApp</span>
                </a>
                <a
                  href={`tel:${supportPhone.replace(/[^+\d]/g, "")}`}
                  className="py-2 px-3 bg-white hover:bg-[#F0ECE4] border border-[#D6CFC5] text-[#1C1917] text-[11px] font-medium flex items-center justify-center gap-1.5 transition"
                >
                  <Phone className="w-3.5 h-3.5 text-[#9A7B4F]" />
                  <span>Call for Order</span>
                </a>
              </div>
            </div>

            {/* COLLAPSIBLE CARE & DELIVERY ACCORDIONS */}
            <div className="border-t border-[#E7E2DA] divide-y divide-[#E7E2DA]">
              <div>
                <button
                  type="button"
                  onClick={() => setOpenAccordion(openAccordion === "care" ? null : "care")}
                  className="w-full py-3 flex items-center justify-between text-[11px] uppercase tracking-[0.16em] font-semibold text-[#1C1917] cursor-pointer"
                >
                  <span>Materials &amp; Care Advice</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${
                      openAccordion === "care" ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {openAccordion === "care" && (
                  <p className="pb-3 text-xs text-[#57534E] leading-relaxed">
                    Crafted from {product.fabric}. Gentle cold hand wash or delicate cycle recommended; steam lightly on low heat.
                  </p>
                )}
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => setOpenAccordion(openAccordion === "delivery" ? null : "delivery")}
                  className="w-full py-3 flex items-center justify-between text-[11px] uppercase tracking-[0.16em] font-semibold text-[#1C1917] cursor-pointer"
                >
                  <span>Delivery &amp; Returns</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${
                      openAccordion === "delivery" ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {openAccordion === "delivery" && (
                  <div className="pb-3 text-xs text-[#57534E] space-y-1">
                    <div className="flex items-center gap-1.5">
                      <Truck className="w-3.5 h-3.5 text-[#9A7B4F]" />
                      <span>
                        Inside Dhaka: ৳{deliveryInside} • Outside Dhaka: ৳{deliveryOutside} (Free over ৳
                        {freeDeliveryThreshold.toLocaleString()})
                      </span>
                    </div>
                    <p>Easy size or defect exchange within 3 days of delivery.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* FULL-WIDTH RICH PRODUCT DESCRIPTION SECTION */}
        {product.description && (
          <div className="border-t border-[#E7E2DA] bg-white px-5 sm:px-8 py-6 sm:py-8">
            <div className="max-w-4xl mx-auto space-y-4">
              <div className="border-b border-[#E7E2DA] pb-3">
                <span className="text-[11px] uppercase tracking-[0.22em] text-[#9A7B4F] font-semibold">
                  Product Description &amp; Details
                </span>
              </div>
              <div
                className="text-sm text-[#44403C] leading-relaxed overflow-x-auto break-words [&_p]:mb-3 [&_div]:mb-2 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:mb-3 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:mb-3 [&_li]:mb-1 [&_h1]:font-serif [&_h1]:text-xl [&_h1]:font-semibold [&_h1]:text-[#1C1917] [&_h1]:mb-2 [&_h2]:font-serif [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-[#1C1917] [&_h2]:mb-2 [&_h3]:font-serif [&_h3]:text-base [&_h3]:font-semibold [&_h3]:text-[#1C1917] [&_h3]:mb-2 [&_a]:underline [&_a]:text-[#9A7B4F] [&_img]:max-w-full [&_img]:h-auto [&_img]:rounded-md [&_img]:my-4 [&_img]:mx-auto [&_img]:block [&_img]:border [&_img]:border-[#E7E2DA] [&_table]:w-full [&_table]:border-collapse [&_table]:my-3 [&_td]:border [&_td]:border-[#E7E2DA] [&_td]:p-2 [&_th]:border [&_th]:border-[#E7E2DA] [&_th]:p-2 [&_th]:bg-[#FAF8F5]"
                dangerouslySetInnerHTML={{ __html: product.description }}
              />
            </div>
          </div>
        )}

        {/* PRODUCT REVIEWS */}
        {onReviewAdded && (
          <ProductReviewsSection
            productId={product.id}
            productName={product.name}
            reviews={reviews}
            showReviews={showReviews}
            defaultReviewerName={defaultReviewerName}
            onReviewAdded={onReviewAdded}
          />
        )}

        {/* WEAR WITH / SIMILAR HIJABS */}
        {wearWithProducts.length > 0 && (
          <div className="p-4 sm:p-6 bg-white border-t border-[#E7E2DA] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase tracking-[0.22em] text-[#9A7B4F] font-semibold">
                Wear With &amp; Similar Hijabs
              </span>
              <span className="text-[10px] text-[#78716C]">Complete Your Modest Look</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {wearWithProducts.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectProduct(item)}
                  className="group bg-[#FAF8F5] border border-[#E7E2DA] hover:border-[#B59461] text-left transition cursor-pointer overflow-hidden"
                >
                  <div className="relative aspect-[3/4] bg-[#F0ECE4] overflow-hidden">
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="160px"
                      unoptimized={item.image.startsWith("data:")}
                      className="object-cover group-hover:scale-105 transition duration-500"
                    />
                  </div>
                  <div className="p-2.5 space-y-0.5">
                    <div className="font-serif text-xs font-medium text-[#1C1917] group-hover:text-[#9A7B4F] truncate">
                      {item.name}
                    </div>
                    <div className="font-mono text-[11px] font-semibold text-[#57534E]">
                      ৳ {item.price.toLocaleString()}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
