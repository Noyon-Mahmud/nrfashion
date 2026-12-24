"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  Lock,
  MessageCircle,
  PackageCheck,
  Phone,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { formatBdWhatsAppUrl, STORE_CATEGORIES } from "@/lib/storeData";

interface StoreFooterProps {
  supportPhone: string;
  deliveryInside: number;
  deliveryOutside: number;
  freeDeliveryThreshold: number;
  onSelectCategory: (category: string) => void;
}

export function StoreFooter({
  supportPhone,
  deliveryInside,
  deliveryOutside,
  freeDeliveryThreshold,
  onSelectCategory,
}: StoreFooterProps) {
  const handleDepartmentClick = (cat: string) => {
    onSelectCategory(cat);
    if (typeof document !== "undefined") {
      const targetId = cat === "Hijabs" || cat === "Essentials" ? "hijab-atelier" : "collection";
      document.getElementById(targetId)?.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <footer className="bg-[#1C1917] text-[#A8A29E] border-t border-white/10">
      {/* MAIN 4-COLUMN FOOTER GRID */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 text-xs">
        {/* 1. BRAND SIGNATURE */}
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <img
              src="/logo.jpg"
              alt="NR Fashion"
              className="h-14 sm:h-16 w-auto object-contain invert brightness-125 contrast-125 mix-blend-screen select-none"
            />
          </div>

          <p className="text-[#A8A29E] leading-relaxed">
            Curated modest wear &amp; designer collections in Bangladesh — Malaysian hijabs, slab cotton &amp; georgette khimars, abayas, Joypuri 3-pieces &amp; everyday co-ords.
          </p>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <a
              href={formatBdWhatsAppUrl(
                supportPhone,
                "Assalamu Alaikum! I would like to inquire about NR Fashion collections."
              )}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/15 text-[#FAF8F5] text-[11px] font-medium transition"
            >
              <MessageCircle className="w-3.5 h-3.5 text-emerald-400" />
              <span>WhatsApp Concierge</span>
            </a>

            <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-white/5 border border-white/10 text-[10px] text-[#D6CFC5]">
              <Clock className="w-3 h-3 text-[#A8A29E]" />
              <span>10 AM – 10 PM</span>
            </span>
          </div>
        </div>

        {/* 2. SHOP DEPARTMENTS */}
        <div className="space-y-3">
          <div className="text-[#FAF8F5] font-semibold uppercase tracking-[0.18em] text-[10px]">
            Shop Departments
          </div>
          <ul className="space-y-2">
            <li>
              <button
                type="button"
                onClick={() => handleDepartmentClick("All")}
                className="text-[#A8A29E] hover:text-[#FAF8F5] transition cursor-pointer"
              >
                All Signature Pieces
              </button>
            </li>
            {STORE_CATEGORIES.map((cat) => (
              <li key={cat}>
                <button
                  type="button"
                  onClick={() => handleDepartmentClick(cat)}
                  className="text-[#A8A29E] hover:text-[#FAF8F5] transition cursor-pointer"
                >
                  {cat}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* 3. CLIENT CARE & DELIVERY */}
        <div className="space-y-3">
          <div className="text-[#FAF8F5] font-semibold uppercase tracking-[0.18em] text-[10px]">
            Client Care &amp; Delivery
          </div>

          <a
            href={`tel:${supportPhone.replace(/[^+\d]/g, "")}`}
            className="flex items-center gap-2 font-mono text-[#FAF8F5] hover:text-white transition"
          >
            <Phone className="w-3.5 h-3.5 text-[#A8A29E] shrink-0" />
            <span>{supportPhone}</span>
          </a>

          <div className="space-y-1.5 text-[#A8A29E] pt-0.5">
            <div className="flex items-center gap-2">
              <Truck className="w-3.5 h-3.5 text-[#A8A29E] shrink-0" />
              <span>
                Inside Dhaka: <strong className="text-[#FAF8F5] font-mono">৳{deliveryInside}</strong>
              </span>
            </div>
            <div className="flex items-center gap-2">
              <PackageCheck className="w-3.5 h-3.5 text-[#A8A29E] shrink-0" />
              <span>
                Outside Dhaka: <strong className="text-[#FAF8F5] font-mono">৳{deliveryOutside}</strong>
              </span>
            </div>
            <div className="text-[11px] text-[#D6CFC5]">
              Free Delivery on orders over ৳{freeDeliveryThreshold.toLocaleString()}
            </div>
          </div>

          <div className="pt-1">
            <Link
              href="/track-order"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-[#FAF8F5] font-medium transition group"
            >
              <span>Track Your Order</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#D6CFC5] group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
        </div>

        {/* 4. TRUST & MERCHANT PORTAL */}
        <div className="space-y-3.5">
          <div className="text-[#FAF8F5] font-semibold uppercase tracking-[0.18em] text-[10px]">
            Quality &amp; Operations
          </div>

          <div className="flex items-start gap-2 text-[11px] text-[#A8A29E] leading-relaxed">
            <ShieldCheck className="w-4 h-4 text-[#D6CFC5] shrink-0 mt-0.5" />
            <span>100% quality checked before dispatch. Easy size &amp; defect exchange within 3 days across Bangladesh.</span>
          </div>

          <div className="pt-1">
            <Link
              href="/admin/login"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-white/15 hover:border-white/40 text-[#D6CFC5] hover:text-[#FAF8F5] text-[11px] transition"
            >
              <Lock className="w-3 h-3 text-[#A8A29E]" />
              <span>Admin Portal</span>
            </Link>
          </div>
        </div>
      </div>

      {/* PAY WITH — PAYMENT GATEWAY ICON STRIP */}
      <div className="border-t border-white/10 bg-[#171412]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-medium text-[#D6CFC5] pr-2 border-r border-white/15 mr-1">
              Pay With
            </span>

            {/* VISA */}
            <div className="h-7 px-2.5 bg-white rounded flex items-center justify-center shadow-2xs" title="VISA">
              <span className="font-sans font-black italic text-[12px] tracking-tight text-[#1A1F71]">VISA</span>
            </div>

            {/* Mastercard */}
            <div className="h-7 px-2 bg-white rounded flex items-center justify-center gap-0.5 shadow-2xs" title="Mastercard">
              <span className="w-3.5 h-3.5 rounded-full bg-[#EB001B] inline-block" />
              <span className="w-3.5 h-3.5 rounded-full bg-[#F79E1B] -ml-1.5 inline-block opacity-90" />
            </div>

            {/* AMEX */}
            <div className="h-7 px-2 bg-[#006FCF] rounded flex items-center justify-center shadow-2xs" title="American Express">
              <span className="font-sans font-bold text-[9px] tracking-tight text-white">AMEX</span>
            </div>

            {/* DBBL Nexus */}
            <div className="h-7 px-2.5 bg-white rounded flex items-center justify-center shadow-2xs" title="DBBL Nexus">
              <span className="font-sans font-bold text-[10px] text-[#00529B]">NEXUS</span>
            </div>

            {/* bKash */}
            <div className="h-7 px-2.5 bg-white rounded flex items-center justify-center gap-1 shadow-2xs" title="bKash">
              <span className="w-2 h-2 rounded-full bg-[#E2136E]" />
              <span className="font-sans font-bold text-[11px] text-[#E2136E]">bKash</span>
            </div>

            {/* Nagad */}
            <div className="h-7 px-2.5 bg-white rounded flex items-center justify-center gap-1 shadow-2xs" title="Nagad">
              <span className="w-2 h-2 rounded-full bg-[#F7941D]" />
              <span className="font-sans font-bold text-[11px] text-[#ED1C24]">Nagad</span>
            </div>

            {/* Rocket */}
            <div className="h-7 px-2.5 bg-white rounded flex items-center justify-center gap-1 shadow-2xs" title="Rocket">
              <span className="w-2 h-2 rounded-full bg-[#8C3494]" />
              <span className="font-sans font-bold text-[10px] text-[#8C3494]">Rocket</span>
            </div>

            {/* Upay */}
            <div className="h-7 px-2.5 bg-white rounded flex items-center justify-center gap-1 shadow-2xs" title="Upay">
              <span className="font-sans font-bold text-[10px] text-[#0055A5]">upay</span>
            </div>

            {/* Cash on Delivery */}
            <div className="h-7 px-2.5 bg-white rounded flex items-center justify-center gap-1 shadow-2xs" title="Cash on Delivery">
              <span className="w-2 h-2 rounded-full bg-emerald-600" />
              <span className="font-sans font-bold text-[10px] text-[#1C1917]">COD</span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-[11px] text-[#A8A29E]">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              Verified Secure Checkout • <strong className="text-[#FAF8F5] font-medium">NR Fashion</strong>
            </span>
          </div>
        </div>
      </div>

      {/* BOTTOM COPYRIGHT BAR */}
      <div className="border-t border-white/10 bg-[#12100E]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-[#78716C]">
          <div>
            &copy; {new Date().getFullYear()}{" "}
            <span className="text-[#D6CFC5] font-medium">NR Fashion</span>. All rights reserved.
          </div>
          <div className="text-center sm:text-right">
            Crafted with Modesty &amp; Elegance in Dhaka, Bangladesh
          </div>
        </div>
      </div>
    </footer>
  );
}
