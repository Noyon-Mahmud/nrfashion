"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { ArrowLeft, Check, ChevronLeft, ChevronRight, Link2, MessageCircle, Minus, Phone, Plus, Ruler, Scissors, X } from "lucide-react";
import { formatBdWhatsAppUrl, getProductSlug, LENGTH_FIT_GUIDE, ProductReview, resolveProductPricing, StoreProduct } from "@/lib/storeData";
import { ProductReviewsSection } from "@/components/storefront/ProductReviewsSection";

interface ProductModalProps {
  product: StoreProduct;
  supportPhone: string;
  similarProducts: StoreProduct[];
  selColor: string;
  setSelColor: (c: string) => void;
  selSize: string;
  setSelSize: (s: string) => void;
  selLength: string;
  setSelLength: (l: string) => void;
  selQty: number;
  setSelQty: React.Dispatch<React.SetStateAction<number>>;
  selTailoring: string;
  setSelTailoring: (t: string) => void;
  showFitGuide: boolean;
  setShowFitGuide: (v: boolean) => void;
  onClose: () => void;
  onAddToBag: () => void;
  onBuyNow: () => void;
  onSelectProduct: (p: StoreProduct) => void;
  reviews?: ProductReview[];
  showReviews?: boolean;
  defaultReviewerName?: string;
  onReviewAdded?: (r: ProductReview) => void;
}

