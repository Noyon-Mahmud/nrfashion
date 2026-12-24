"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ChevronRight,
  Crown,
  Feather,
  Heart,
  Home,
  Layers,
  LayoutGrid,
  Lock,
  Menu,
  MessageCircle,
  PackageCheck,
  Palette,
  Phone,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Tag,
  User,
  X,
} from "lucide-react";
import { CustomCategoryItem, formatBdWhatsAppUrl, StoreProduct } from "@/lib/storeData";

interface StoreHeaderProps {
  supportPhone: string;
  cartCount: number;
  wishlistCount: number;
  activeCategory: string;
  setActiveCategory: (cat: string) => void;
  setActiveSubCategory: (sub: string) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  isSearchOpen: boolean;
  setIsSearchOpen: (open: boolean) => void;
  searchPreviewProducts: StoreProduct[];
  isMobileMenuOpen: boolean;
  setIsMobileMenuOpen: (open: boolean) => void;
  onOpenCart: () => void;
  onOpenWishlist: () => void;
  onOpenProduct: (product: StoreProduct) => void;
  onCopyPromo: (code: string) => void;
  customerUser?: { name: string } | null;
  onOpenAuth?: () => void;
  customCategories?: CustomCategoryItem[];
  storeName?: string;
  storeLogoUrl?: string;
  announcementText?: string;
}

const DESKTOP_NAV = [
  { cat: "All", label: "New In" },
  { cat: "Hijabs", label: "Hijabs" },
  { cat: "Khimars", label: "Khimars" },
  { cat: "Abaya & Koti", label: "Abaya & Koti" },
  { cat: "3-Piece & Co-ord", label: "3-Piece & Co-ord" },
  { cat: "Essentials", label: "Essentials" },
] as const;

const MOBILE_NAV = [
  {
    cat: "All",
    label: "New Arrivals",
    subtitle: "Shop all curated modest pieces",
    icon: Sparkles,
  },
  {
    cat: "Hijabs",
    label: "Hijabs",
    subtitle: "Malaysian, Short & Salat",
    icon: Feather,
  },
  {
    cat: "Khimars",
    label: "Khimars",
    subtitle: "Slab Cotton & Jorjet",
    icon: Layers,
  },
  {
    cat: "Abaya & Koti",
    label: "Abaya & Koti",
    subtitle: "Koti & Cape Shrugs",
    icon: Crown,
  },
  {
    cat: "3-Piece & Co-ord",
    label: "3-Piece & Co-ord",
    subtitle: "Joypuri & Trending Sets",
    icon: Palette,
  },
  {
    cat: "Essentials",
    label: "Essentials",
    subtitle: "Inner Caps & Slips",
    icon: ShieldCheck,
  },
] as const;

