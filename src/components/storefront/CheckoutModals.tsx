"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check, CheckCircle2, Copy, MessageCircle, X } from "lucide-react";
import { CartItem, formatBdWhatsAppUrl } from "@/lib/storeData";

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  isSubmitting: boolean;
  custName: string;
  setCustName: (v: string) => void;
  custPhone: string;
  setCustPhone: (v: string) => void;
  custAddress: string;
  setCustAddress: (v: string) => void;
  custCity: "Inside Dhaka" | "Outside Dhaka";
  setCustCity: (v: "Inside Dhaka" | "Outside Dhaka") => void;
  paymentMethod: "Cash on Delivery" | "bKash" | "Nagad";
  setPaymentMethod: (v: "Cash on Delivery" | "bKash" | "Nagad") => void;
  advanceAmount: string;
  setAdvanceAmount: (v: string) => void;
  trxId: string;
  setTrxId: (v: string) => void;
  orderNotes: string;
  setOrderNotes: (v: string) => void;
  deliveryInside: number;
  deliveryOutside: number;
  supportPhone: string;
  netSubtotal: number;
  deliveryFee: number;
  grandTotal: number;
  onSubmit: (e: React.FormEvent) => void;
  customerUserName?: string | null;
  onOpenAuth?: () => void;
}

