"use client";

import React from "react";
import Image from "next/image";
import { ArrowRight, Heart, Minus, Plus, Scissors, ShoppingBag, Tag, Trash2, X } from "lucide-react";
import { CartItem, StoreCoupon, StoreProduct } from "@/lib/storeData";

interface WishlistDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  products: StoreProduct[];
  onSelectProduct: (p: StoreProduct) => void;
  onRemoveWishlist: (id: string, name: string) => void;
}

export function WishlistDrawer({
  isOpen,
  onClose,
  products,
  onSelectProduct,
  onRemoveWishlist,
}: WishlistDrawerProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs">
      <div className="flex-1" onClick={onClose} />
      <div className="w-full max-w-sm bg-[#FAF8F5] border-l border-[#E7E2DA] h-full flex flex-col justify-between p-5 shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E7E2DA] pb-3.5">
          <div className="flex items-center gap-2">
            <Heart className="w-4 h-4 text-[#B59461]" />
            <h3 className="font-serif text-lg font-medium text-[#1C1917]">
              Saved Wishlist ({products.length})
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-[#57534E] hover:text-[#1C1917] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-4 space-y-3">
          {products.length === 0 ? (
            <div className="text-center py-16 text-[#78716C] text-xs space-y-2">
              <Heart className="w-8 h-8 mx-auto text-[#D6CFC5]" />
              <p>No saved pieces yet. Tap the heart on any item.</p>
            </div>
          ) : (
            products.map((item) => (
              <div key={item.id} className="p-3 bg-white border border-[#E7E2DA] flex gap-3 text-xs">
                <div className="relative w-16 h-20 border border-[#E7E2DA] shrink-0 overflow-hidden">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="64px"
                    unoptimized={item.image.startsWith("data:")}
                    className="object-cover"
                  />
                </div>
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <div className="font-serif font-medium text-[#1C1917]">{item.name}</div>
                    <div className="font-mono text-[#9A7B4F] mt-0.5">
                      ৳ {item.price.toLocaleString()}
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onSelectProduct(item);
                      }}
                      className="text-[11px] uppercase tracking-wider font-semibold text-[#1C1917] hover:text-[#9A7B4F] cursor-pointer"
                    >
                      Select Fit →
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveWishlist(item.id, item.name)}
                      className="text-[#78716C] hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  cartCount: number;
  netSubtotal: number;
  freeDeliveryThreshold: number;
  promoInput: string;
  setPromoInput: (v: string) => void;
  promoError: string;
  coupons: StoreCoupon[];
  appliedCoupon: StoreCoupon | null;
  discountAmount: number;
  onApplyPromo: (overrideCode?: string) => void;
  onUpdateQty: (cartId: string, delta: number) => void;
  onRemoveItem: (cartId: string) => void;
  onProceedCheckout: () => void;
}

export function CartDrawer({
  isOpen,
  onClose,
  cart,
  cartCount,
  netSubtotal,
  freeDeliveryThreshold,
  promoInput,
  setPromoInput,
  promoError,
  coupons,
  appliedCoupon,
  discountAmount,
  onApplyPromo,
  onUpdateQty,
  onRemoveItem,
  onProceedCheckout,
}: CartDrawerProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs">
      <div className="flex-1" onClick={onClose} />
      <div className="w-full max-w-md bg-[#FAF8F5] border-l border-[#E7E2DA] h-full flex flex-col justify-between p-5 shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E7E2DA] pb-3.5">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-4 h-4 text-[#9A7B4F]" />
            <h3 className="font-serif text-lg font-medium text-[#1C1917]">
              Shopping Bag ({cartCount})
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-[#57534E] hover:text-[#1C1917] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-4 space-y-3">
          {cart.length === 0 ? (
            <div className="text-center py-16 text-[#78716C] text-xs space-y-2">
              <ShoppingBag className="w-8 h-8 mx-auto text-[#D6CFC5]" />
              <p>Your bag is currently empty.</p>
            </div>
          ) : (
            cart.map((item) => (
              <div key={item.cartId} className="p-3 bg-white border border-[#E7E2DA] flex gap-3 text-xs">
                <div className="relative w-16 h-20 border border-[#E7E2DA] shrink-0 overflow-hidden">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="64px"
                    unoptimized={item.image.startsWith("data:")}
                    className="object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-serif font-medium text-[#1C1917] truncate">{item.name}</h4>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.cartId)}
                        className="text-[#78716C] hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="text-[10px] text-[#9A7B4F] font-mono mt-0.5">
                      {item.color} • Size {item.size} {item.length ? `• ${item.length}` : ""}
                    </div>
                    {item.tailoringNote && (
                      <div className="text-[10px] text-[#57534E] mt-0.5 flex items-center gap-1">
                        <Scissors className="w-2.5 h-2.5" />
                        <span>{item.tailoringNote}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <div className="flex items-center border border-[#D6CFC5] bg-[#FAF8F5]">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.cartId, -1)}
                        className="px-2 py-1 text-[#44403C] cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-2 font-mono text-[#1C1917]">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.cartId, 1)}
                        className="px-2 py-1 text-[#44403C] cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <span className="font-serif font-bold text-[#1C1917]">
                      ৳ {(item.price * item.quantity).toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div className="border-t border-[#E7E2DA] pt-4 space-y-3 text-xs">
            <div className="p-2.5 bg-white border border-[#E7E2DA] text-[11px] text-[#44403C]">
              {netSubtotal >= freeDeliveryThreshold ? (
                <span className="text-emerald-700 font-medium">
                  ✓ You unlocked Complimentary Nationwide Delivery!
                </span>
              ) : (
                <span>
                  Add <strong>৳{(freeDeliveryThreshold - netSubtotal).toLocaleString()}</strong> more for Free Delivery
                </span>
              )}
            </div>

            <div className="space-y-1.5">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#78716C]" />
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Promo Code (EID2026)"
                    className="w-full pl-8 pr-3 py-2 bg-white border border-[#D6CFC5] text-[#1C1917] uppercase font-mono focus:outline-none focus:border-[#1C1917]"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => onApplyPromo()}
                  className="px-4 py-2 bg-[#EBE6DD] hover:bg-[#D6CFC5] text-[#1C1917] font-medium cursor-pointer"
                >
                  Apply
                </button>
              </div>
              {coupons.filter((c) => c.status === "Active").length > 0 && !appliedCoupon && (
                <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                  <span className="text-[10px] text-[#78716C]">Tap to apply:</span>
                  {coupons
                    .filter((c) => c.status === "Active")
                    .map((c) => (
                      <button
                        key={c.code}
                        type="button"
                        onClick={() => {
                          setPromoInput(c.code);
                          onApplyPromo(c.code);
                        }}
                        className="px-2 py-0.5 bg-[#FAF8F5] hover:bg-[#B59461] hover:text-white border border-[#C5A880]/60 text-[10px] font-mono text-[#9A7B4F] transition cursor-pointer"
                      >
                        {c.code} ({c.discountPercent}% OFF)
                      </button>
                    ))}
                </div>
              )}
              {promoError && <div className="text-[11px] text-rose-600">{promoError}</div>}
              {appliedCoupon && (
                <div className="text-[11px] text-emerald-700 flex items-center justify-between font-medium">
                  <span>
                    Code {appliedCoupon.code} ({appliedCoupon.discountPercent}% Off) Applied
                  </span>
                  <span>- ৳{discountAmount.toLocaleString()}</span>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between text-sm font-semibold text-[#1C1917] pt-1">
              <span>Subtotal</span>
              <span className="font-serif text-base">৳ {netSubtotal.toLocaleString()}</span>
            </div>

            <button
              type="button"
              onClick={onProceedCheckout}
              className="w-full py-3.5 bg-[#1C1917] hover:bg-black text-white font-semibold text-xs uppercase tracking-[0.18em] transition cursor-pointer flex items-center justify-center gap-2"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