export function StoreHeader({
  supportPhone,
  cartCount,
  wishlistCount,
  activeCategory,
  setActiveCategory,
  setActiveSubCategory,
  searchQuery,
  setSearchQuery,
  isSearchOpen,
  setIsSearchOpen,
  searchPreviewProducts,
  isMobileMenuOpen,
  setIsMobileMenuOpen,
  onOpenCart,
  onOpenWishlist,
  onOpenProduct,
  onCopyPromo,
  customerUser,
  onOpenAuth,
  customCategories,
  storeName = "NR Fashion",
  storeLogoUrl = "/logo.jpg",
  announcementText = "Complimentary Nationwide Delivery Over ৳5,000",
}: StoreHeaderProps) {
  const navItems: { cat: string; label: string; subCategories: string[] }[] =
    customCategories && customCategories.length > 0
      ? [
          { cat: "All", label: "New In", subCategories: [] },
          ...customCategories
            .filter((c) => c.showInMenu)
            .map((c) => ({
              cat: c.name,
              label: c.name,
              subCategories: c.subCategories || [],
            })),
        ]
      : DESKTOP_NAV.map((item) => ({ ...item, subCategories: [] }));
  return (
    <>
      {/* 1. ANNOUNCEMENT BAR */}
      <div className="bg-[#1C1917] text-[#E8DFD1] text-[10px] sm:text-[11px] tracking-[0.14em] py-2 px-4 border-b border-[#2C2825]">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3 text-center sm:text-left">
          <div className="hidden md:flex items-center gap-2 text-[#C5A880]">
            <Phone className="w-3 h-3 text-[#D4AF37]" />
            <span className="text-[10px] uppercase font-medium">Concierge / WhatsApp:</span>
            <a
              href={formatBdWhatsAppUrl(supportPhone)}
              target="_blank"
              rel="noreferrer"
              className="text-[#FAF8F5] hover:text-[#D4AF37] transition font-mono tracking-normal"
            >
              {supportPhone}
            </a>
          </div>

          <div className="mx-auto flex items-center gap-1.5 uppercase font-medium">
            <span>{announcementText}</span>
            <span className="hidden sm:inline text-[#78716C]">•</span>
            <span className="hidden sm:inline">Code:</span>
            <button
              type="button"
              onClick={() => onCopyPromo("EID2026")}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#C5A880]/20 hover:bg-[#C5A880]/30 text-[#D4AF37] font-semibold tracking-wider transition cursor-pointer"
              title="Click to copy promo code"
            >
              <span>EID2026</span>
              <Tag className="w-3 h-3" />
            </button>
          </div>

          <div className="hidden lg:flex items-center gap-3.5 text-[10px] uppercase font-medium text-[#A8A29E]">
            <span>Dhaka Express 24-48h</span>
            <span className="w-1 h-1 rounded-full bg-[#C5A880]" />
            <Link href="/track-order" className="hover:text-[#FAF8F5] transition">
              Track Order
            </Link>
            <span className="w-1 h-1 rounded-full bg-[#C5A880]" />
            <button
              type="button"
              onClick={onOpenCart}
              className="text-[#D4AF37] hover:text-white transition flex items-center gap-1 cursor-pointer font-semibold"
            >
              <ShoppingBag className="w-3 h-3" />
              <span>Bag ({cartCount})</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. MINIMAL STICKY HEADER */}
      <header className="sticky top-0 z-40 bg-[#FAF8F5]/98 backdrop-blur-md border-b border-[#E7E2DA] transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between gap-4">
          {/* Left: Mobile Menu + Royal Monogram Crest */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-full text-[#1C1917] hover:bg-[#EDE8E0] transition cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveCategory("All");
                setActiveSubCategory("All");
                setSearchQuery("");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="text-left cursor-pointer flex items-center gap-2.5 sm:gap-3 whitespace-nowrap group"
            >
              <img
                src={storeLogoUrl || "/logo.jpg"}
                alt={storeName}
                className="h-14 sm:h-16 w-auto object-contain mix-blend-multiply contrast-125 select-none transition-transform duration-300 group-hover:scale-[1.03]"
              />
            </button>
          </div>

          {/* Center: Compact Editorial Nav */}
          <div className="hidden lg:flex flex-1 items-center justify-center">
            <nav className="flex items-center justify-center gap-2.5 xl:gap-3.5 max-w-[640px] whitespace-nowrap">
              {navItems.map((item) => {
                const isActive = activeCategory === item.cat;
                return (
                  <div key={item.cat} className="relative group/nav">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveCategory(item.cat);
                        setActiveSubCategory("All");
                      }}
                      className="relative py-2 px-1 flex flex-col items-center group cursor-pointer"
                    >
                      <span
                        className={`text-[10.5px] xl:text-[11px] uppercase tracking-[0.14em] font-medium transition-colors duration-200 ${
                          isActive ? "text-[#1C1917] font-semibold" : "text-[#57534E] hover:text-[#1C1917]"
                        }`}
                      >
                        {item.label}
                      </span>
                      <span
                        className={`h-[1.5px] bg-[#B59461] transition-all duration-300 ease-out mt-1 rounded-full ${
                          isActive
                            ? "w-full opacity-100"
                            : "w-0 opacity-0 group-hover:w-full group-hover:opacity-100"
                        }`}
                      />
                    </button>

                    {item.subCategories.length > 0 && (
                      <div className="hidden group-hover/nav:block absolute left-1/2 -translate-x-1/2 top-full pt-1 z-50 min-w-[200px]">
                        <div className="bg-white border border-[#E7E2DA] shadow-xl py-2 px-1.5 space-y-0.5">
                          <button
                            type="button"
                            onClick={() => {
                              setActiveCategory(item.cat);
                              setActiveSubCategory("All");
                              document
                                .getElementById("collection")
                                ?.scrollIntoView({ behavior: "smooth" });
                            }}
                            className="w-full text-left px-3 py-1.5 text-[11px] font-semibold text-[#9A7B4F] hover:bg-[#FAF8F5] transition cursor-pointer"
                          >
                            All {item.label}
                          </button>
                          {item.subCategories.map((sub) => (
                            <button
                              key={sub}
                              type="button"
                              onClick={() => {
                                setActiveCategory(item.cat);
                                setActiveSubCategory(sub);
                                document
                                  .getElementById("collection")
                                  ?.scrollIntoView({ behavior: "smooth" });
                              }}
                              className="w-full text-left px-3 py-1.5 text-[11px] text-[#44403C] hover:text-[#1C1917] hover:bg-[#FAF8F5] transition cursor-pointer"
                            >
                              {sub}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </nav>
          </div>

          {/* Right: Search, Wishlist, Track Order */}
          <div className="flex items-center justify-end gap-2 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setIsSearchOpen(!isSearchOpen)}
              className="w-9 h-9 rounded-full flex items-center justify-center text-[#44403C] hover:text-[#1C1917] hover:bg-[#EDE8E0] transition-all duration-200 cursor-pointer"
              title="Search Collection"
            >
              <Search className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onOpenWishlist}
              className="relative w-9 h-9 rounded-full flex items-center justify-center text-[#44403C] hover:text-[#1C1917] hover:bg-[#EDE8E0] transition-all duration-200 cursor-pointer"
              title="Saved Wishlist"
            >
              <Heart className="w-4 h-4" />
              {wishlistCount > 0 && (
                <span className="w-4 h-4 rounded-full bg-[#B59461] text-white text-[9px] font-bold flex items-center justify-center absolute top-1 right-1 shadow-xs">
                  {wishlistCount}
                </span>
              )}
            </button>

            <div className="hidden sm:block h-5 w-[1px] bg-[#E2DBD1] mx-1" />

            <Link
              href="/track-order"
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] uppercase tracking-[0.14em] font-medium text-[#44403C] hover:text-[#1C1917] hover:bg-[#EDE8E0] transition-all duration-200 whitespace-nowrap"
            >
              <PackageCheck className="w-3.5 h-3.5 text-[#9A7B4F] shrink-0" />
              <span>Track Order</span>
            </Link>

            {onOpenAuth && (
              <button
                type="button"
                onClick={onOpenAuth}
                className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full text-[11px] uppercase tracking-[0.14em] font-medium bg-[#1C1917] text-[#FAF8F5] hover:bg-black transition-all duration-200 whitespace-nowrap cursor-pointer"
                title={customerUser ? "My Account" : "Sign In / Register"}
              >
                <User className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
                <span className="max-w-[80px] truncate">
                  {customerUser ? customerUser.name.split(" ")[0] : "Sign In"}
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Expandable Search Bar */}
        {isSearchOpen && (
          <div className="border-t border-[#E7E2DA] bg-white py-3 px-4 shadow-lg">
            <div className="max-w-2xl mx-auto space-y-3">
              <div className="relative flex items-center">
                <Search className="w-4 h-4 text-[#78716C] absolute left-3" />
                <input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search Malaysian hijabs, khimars, short abayas, Indian Joypuri 3pcs, Maisha 2ps, co-ords..."
                  className="w-full pl-10 pr-10 py-2.5 bg-[#FAF8F5] border border-[#E7E2DA] rounded-full text-xs text-[#1C1917] focus:outline-none focus:border-[#B59461]"
                />
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setIsSearchOpen(false);
                  }}
                  className="absolute right-3 text-[#78716C] hover:text-[#1C1917] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {searchQuery.trim().length > 0 && (
                <div className="bg-[#FAF8F5] border border-[#E7E2DA] rounded-xl p-3 shadow-xs space-y-2">
                  <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-[#78716C] px-1 font-medium">
                    <span>Quick Results ({searchPreviewProducts.length})</span>
                    <span>Click piece to view</span>
                  </div>

                  {searchPreviewProducts.length === 0 ? (
                    <p className="text-xs text-[#78716C] py-2 text-center">
                      No matching modest wear found for &quot;{searchQuery}&quot;
                    </p>
                  ) : (
                    <div className="divide-y divide-[#E7E2DA]">
                      {searchPreviewProducts.map((item) => (
                        <div
                          key={item.id}
                          onClick={() => {
                            onOpenProduct(item);
                            setIsSearchOpen(false);
                          }}
                          className="flex items-center justify-between py-2 px-2 hover:bg-white rounded-lg transition cursor-pointer group"
                        >
                          <div className="flex items-center gap-3">
                            <div className="relative w-10 h-12 rounded border border-[#E7E2DA] overflow-hidden shrink-0">
                              <Image
                                src={item.image}
                                alt={item.name}
                                fill
                                sizes="40px"
                                unoptimized={item.image.startsWith("data:")}
                                className="object-cover"
                              />
                            </div>
                            <div>
                              <p className="font-serif text-xs font-medium text-[#1C1917] group-hover:text-[#9A7B4F] transition">
                                {item.name}
                              </p>
                              <span className="text-[10px] text-[#78716C] uppercase tracking-wider">
                                {item.fabric} • {item.category}
                              </span>
                            </div>
                          </div>
                          <div className="text-right">
                            <span className="font-serif text-xs font-semibold text-[#1C1917] block">
                              ৳ {item.price.toLocaleString()}
                            </span>
                            <span className="text-[10px] text-[#9A7B4F] font-medium group-hover:underline">
                              View Piece →
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Mobile Navigation Drawer */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex bg-black/50 backdrop-blur-xs lg:hidden">
          <div className="w-[85vw] max-w-xs bg-[#FAF8F5] h-full p-5 flex flex-col justify-between border-r border-[#E7E2DA] shadow-2xl overflow-y-auto">
            <div className="space-y-5">
              {/* Drawer Brand Header */}
              <div className="flex items-center justify-between border-b border-[#E7E2DA] pb-4">
                <div className="flex items-center gap-2.5">
                  <img
                    src="/logo.jpg"
                    alt="NR Fashion"
                    className="h-12 w-auto object-contain mix-blend-multiply contrast-125 select-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="w-8 h-8 rounded-full bg-[#EDE8E0] hover:bg-[#E2DBD1] flex items-center justify-center text-[#1C1917] transition cursor-pointer"
                  aria-label="Close menu"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Quick Action Icon Tiles */}
              <div className="grid grid-cols-4 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    onOpenCart();
                  }}
                  className="relative flex flex-col items-center justify-center gap-1 py-2.5 px-1 rounded-xl bg-white border border-[#E7E2DA] hover:border-[#B59461] text-[#1C1917] transition cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4 text-[#9A7B4F]" />
                  <span className="text-[10px] font-medium">Bag</span>
                  {cartCount > 0 && (
                    <span className="absolute top-1.5 right-2 min-w-4 h-4 px-1 rounded-full bg-[#1C1917] text-[#D4AF37] text-[9px] font-bold flex items-center justify-center">
                      {cartCount}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    onOpenWishlist();
                  }}
                  className="relative flex flex-col items-center justify-center gap-1 py-2.5 px-1 rounded-xl bg-white border border-[#E7E2DA] hover:border-[#B59461] text-[#1C1917] transition cursor-pointer"
                >
                  <Heart className="w-4 h-4 text-[#9A7B4F]" />
                  <span className="text-[10px] font-medium">Saved</span>
                  {wishlistCount > 0 && (
                    <span className="absolute top-1.5 right-2 min-w-4 h-4 px-1 rounded-full bg-[#B59461] text-white text-[9px] font-bold flex items-center justify-center">
                      {wishlistCount}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    setIsSearchOpen(true);
                  }}
                  className="flex flex-col items-center justify-center gap-1 py-2.5 px-1 rounded-xl bg-white border border-[#E7E2DA] hover:border-[#B59461] text-[#1C1917] transition cursor-pointer"
                >
                  <Search className="w-4 h-4 text-[#9A7B4F]" />
                  <span className="text-[10px] font-medium">Search</span>
                </button>

                <Link
                  href="/track-order"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex flex-col items-center justify-center gap-1 py-2.5 px-1 rounded-xl bg-white border border-[#E7E2DA] hover:border-[#B59461] text-[#1C1917] transition"
                >
                  <PackageCheck className="w-4 h-4 text-[#9A7B4F]" />
                  <span className="text-[10px] font-medium">Track</span>
                </Link>
              </div>

              {/* Collections with Icons */}
              <div className="space-y-2">
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#78716C] font-semibold px-1">
                  Collections
                </p>
                <div className="space-y-2">
                  {navItems.map((item) => {
                    const matchedMobile = MOBILE_NAV.find((m) => m.cat === item.cat);
                    const Icon = matchedMobile?.icon || Sparkles;
                    const isActive = activeCategory === item.cat;
                    return (
                      <div key={item.cat} className="space-y-1">
                        <button
                          type="button"
                          onClick={() => {
                            setActiveCategory(item.cat);
                            setActiveSubCategory("All");
                            setIsMobileMenuOpen(false);
                          }}
                          className={`w-full flex items-center justify-between gap-3 p-2.5 rounded-xl border transition-all cursor-pointer text-left ${
                            isActive
                              ? "bg-[#1C1917] border-[#1C1917] text-[#FAF8F5] shadow-md"
                              : "bg-white/90 border-[#E7E2DA] text-[#1C1917] hover:border-[#B59461]/70 hover:bg-white"
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                                isActive
                                  ? "bg-[#B59461] text-[#1C1917]"
                                  : "bg-[#FAF8F5] border border-[#E7E2DA] text-[#9A7B4F]"
                              }`}
                            >
                              <Icon className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                              <span className="block text-xs font-semibold tracking-wide truncate">
                                {item.label}
                              </span>
                              <span
                                className={`block text-[10px] truncate ${
                                  isActive ? "text-[#D6CFC5]" : "text-[#78716C]"
                                }`}
                              >
                                {matchedMobile?.subtitle ||
                                  (item.subCategories.length > 0
                                    ? item.subCategories.slice(0, 3).join(", ")
                                    : "Explore collection")}
                              </span>
                            </div>
                          </div>
                          <ChevronRight
                            className={`w-4 h-4 shrink-0 ${
                              isActive ? "text-[#D4AF37]" : "text-[#A8A29E]"
                            }`}
                          />
                        </button>
                        {item.subCategories.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pl-3 pb-1">
                            {item.subCategories.map((sub) => (
                              <button
                                key={sub}
                                type="button"
                                onClick={() => {
                                  setActiveCategory(item.cat);
                                  setActiveSubCategory(sub);
                                  setIsMobileMenuOpen(false);
                                  document
                                    .getElementById("collection")
                                    ?.scrollIntoView({ behavior: "smooth" });
                                }}
                                className="px-2.5 py-1 rounded-full bg-white border border-[#E7E2DA] hover:border-[#B59461] text-[10px] text-[#57534E] hover:text-[#1C1917] cursor-pointer"
                              >
                                {sub}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="space-y-2.5 pt-4 mt-5 border-t border-[#E7E2DA]">
              {onOpenAuth && (
                <button
                  type="button"
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    onOpenAuth();
                  }}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl bg-[#1C1917] text-[#FAF8F5] text-xs transition cursor-pointer"
                >
                  <span className="flex items-center gap-2 font-medium">
                    <User className="w-4 h-4 text-[#D4AF37]" />
                    {customerUser ? `Account · ${customerUser.name}` : "Sign In / Create Account"}
                  </span>
                  <ChevronRight className="w-4 h-4 text-[#D4AF37]" />
                </button>
              )}
              <a
                href={formatBdWhatsAppUrl(supportPhone)}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-white border border-[#E7E2DA] hover:border-[#B59461] text-xs transition"
              >
                <span className="flex items-center gap-2 text-[#57534E] font-medium">
                  <MessageCircle className="w-4 h-4 text-[#9A7B4F]" />
                  WhatsApp Concierge
                </span>
                <span className="text-[#9A7B4F] font-mono font-semibold text-[11px]">
                  {supportPhone}
                </span>
              </a>
              <Link
                href="/admin/login"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-[#D6CFC5] text-xs font-medium text-[#57534E] hover:border-[#1C1917] hover:text-[#1C1917] transition"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Merchant Admin Portal</span>
              </Link>
            </div>
          </div>
          <div className="flex-1" onClick={() => setIsMobileMenuOpen(false)} />
        </div>
      )}

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 inset-x-0 z-40 lg:hidden bg-[#FAF8F5]/95 backdrop-blur-md border-t border-[#E7E2DA] shadow-[0_-6px_24px_rgba(28,25,23,0.08)]"
      >
        <div className="max-w-md mx-auto grid grid-cols-5 h-16 px-1">
          <button
            type="button"
            onClick={() => {
              setActiveCategory("All");
              setActiveSubCategory("All");
              setSearchQuery("");
              setIsSearchOpen(false);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className={`flex flex-col items-center justify-center gap-1 transition cursor-pointer ${
              activeCategory === "All" && !isSearchOpen && !isMobileMenuOpen
                ? "text-[#1C1917]"
                : "text-[#78716C] hover:text-[#1C1917]"
            }`}
          >
            <Home
              className={`w-4.5 h-4.5 ${
                activeCategory === "All" && !isSearchOpen && !isMobileMenuOpen
                  ? "text-[#9A7B4F]"
                  : ""
              }`}
            />
            <span className="text-[10px] font-medium tracking-wide">Home</span>
          </button>

          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(true)}
            className={`flex flex-col items-center justify-center gap-1 transition cursor-pointer ${
              isMobileMenuOpen ? "text-[#1C1917]" : "text-[#78716C] hover:text-[#1C1917]"
            }`}
          >
            <LayoutGrid className={`w-4.5 h-4.5 ${isMobileMenuOpen ? "text-[#9A7B4F]" : ""}`} />
            <span className="text-[10px] font-medium tracking-wide">Menu</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setIsSearchOpen(!isSearchOpen);
              if (!isSearchOpen) {
                window.scrollTo({ top: 0, behavior: "smooth" });
              }
            }}
            className={`flex flex-col items-center justify-center gap-1 transition cursor-pointer ${
              isSearchOpen ? "text-[#1C1917]" : "text-[#78716C] hover:text-[#1C1917]"
            }`}
          >
            <Search className={`w-4.5 h-4.5 ${isSearchOpen ? "text-[#9A7B4F]" : ""}`} />
            <span className="text-[10px] font-medium tracking-wide">Search</span>
          </button>

          <button
            type="button"
            onClick={onOpenWishlist}
            className="relative flex flex-col items-center justify-center gap-1 text-[#78716C] hover:text-[#1C1917] transition cursor-pointer"
          >
            <div className="relative">
              <Heart className="w-4.5 h-4.5" />
              {wishlistCount > 0 && (
                <span className="min-w-4 h-4 px-1 rounded-full bg-[#B59461] text-white text-[9px] font-bold flex items-center justify-center absolute -top-1.5 -right-2.5 shadow-xs">
                  {wishlistCount}
                </span>
              )}
            </div>
            <span className="text-[10px] font-medium tracking-wide">Saved</span>
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            className="relative flex flex-col items-center justify-center gap-1 text-[#1C1917] transition cursor-pointer group"
          >
            <div className="relative px-3 py-1 rounded-full bg-[#1C1917] text-[#D4AF37] group-active:scale-95 transition-transform flex items-center gap-1">
              <ShoppingBag className="w-3.5 h-3.5" />
              <span className="font-mono text-[10px] font-bold text-[#FAF8F5]">{cartCount}</span>
            </div>
            <span className="text-[10px] font-semibold tracking-wide text-[#1C1917]">Bag</span>
          </button>
        </div>
      </nav>
    </>
  );
}