export function ProductModal({
  product,
  supportPhone,
  similarProducts,
  selColor,
  setSelColor,
  selSize,
  setSelSize,
  selLength,
  setSelLength,
  selQty,
  setSelQty,
  selTailoring,
  setSelTailoring,
  showFitGuide,
  setShowFitGuide,
  onClose,
  onAddToBag,
  onBuyNow,
  onSelectProduct,
  reviews = [],
  showReviews = true,
  defaultReviewerName = "",
  onReviewAdded,
}: ProductModalProps) {
  const galleryImages: string[] = [];
  if (product.image && !galleryImages.includes(product.image)) galleryImages.push(product.image);
  for (const img of product.images || []) {
    if (img && !galleryImages.includes(img)) galleryImages.push(img);
  }
  for (const c of product.colors || []) {
    if (c.image && !galleryImages.includes(c.image)) galleryImages.push(c.image);
  }

  const [activeIdx, setActiveIdx] = useState<number>(0);
  const [copiedLink, setCopiedLink] = useState(false);
  useEffect(() => {
    const matchedColorImg = product.colors.find((c) => c.name === selColor)?.image;
    if (matchedColorImg) {
      const idx = galleryImages.indexOf(matchedColorImg);
      setActiveIdx(idx >= 0 ? idx : 0);
    } else {
      setActiveIdx(0);
    }
    setCopiedLink(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product.id, product.image, selColor]);

  const safeIdx = activeIdx < galleryImages.length ? activeIdx : 0;
  const activeImage = galleryImages[safeIdx] || product.image;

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

  const whatsappMessage = `Assalamu Alaikum! I want to order "${product.name}" (SKU: ${product.id}, Shade: ${selColor}, Size: ${selSize}${selLength ? `, Length: ${selLength}` : ""}, Qty: ${selQty}) — Total ৳${(activeUnitPrice * selQty).toLocaleString()}.`;
  return (
    <div className="bg-white min-h-[70vh]">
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
          <div className="hidden sm:flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-[#9A7B4F] font-semibold truncate">
            <span>{product.category}</span>
            {product.subCategory && (
              <>
                <span className="text-[#D6CFC5]">/</span>
                <span>{product.subCategory}</span>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="w-full max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-12 md:items-start gap-2 md:gap-6 md:p-6">
          <div className="md:col-span-5 bg-[#FAF8F5] md:bg-transparent flex flex-col gap-3">
            <div className="aspect-[3/4] bg-[#F3EFE8] relative w-full max-h-[580px] overflow-hidden md:rounded-xl md:border md:border-[#E7E2DA] shadow-xs">
              <Image
                src={activeImage || product.image}
                alt={`${product.name} - View ${safeIdx + 1}`}
                fill
                sizes="(max-width: 768px) 100vw, 480px"
                unoptimized={(activeImage || product.image).startsWith("data:") || (activeImage || product.image).startsWith("/api/")}
                className="object-cover"
              />
              {galleryImages.length > 1 && (
                <>
                  <span className="absolute top-3 left-3 px-2.5 py-1 bg-white/90 text-[#1C1917] rounded text-[10px] font-mono font-semibold border border-[#E7E2DA]">
                    {safeIdx + 1} / {galleryImages.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveIdx((prev) => (prev - 1 + galleryImages.length) % galleryImages.length)}
                    aria-label="Previous image"
                    className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-[#1C1917] shadow-md border border-[#E7E2DA] flex items-center justify-center transition cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveIdx((prev) => (prev + 1) % galleryImages.length)}
                    aria-label="Next image"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-[#1C1917] shadow-md border border-[#E7E2DA] flex items-center justify-center transition cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={onClose}
                className="md:hidden absolute top-3 right-3 p-2 rounded-full bg-white/90 text-[#1C1917]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {galleryImages.length > 1 && (
              <div className="px-3 pb-3 md:p-0 grid grid-cols-5 sm:grid-cols-6 gap-2">
                {galleryImages.map((imgUrl, idx) => (
                  <button
                    key={`${imgUrl}-${idx}`}
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    className={`relative aspect-[4/5] rounded-lg overflow-hidden cursor-pointer transition ${
                      idx === safeIdx
                        ? "ring-2 ring-[#1C1917] ring-offset-1 border border-[#1C1917]"
                        : "border border-[#E7E2DA] opacity-80 hover:opacity-100 hover:border-[#B59461]"
                    }`}
                  >
                    <Image
                      src={imgUrl}
                      alt={`${product.name} ${idx + 1}`}
                      fill
                      sizes="80px"
                      unoptimized={imgUrl.startsWith("data:") || imgUrl.startsWith("/api/")}
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="md:col-span-7 p-5 sm:p-6 space-y-3.5 text-xs flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[10px] uppercase tracking-widest text-[#9A7B4F] font-semibold">
                      {product.category}
                      {product.subCategory ? ` • ${product.subCategory}` : ""} • {product.fabric}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-[#FAF8F5] border border-[#E7E2DA] font-mono text-[10px] text-[#57534E]">
                      SKU: {product.id}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyProductLink}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#FAF8F5] hover:bg-[#F0ECE4] border border-[#E7E2DA] text-[10px] text-[#57534E] hover:text-[#1C1917] transition cursor-pointer"
                      title="Copy SEO Product URL"
                    >
                      {copiedLink ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-600" />
                          <span className="text-emerald-700 font-medium">Link Copied</span>
                        </>
                      ) : (
                        <>
                          <Link2 className="w-3 h-3 text-[#9A7B4F]" />
                          <span>Copy Link</span>
                        </>
                      )}
                    </button>
                  </div>
                  <h3 className="font-serif text-xl sm:text-2xl font-medium text-[#1C1917] mt-1">
                    {product.name}
                  </h3>
                  <div className="flex flex-wrap items-center gap-2.5 mt-1.5">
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
                  </div>
                  {product.comboOffer?.enabled && (
                    <div className="mt-2 px-3 py-1.5 bg-sky-50 border border-sky-200 text-sky-900 text-[11px] font-medium">
                      Combo Offer: <strong>{product.comboOffer.label || `Buy ${product.comboOffer.buyQty} Get ${product.comboOffer.freeQty} Free`}</strong> — Add {product.comboOffer.buyQty + product.comboOffer.freeQty} to bag &amp; get {product.comboOffer.freeQty} free automatically!
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  className="hidden md:block text-[#78716C] hover:text-[#1C1917] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Color Selector */}
              <div>
                <label className="block text-[#57534E] text-[11px] mb-1.5">
                  Shade: <strong className="text-[#1C1917]">{selColor}</strong>
                </label>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map((c) => (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => setSelColor(c.name)}
                      className={`px-3 py-1.5 border text-[11px] flex items-center gap-1.5 cursor-pointer transition ${
                        selColor === c.name
                          ? "border-[#1C1917] bg-[#FAF8F5] font-semibold"
                          : "border-[#E7E2DA] hover:border-[#B59461]"
                      }`}
                    >
                      <span
                        className="w-3 h-3 rounded-full border border-stone-300"
                        style={{ backgroundColor: c.hex }}
                      />
                      <span>{c.name}</span>
                      {c.price !== undefined && c.price !== product.price && (
                        <span className="text-[10px] text-[#9A7B4F] font-mono">
                          (৳{c.price.toLocaleString()})
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Body Size */}
              <div>
                <label className="block text-[#57534E] text-[11px] mb-1.5">Body Size</label>
                <div className="flex flex-wrap gap-1.5">
                  {product.sizes.map((sz) => {
                    const szPrice = product.sizePrices?.[sz];
                    return (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setSelSize(sz)}
                        className={`px-3 py-1.5 border font-mono text-[11px] cursor-pointer transition flex items-center gap-1.5 ${
                          selSize === sz
                            ? "border-[#1C1917] bg-[#1C1917] text-white font-bold"
                            : "border-[#E7E2DA] bg-white text-[#44403C] hover:border-[#B59461]"
                        }`}
                      >
                        <span>{sz}</span>
                        {szPrice && szPrice > 0 && (
                          <span
                            className={`text-[10px] ${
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

              {/* Floor Length */}
              {product.lengths && product.lengths.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-[#57534E] text-[11px]">Floor Length (Inches)</label>
                    <button
                      type="button"
                      onClick={() => setShowFitGuide(!showFitGuide)}
                      className="text-[10px] text-[#9A7B4F] hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Ruler className="w-3 h-3" />
                      <span>Height Fit Guide</span>
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {product.lengths.map((ln) => (
                      <button
                        key={ln}
                        type="button"
                        onClick={() => setSelLength(ln)}
                        className={`px-3 py-1.5 border font-mono text-[11px] cursor-pointer transition ${
                          selLength === ln
                            ? "border-[#1C1917] bg-[#1C1917] text-white font-bold"
                            : "border-[#E7E2DA] bg-white text-[#44403C]"
                        }`}
                      >
                        {ln}
                      </button>
                    ))}
                  </div>

                  {showFitGuide && (
                    <div className="mt-2 p-2.5 bg-[#FAF8F5] border border-[#E7E2DA] space-y-1 text-[10px] text-[#44403C]">
                      {LENGTH_FIT_GUIDE.map((g) => (
                        <div key={g.length} className="flex justify-between">
                          <span className="font-mono text-[#9A7B4F] font-semibold">{g.length}</span>
                          <span>{g.height}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Custom Tailoring Note */}
              <div>
                <label className="text-[#57534E] text-[11px] mb-1 flex items-center gap-1">
                  <Scissors className="w-3 h-3 text-[#9A7B4F]" />
                  <span>Custom Tailoring / Note (Optional)</span>
                </label>
                <input
                  type="text"
                  value={selTailoring}
                  onChange={(e) => setSelTailoring(e.target.value)}
                  placeholder='e.g. Custom 53.5" length, loose sleeve cuff'
                  className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#E7E2DA] text-xs text-[#1C1917] focus:outline-none focus:border-[#1C1917]"
                />
              </div>
            </div>

            {/* Qty, Add to Bag, Buy Now & Direct Order */}
            <div className="pt-4 border-t border-[#E7E2DA] space-y-2.5">
              <div className="flex items-center gap-2.5">
                <div className="flex items-center border border-[#D6CFC5]">
                  <button
                    type="button"
                    onClick={() => setSelQty((q) => Math.max(1, q - 1))}
                    className="px-2.5 py-2 text-[#44403C] hover:text-[#1C1917] cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-3 font-mono font-semibold text-[#1C1917]">{selQty}</span>
                  <button
                    type="button"
                    onClick={() => setSelQty((q) => Math.min(Math.max(1, product.stock), q + 1))}
                    className="px-2.5 py-2 text-[#44403C] hover:text-[#1C1917] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={onAddToBag}
                  disabled={product.stock <= 0}
                  className="flex-1 py-2.5 px-4 bg-[#1C1917] hover:bg-[#292524] disabled:bg-[#A8A29E] disabled:cursor-not-allowed text-white font-semibold text-xs uppercase tracking-wider transition cursor-pointer"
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
                  className="py-2 px-3 bg-[#FAF8F5] hover:bg-[#F0ECE4] border border-[#D6CFC5] text-[#1C1917] text-[11px] font-medium flex items-center justify-center gap-1.5 transition"
                >
                  <Phone className="w-3.5 h-3.5 text-[#9A7B4F]" />
                  <span>Call for Order</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* FULL-WIDTH PRODUCT DESCRIPTION SECTION */}
        {product.description && (
          <div className="border-t border-[#E7E2DA] bg-white px-5 sm:px-8 py-6 sm:py-8">
            <div className="max-w-4xl mx-auto space-y-4">
              <div className="flex items-center gap-3 border-b border-[#E7E2DA] pb-3">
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

        {/* SIMILAR PRODUCTS */}
        {similarProducts.length > 0 && (
          <div className="p-5 sm:p-6 bg-[#FAF8F5] border-t border-[#E7E2DA] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase tracking-[0.22em] text-[#9A7B4F] font-semibold">
                You May Also Like
              </span>
              <span className="text-[10px] text-[#78716C]">Similar {product.category}</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {similarProducts.map((sim) => (
                <button
                  key={sim.id}
                  type="button"
                  onClick={() => onSelectProduct(sim)}
                  className="group bg-white border border-[#E7E2DA] hover:border-[#B59461] text-left transition cursor-pointer overflow-hidden"
                >
                  <div className="relative aspect-[3/4] bg-[#F3EFE8] overflow-hidden">
                    <Image
                      src={sim.image}
                      alt={sim.name}
                      fill
                      sizes="150px"
                      unoptimized={sim.image.startsWith("data:")}
                      className="object-cover group-hover:scale-105 transition duration-500"
                    />
                  </div>
                  <div className="p-2 space-y-0.5">
                    <div className="font-serif text-xs font-medium text-[#1C1917] group-hover:text-[#9A7B4F] truncate">
                      {sim.name}
                    </div>
                    <div className="font-mono text-[11px] font-semibold text-[#57534E]">
                      ৳ {sim.price.toLocaleString()}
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