export function CheckoutModal({
  isOpen,
  onClose,
  cart,
  isSubmitting,
  custName,
  setCustName,
  custPhone,
  setCustPhone,
  custAddress,
  setCustAddress,
  custCity,
  setCustCity,
  paymentMethod,
  setPaymentMethod,
  advanceAmount,
  setAdvanceAmount,
  trxId,
  setTrxId,
  orderNotes,
  setOrderNotes,
  deliveryInside,
  deliveryOutside,
  supportPhone,
  netSubtotal,
  deliveryFee,
  grandTotal,
  onSubmit,
  customerUserName,
  onOpenAuth,
}: CheckoutModalProps) {
  const [copiedPhone, setCopiedPhone] = useState(false);

  if (!isOpen) return null;

  const cleanPhone = custPhone.replace(/[\s-]/g, "");
  const isPhoneValid = cleanPhone.length === 0 || /^01[3-9]\d{8}$/.test(cleanPhone);

  const handleCopyMerchantPhone = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(supportPhone);
      setCopiedPhone(true);
      setTimeout(() => setCopiedPhone(false), 1800);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white border border-[#E7E2DA] w-full max-w-lg p-5 sm:p-6 space-y-4 shadow-2xl max-h-[94vh] overflow-y-auto text-xs">
        <div className="flex items-center justify-between border-b border-[#E7E2DA] pb-3">
          <div>
            <span className="text-[10px] text-[#9A7B4F] uppercase font-semibold tracking-widest">
              Express BD Checkout
            </span>
            <h3 className="font-serif text-xl font-medium text-[#1C1917]">
              Delivery &amp; Payment Details
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-[#78716C] hover:text-[#1C1917] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="space-y-3.5">
          {/* Guest / Member Checkout Banner */}
          <div className="px-3 py-2 bg-[#FAF8F5] border border-[#E7E2DA] flex items-center justify-between gap-2 text-[11px]">
            {customerUserName ? (
              <span className="text-[#44403C]">
                Signed in as <strong className="text-[#1C1917]">{customerUserName}</strong> · Saved details ready
              </span>
            ) : (
              <>
                <span className="text-[#57534E]">
                  <strong className="text-[#1C1917]">Guest Checkout</strong> · No login required
                </span>
                {onOpenAuth && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenAuth();
                    }}
                    className="text-[#9A7B4F] hover:text-[#1C1917] font-semibold underline underline-offset-2 cursor-pointer shrink-0"
                  >
                    Sign In
                  </button>
                )}
              </>
            )}
          </div>

          {cart.length > 0 && (
            <div className="p-3 bg-[#FAF8F5] border border-[#E7E2DA] space-y-1.5 max-h-32 overflow-y-auto">
              <div className="text-[10px] uppercase tracking-wider text-[#9A7B4F] font-semibold">
                Order Summary ({cart.reduce((s, i) => s + i.quantity, 0)} Items)
              </div>
              {cart.map((item) => (
                <div key={item.cartId} className="flex items-center justify-between gap-2 text-[11px] text-[#44403C]">
                  <span className="truncate">
                    {item.name} ({item.color}, {item.size}) × {item.quantity}
                  </span>
                  <span className="font-mono font-semibold text-[#1C1917] shrink-0">
                    ৳ {(item.price * item.quantity).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[#44403C] font-medium mb-1">Full Name *</label>
              <input
                type="text"
                required
                value={custName}
                onChange={(e) => setCustName(e.target.value)}
                placeholder="e.g. Tasnim Tabassum"
                className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D6CFC5] text-[#1C1917] focus:outline-none focus:border-[#1C1917]"
              />
            </div>
            <div>
              <label className="block text-[#44403C] font-medium mb-1">Mobile Number *</label>
              <input
                type="tel"
                required
                value={custPhone}
                onChange={(e) => setCustPhone(e.target.value)}
                placeholder="017XXXXXXXX"
                className={`w-full px-3 py-2 bg-[#FAF8F5] border text-[#1C1917] font-mono focus:outline-none ${
                  isPhoneValid
                    ? "border-[#D6CFC5] focus:border-[#B59461]"
                    : "border-rose-400 focus:border-rose-500"
                }`}
              />
              {!isPhoneValid && (
                <p className="text-[10px] text-rose-600 mt-1">
                  Enter a valid 11-digit BD number (013–019)
                </p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-[#44403C] font-medium mb-1">Full Delivery Address *</label>
            <input
              type="text"
              required
              value={custAddress}
              onChange={(e) => setCustAddress(e.target.value)}
              placeholder="House, Road, Area, Thana, District"
              className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D6CFC5] text-[#1C1917] focus:outline-none focus:border-[#1C1917]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[#44403C] font-medium mb-1">Delivery Zone</label>
              <select
                value={custCity}
                onChange={(e) => setCustCity(e.target.value as "Inside Dhaka" | "Outside Dhaka")}
                className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D6CFC5] text-[#1C1917] focus:outline-none focus:border-[#1C1917]"
              >
                <option value="Inside Dhaka">Inside Dhaka (৳{deliveryInside})</option>
                <option value="Outside Dhaka">Outside Dhaka (৳{deliveryOutside})</option>
              </select>
            </div>

            <div>
              <label className="block text-[#44403C] font-medium mb-1">Payment Method</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as typeof paymentMethod)}
                className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D6CFC5] text-[#1C1917] focus:outline-none focus:border-[#1C1917]"
              >
                <option value="Cash on Delivery">Cash on Delivery (COD)</option>
                <option value="bKash">bKash Advance / Full Pay</option>
                <option value="Nagad">Nagad Advance / Full Pay</option>
              </select>
            </div>
          </div>

          {paymentMethod !== "Cash on Delivery" && (
            <div className="p-3 bg-[#FAF8F5] border border-[#B59461]/50 space-y-2.5">
              <div className="flex items-center justify-between gap-2 text-[11px] text-[#44403C]">
                <span>
                  Send Payment to Merchant {paymentMethod}:{" "}
                  <strong className="font-mono text-[#1C1917]">{supportPhone}</strong>
                </span>
                <button
                  type="button"
                  onClick={handleCopyMerchantPhone}
                  className="inline-flex items-center gap-1 px-2 py-0.5 bg-white border border-[#C5A880] text-[10px] font-medium text-[#9A7B4F] hover:bg-[#B59461] hover:text-white transition cursor-pointer shrink-0"
                >
                  {copiedPhone ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedPhone ? "Copied" : "Copy"}</span>
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="number"
                  value={advanceAmount}
                  onChange={(e) => setAdvanceAmount(e.target.value)}
                  placeholder="Amount Paid (৳)"
                  className="px-3 py-2 bg-white border border-[#D6CFC5] text-[#1C1917] font-mono focus:outline-none focus:border-[#1C1917]"
                />
                <input
                  type="text"
                  value={trxId}
                  onChange={(e) => setTrxId(e.target.value)}
                  placeholder="TrxID (e.g. BK8291A)"
                  className="px-3 py-2 bg-white border border-[#D6CFC5] text-[#1C1917] font-mono uppercase focus:outline-none focus:border-[#1C1917]"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-[#44403C] font-medium mb-1">Order Note (Optional)</label>
            <input
              type="text"
              value={orderNotes}
              onChange={(e) => setOrderNotes(e.target.value)}
              placeholder="Any delivery instruction..."
              className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D6CFC5] text-[#1C1917] focus:outline-none focus:border-[#1C1917]"
            />
          </div>

          <div className="p-3.5 bg-[#FAF8F5] border border-[#E7E2DA] space-y-1">
            <div className="flex justify-between text-[#57534E]">
              <span>Items Subtotal:</span>
              <span>৳ {netSubtotal.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-[#57534E]">
              <span>Delivery ({custCity}):</span>
              <span>{deliveryFee === 0 ? "FREE ✓" : `৳ ${deliveryFee}`}</span>
            </div>
            <div className="flex justify-between font-bold text-[#1C1917] text-sm pt-1.5 border-t border-[#E7E2DA]">
              <span>Total Payable:</span>
              <span className="font-serif text-base">৳ {grandTotal.toLocaleString()}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 bg-[#1C1917] hover:bg-black disabled:bg-[#57534E] disabled:cursor-not-allowed text-white font-semibold text-xs uppercase tracking-[0.18em] transition cursor-pointer"
          >
            {isSubmitting
              ? "Confirming Your Order..."
              : `Confirm Order • ৳ ${grandTotal.toLocaleString()}`}
          </button>
        </form>
      </div>
    </div>
  );
}

interface OrderConfirmedModalProps {
  order: {
    id: string;
    customerName: string;
    phone: string;
    total: number;
    codDue: number;
    itemsSummary: string;
  } | null;
  supportPhone: string;
  onClose: () => void;
}

export function OrderConfirmedModal({ order, supportPhone, onClose }: OrderConfirmedModalProps) {
  if (!order) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-[#E7E2DA] w-full max-w-md p-6 text-center space-y-4 shadow-2xl text-xs">
        <div className="w-12 h-12 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto text-emerald-700">
          <CheckCircle2 className="w-6 h-6" />
        </div>
        <div>
          <span className="text-[10px] uppercase tracking-widest text-emerald-700 font-semibold">
            Order Received Successfully
          </span>
          <h3 className="font-serif text-xl font-medium text-[#1C1917] mt-1">
            Thank You, {order.customerName}!
          </h3>
          <p className="text-[#57534E] mt-1">
            Your Order ID is <strong className="text-[#1C1917] font-mono">#{order.id}</strong>
          </p>
        </div>

        <div className="p-3.5 bg-[#FAF8F5] border border-[#E7E2DA] text-left space-y-1">
          <div className="text-[#44403C]">
            Items: <strong>{order.itemsSummary}</strong>
          </div>
          <div className="text-[#44403C]">
            Total Bill: <strong className="font-serif">৳ {order.total.toLocaleString()}</strong>
          </div>
          <div className="text-[#9A7B4F]">
            Cash on Delivery Due:{" "}
            <strong className="font-serif">৳ {order.codDue.toLocaleString()}</strong>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2 pt-1">
          <a
            href={formatBdWhatsAppUrl(
              supportPhone,
              `আসসালামু আলাইকুম NR Fashion, আমি ওয়েবসাইটে #${order.id} অর্ডার করেছি (${order.itemsSummary})।`
            )}
            target="_blank"
            rel="noreferrer"
            className="flex-1 py-2.5 px-4 bg-emerald-700 hover:bg-emerald-800 text-white font-medium flex items-center justify-center gap-1.5"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Send on WhatsApp</span>
          </a>
          <Link
            href={`/track-order?id=${encodeURIComponent(order.id)}`}
            className="flex-1 py-2.5 px-4 border border-[#1C1917] text-[#1C1917] hover:bg-[#1C1917] hover:text-white font-semibold flex items-center justify-center transition"
          >
            Track Order
          </Link>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="text-[11px] text-[#78716C] hover:text-[#1C1917] underline cursor-pointer"
        >
          Continue Shopping
        </button>
      </div>
    </div>
  );
}
