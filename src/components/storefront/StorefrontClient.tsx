"use client";

import React, { useEffect, useMemo, useState } from "react";
import { ArrowRight, CheckCircle2, ShieldCheck, ShoppingBag, Sparkles, Star } from "lucide-react";
import {
  calculateCartComboDiscount,
  CartItem,
  CUSTOMER_REVIEWS,
  CustomCategoryItem,
  DEFAULT_COUPONS,
  DEFAULT_CUSTOM_CATEGORIES,
  DEFAULT_STORE_PRODUCTS,
  findProductBySlug,
  formatBdWhatsAppUrl,
  getProductSlug,
  MASTER_DEPARTMENTS,
  ProductReview,
  PromoBannerItem,
  resolveProductPricing,
  StoreCoupon,
  StoreProduct,
} from "@/lib/storeData";
import { FacebookPixel, trackFbEvent } from "@/components/storefront/FacebookPixel";
import { PromoBannersSection } from "@/components/storefront/PromoBannersSection";
import { StoreHeader } from "@/components/storefront/StoreHeader";
import { HeroSection } from "@/components/storefront/HeroSection";
import { ProductCard } from "@/components/storefront/ProductCard";
import { ProductModal } from "@/components/storefront/ProductModal";
import { CartDrawer, WishlistDrawer } from "@/components/storefront/StoreDrawers";
import { CheckoutModal, OrderConfirmedModal } from "@/components/storefront/CheckoutModals";
import { StoreFooter } from "@/components/storefront/StoreFooter";
import { HijabAtelierSection } from "@/components/storefront/HijabAtelierSection";
import { HijabVideoSection } from "@/components/storefront/HijabVideoSection";
import { HijabSpotlightFilter } from "@/components/storefront/HijabCollectionModal";
import { HijabDetailModal } from "@/components/storefront/HijabDetailModal";
import {
  AuthAccountModal,
  CustomerOrderSummary,
  CustomerUser,
} from "@/components/storefront/AuthAccountModal";

const isHijabOrEssential = (p: StoreProduct) =>
  p.category === "Hijabs" ||
  p.category === "Hijab" ||
  p.category === "Essentials" ||
  p.category === "Inner Slip" ||
  p.category === "Undercaps" ||
  p.category === "Accessories";

interface StorefrontClientProps {
  initialProductSlug?: string;
  initialProducts?: StoreProduct[];
}

export default function StorefrontClient({
  initialProductSlug,
  initialProducts,
}: StorefrontClientProps = {}) {
  const [products, setProducts] = useState<StoreProduct[]>(
    initialProducts && initialProducts.length > 0 ? initialProducts : DEFAULT_STORE_PRODUCTS
  );
  const [coupons, setCoupons] = useState<StoreCoupon[]>(DEFAULT_COUPONS);
  const [deliveryInside, setDeliveryInside] = useState<number>(80);
  const [deliveryOutside, setDeliveryOutside] = useState<number>(150);
  const [supportPhone, setSupportPhone] = useState<string>("+880 1679-352270");
  const [whatsappNumber, setWhatsappNumber] = useState<string>("+880 1679-352270");
  const [facebookPixelId, setFacebookPixelId] = useState<string>("");
  const [customCategories, setCustomCategories] = useState<CustomCategoryItem[]>(
    DEFAULT_CUSTOM_CATEGORIES
  );
  const [promoBanners, setPromoBanners] = useState<PromoBannerItem[]>([]);
  const [heroVideoUrl, setHeroVideoUrl] = useState<string>("/videos/hijab-lookbook.mp4");
  const [storeName, setStoreName] = useState<string>("NR Fashion");
  const [storeLogoUrl, setStoreLogoUrl] = useState<string>("/logo.jpg");
  const [announcementText, setAnnouncementText] = useState<string>(
    "Complimentary Nationwide Delivery Over ৳5,000"
  );
  const [freeDeliveryMin, setFreeDeliveryMin] = useState<number>(5000);
  const [heroBadge, setHeroBadge] = useState<string>("Spring / Eid 2026 Collection");
  const [heroTitle, setHeroTitle] = useState<string>("Modest Elegance &");
  const [heroHighlight, setHeroHighlight] = useState<string>("Designer Collections.");
  const [heroDescription, setHeroDescription] = useState<string>(
    "Explore authentic Malaysian readymade hijabs, full-coverage slab cotton khimars, exquisite Indian 3-pieces, Joypuri print suits, and trending co-ord sets."
  );
  const [heroPosterUrl, setHeroPosterUrl] = useState<string>("/videos/hijab-lookbook-poster.jpg");
  const [heroOfferImage1, setHeroOfferImage1] = useState<string>("/products/indian-joypuri-221.jpg");
  const [heroOfferImage2, setHeroOfferImage2] = useState<string>("/products/hijab-102.jpg");
  const [productReviews, setProductReviews] = useState<ProductReview[]>([]);
  const [showProductReviews, setShowProductReviews] = useState<boolean>(true);

  // Navigation & Filters
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [activeSubCategory, setActiveSubCategory] = useState<string>("All");
  const [showAllItems, setShowAllItems] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<"featured" | "low-high" | "high-low">("featured");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [hijabModalFilter, setHijabModalFilter] = useState<HijabSpotlightFilter | null>(null);

  // Wishlist & Card Color Selection
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [isWishlistOpen, setIsWishlistOpen] = useState<boolean>(false);
  const [cardColors, setCardColors] = useState<Record<string, string>>({});

  // Product Detail Modal
  const [selectedProduct, setSelectedProduct] = useState<StoreProduct | null>(null);
  const [selColor, setSelColor] = useState<string>("");
  const [selSize, setSelSize] = useState<string>("");
  const [selLength, setSelLength] = useState<string>("");
  const [selQty, setSelQty] = useState<number>(1);
  const [selTailoring, setSelTailoring] = useState<string>("");
  const [showFitGuide, setShowFitGuide] = useState<boolean>(false);

  // Cart & Promo
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [promoInput, setPromoInput] = useState<string>("");
  const [appliedCoupon, setAppliedCoupon] = useState<StoreCoupon | null>(null);
  const [promoError, setPromoError] = useState<string>("");

  // Checkout & Order Receipt
  const [isCheckoutOpen, setIsCheckoutOpen] = useState<boolean>(false);
  const [custName, setCustName] = useState<string>("");
  const [custPhone, setCustPhone] = useState<string>("");
  const [custAddress, setCustAddress] = useState<string>("");
  const [custCity, setCustCity] = useState<"Inside Dhaka" | "Outside Dhaka">("Inside Dhaka");
  const [paymentMethod, setPaymentMethod] = useState<"Cash on Delivery" | "bKash" | "Nagad">(
    "Cash on Delivery"
  );
  const [trxId, setTrxId] = useState<string>("");
  const [advanceAmount, setAdvanceAmount] = useState<string>("0");
  const [orderNotes, setOrderNotes] = useState<string>("");
  const [isSubmittingOrder, setIsSubmittingOrder] = useState<boolean>(false);
  const [confirmedOrder, setConfirmedOrder] = useState<{
    id: string;
    customerName: string;
    phone: string;
    total: number;
    codDue: number;
    itemsSummary: string;
  } | null>(null);

  const [toast, setToast] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  // Optional Customer Account (Guest Checkout remains always available)
  const [customerUser, setCustomerUser] = useState<CustomerUser | null>(null);
  const [customerOrders, setCustomerOrders] = useState<CustomerOrderSummary[]>([]);
  const [isAuthOpen, setIsAuthOpen] = useState<boolean>(false);

  const refreshCustomerSession = async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setCustomerUser(data.user || null);
        setCustomerOrders(Array.isArray(data.orders) ? data.orders : []);
        if (data.user) {
          setCustName((prev) => prev || data.user.name || "");
          setCustPhone((prev) => prev || data.user.phone || "");
          setCustAddress((prev) => prev || data.user.address || "");
          if (data.user.city === "Outside Dhaka" || data.user.city === "Inside Dhaka") {
            setCustCity(data.user.city);
          }
        }
      }
    } catch {}
  };

  // Sync live catalog, coupons & settings from MySQL (with localStorage cart & wishlist)
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/store", { cache: "no-store" });
        if (res.ok && !cancelled) {
          const data = await res.json();
          if (Array.isArray(data.products) && data.products.length > 0) {
            setProducts(data.products);
          }
          if (Array.isArray(data.coupons)) {
            setCoupons(data.coupons);
          }
          if (Array.isArray(data.reviews)) {
            setProductReviews(data.reviews);
          }
          if (data.settings) {
            setDeliveryInside(Number(data.settings.deliveryInside) || 80);
            setDeliveryOutside(Number(data.settings.deliveryOutside) || 150);
            if (data.settings.supportPhone) setSupportPhone(data.settings.supportPhone);
            if (data.settings.whatsappNumber) setWhatsappNumber(data.settings.whatsappNumber);
            if (data.settings.facebookPixelId) setFacebookPixelId(data.settings.facebookPixelId);
            if (Array.isArray(data.settings.customCategories) && data.settings.customCategories.length > 0) {
              setCustomCategories(data.settings.customCategories);
            }
            if (Array.isArray(data.settings.promoBanners)) {
              setPromoBanners(data.settings.promoBanners);
            }
            if (data.settings.heroVideoUrl) setHeroVideoUrl(data.settings.heroVideoUrl);
            if (data.settings.storeName) setStoreName(data.settings.storeName);
            if (data.settings.storeLogoUrl) setStoreLogoUrl(data.settings.storeLogoUrl);
            if (data.settings.announcementText) setAnnouncementText(data.settings.announcementText);
            if (data.settings.freeDeliveryThreshold) setFreeDeliveryMin(Number(data.settings.freeDeliveryThreshold) || 5000);
            if (data.settings.heroBadge) setHeroBadge(data.settings.heroBadge);
            if (data.settings.heroTitle) setHeroTitle(data.settings.heroTitle);
            if (data.settings.heroHighlight) setHeroHighlight(data.settings.heroHighlight);
            if (data.settings.heroDescription) setHeroDescription(data.settings.heroDescription);
            if (data.settings.heroPosterUrl) setHeroPosterUrl(data.settings.heroPosterUrl);
            if (data.settings.heroOfferImage1) setHeroOfferImage1(data.settings.heroOfferImage1);
            if (data.settings.heroOfferImage2) setHeroOfferImage2(data.settings.heroOfferImage2);
            if (typeof data.settings.showProductReviews === "boolean") {
              setShowProductReviews(data.settings.showProductReviews);
            }
          }
        }
      } catch {} finally {
      setIsSubmittingOrder(false);
    }

      try {
        const savedCart = localStorage.getItem("nr_customer_cart");
        if (savedCart && !cancelled) {
          const parsedCart = JSON.parse(savedCart);
          if (Array.isArray(parsedCart)) setCart(parsedCart);
        }
        const savedWish = localStorage.getItem("nr_customer_wishlist");
        if (savedWish && !cancelled) {
          const parsedWish = JSON.parse(savedWish);
          if (Array.isArray(parsedWish)) setWishlistIds(parsedWish);
        }
      } catch {} finally {
      setIsSubmittingOrder(false);
    }
      if (!cancelled) {
        await refreshCustomerSession();
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("nr_customer_cart", JSON.stringify(cart));
    } catch {} finally {
      setIsSubmittingOrder(false);
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem("nr_customer_wishlist", JSON.stringify(wishlistIds));
    } catch {} finally {
      setIsSubmittingOrder(false);
    }
  }, [wishlistIds]);

  const toggleWishlist = (id: string, name: string) => {
    setWishlistIds((prev) => {
      const exists = prev.includes(id);
      showToast(exists ? `Removed "${name}" from Wishlist` : `Saved "${name}" to Wishlist`);
      return exists ? prev.filter((x) => x !== id) : [...prev, id];
    });
  };

  const hijabAtelierProducts = useMemo(
    () => products.filter(isHijabOrEssential),
    [products]
  );

  const filteredProducts = useMemo(() => {
    const term = searchQuery.toLowerCase().trim();
    const list = products.filter((p) => {
      // Keep Signature Collection focused on Apparel/Khimars/Abayas/3-Piece when not searching
      if (!term && activeCategory === "All" && isHijabOrEssential(p)) {
        return false;
      }

      let catOk = activeCategory === "All";
      if (!catOk) {
        if (activeCategory === "Hijabs") {
          catOk = p.category === "Hijabs" || p.category === "Hijab";
        } else if (activeCategory === "Khimars") {
          catOk = p.category === "Khimars" || p.category === "Khimar";
        } else if (activeCategory === "Abaya & Koti") {
          catOk = p.category === "Abaya & Koti" || p.category === "Abaya";
        } else if (activeCategory === "3-Piece & Co-ord") {
          catOk = p.category === "3-Piece & Co-ord";
        } else if (activeCategory === "Essentials") {
          catOk =
            p.category === "Essentials" ||
            p.category === "Inner Slip" ||
            p.category === "Undercaps" ||
            p.category === "Accessories";
        } else {
          catOk = p.category === activeCategory;
        }
      }

      let subOk = activeSubCategory === "All";
      if (!subOk && p.subCategory) {
        subOk = p.subCategory.toLowerCase() === activeSubCategory.toLowerCase();
      }

      const searchOk =
        !term ||
        p.name.toLowerCase().includes(term) ||
        p.fabric.toLowerCase().includes(term) ||
        p.category.toLowerCase().includes(term) ||
        (p.subCategory && p.subCategory.toLowerCase().includes(term));

      return catOk && subOk && searchOk;
    });
    if (sortBy === "low-high") return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === "high-low") return [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [products, activeCategory, activeSubCategory, searchQuery, sortBy]);

  const displayedProducts = useMemo(() => {
    if (activeCategory === "All" && !showAllItems && !searchQuery.trim()) {
      return filteredProducts.slice(0, 8);
    }
    return filteredProducts;
  }, [filteredProducts, activeCategory, showAllItems, searchQuery]);

  const openProductModal = (
    prod: StoreProduct,
    preferredLength?: string,
    preferredColor?: string,
    skipHistoryPush = false
  ) => {
    setSelectedProduct(prod);
    setSelColor(preferredColor || cardColors[prod.id] || prod.colors[0]?.name || "Noir Black");
    setSelSize(prod.sizes[0] || "M");
    setSelLength(
      preferredLength && prod.lengths?.includes(preferredLength)
        ? preferredLength
        : prod.lengths?.[0] || ""
    );
    setSelQty(1);
    setSelTailoring("");
    setShowFitGuide(false);
    if (!skipHistoryPush && typeof window !== "undefined") {
      const targetPath = `/product/${getProductSlug(prod)}`;
      if (window.location.pathname !== targetPath) {
        window.history.pushState({ productId: prod.id }, "", targetPath);
      }
      document.title = `${prod.name} | ${storeName}`;
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const closeProductModal = () => {
    setSelectedProduct(null);
    if (typeof window !== "undefined") {
      if (window.location.pathname.startsWith("/product/")) {
        window.history.pushState(null, "", "/");
      }
      document.title = `${storeName} | Modest Wear, Hijabs & Designer 3-Pieces`;
    }
  };

  // Auto-open product if visiting /product/[slug] directly
  useEffect(() => {
    if (!initialProductSlug || products.length === 0) return;
    const matched = findProductBySlug(products, initialProductSlug);
    if (matched && selectedProduct?.id !== matched.id) {
      openProductModal(matched, undefined, undefined, true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialProductSlug, products]);

  // Sync browser Back/Forward navigation with product modal
  useEffect(() => {
    if (typeof window === "undefined") return;
    const onPopState = () => {
      const path = window.location.pathname;
      if (path.startsWith("/product/")) {
        const slug = path.replace(/^\/product\//, "").replace(/\/$/, "");
        const matched = findProductBySlug(products, slug);
        if (matched) {
          openProductModal(matched, undefined, undefined, true);
          return;
        }
      }
      setSelectedProduct(null);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [products]);

  const addSingleProductToCart = (
    prod: StoreProduct,
    openCheckoutDirectly: boolean,
    preferredColor?: string
  ) => {
    if (prod.stock <= 0) {
      showToast(`"${prod.name}" is currently out of stock`);
      return;
    }
    const existingQty = cart
      .filter((i) => i.productId === prod.id)
      .reduce((sum, i) => sum + i.quantity, 0);
    if (existingQty + 1 > prod.stock) {
      showToast(`Only ${prod.stock} pcs available in stock`);
      return;
    }
    const chosenColor =
      preferredColor || cardColors[prod.id] || prod.colors[0]?.name || "Noir Black";
    const chosenSize = prod.sizes[0] || "Free Size";
    const chosenLength = prod.lengths?.[0] || "";
    const unitPrice = resolveProductPricing(prod, chosenColor, chosenSize).finalPrice;
    const cartId = `${prod.id}-${chosenColor}-${chosenSize}-${chosenLength}-`;

    setCart((prev) => {
      const existing = prev.find((i) => i.cartId === cartId);
      if (existing) {
        return prev.map((i) =>
          i.cartId === cartId ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [
        ...prev,
        {
          cartId,
          productId: prod.id,
          name: prod.name,
          image: prod.colors.find((c) => c.name === chosenColor)?.image || prod.image,
          color: chosenColor,
          size: chosenSize,
          length: chosenLength || undefined,
          quantity: 1,
          price: unitPrice,
          comboOffer: prod.comboOffer,
        },
      ];
    });

    trackFbEvent("AddToCart", {
      content_ids: [prod.id],
      content_name: prod.name,
      value: unitPrice,
      currency: "BDT",
    });

    if (openCheckoutDirectly) {
      setIsCartOpen(false);
      setIsCheckoutOpen(true);
    } else {
      setIsCartOpen(true);
      showToast(`Added "${prod.name}" to your bag`);
    }
  };

  const handleBuyNowFromModal = () => {
    if (!selectedProduct) return;
    if (selectedProduct.stock <= 0) {
      showToast(`"${selectedProduct.name}" is currently out of stock`);
      return;
    }
    const existingQtyForProduct = cart
      .filter((i) => i.productId === selectedProduct.id)
      .reduce((sum, i) => sum + i.quantity, 0);
    if (existingQtyForProduct + selQty > selectedProduct.stock) {
      showToast(`Only ${selectedProduct.stock} pcs available in stock`);
      return;
    }
    const unitPrice = resolveProductPricing(selectedProduct, selColor, selSize).finalPrice;
    const cartId = `${selectedProduct.id}-${selColor}-${selSize}-${selLength}-${selTailoring}`;
    setCart((prev) => {
      const existing = prev.find((i) => i.cartId === cartId);
      if (existing) {
        return prev.map((i) =>
          i.cartId === cartId ? { ...i, quantity: i.quantity + selQty } : i
        );
      }
      return [
        ...prev,
        {
          cartId,
          productId: selectedProduct.id,
          name: selectedProduct.name,
          image: selectedProduct.colors.find((c) => c.name === selColor)?.image || selectedProduct.image,
          color: selColor,
          size: selSize,
          length: selLength || undefined,
          quantity: selQty,
          price: unitPrice,
          tailoringNote: selTailoring.trim() || undefined,
          comboOffer: selectedProduct.comboOffer,
        },
      ];
    });
    trackFbEvent("InitiateCheckout", {
      value: unitPrice * selQty,
      currency: "BDT",
      num_items: selQty,
    });
    setSelectedProduct(null);
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  const handleAddToBag = () => {
    if (!selectedProduct) return;
    if (selectedProduct.stock <= 0) {
      showToast(`"${selectedProduct.name}" is currently out of stock`);
      return;
    }
    const existingQtyForProduct = cart
      .filter((i) => i.productId === selectedProduct.id)
      .reduce((sum, i) => sum + i.quantity, 0);
    if (existingQtyForProduct + selQty > selectedProduct.stock) {
      showToast(`Only ${selectedProduct.stock} pcs available in stock`);
      return;
    }
    const unitPrice = resolveProductPricing(selectedProduct, selColor, selSize).finalPrice;
    const cartId = `${selectedProduct.id}-${selColor}-${selSize}-${selLength}-${selTailoring}`;
    setCart((prev) => {
      const existing = prev.find((i) => i.cartId === cartId);
      if (existing) {
        return prev.map((i) =>
          i.cartId === cartId ? { ...i, quantity: i.quantity + selQty } : i
        );
      }
      return [
        ...prev,
        {
          cartId,
          productId: selectedProduct.id,
          name: selectedProduct.name,
          image: selectedProduct.colors.find((c) => c.name === selColor)?.image || selectedProduct.image,
          color: selColor,
          size: selSize,
          length: selLength || undefined,
          quantity: selQty,
          price: unitPrice,
          tailoringNote: selTailoring.trim() || undefined,
          comboOffer: selectedProduct.comboOffer,
        },
      ];
    });
    trackFbEvent("AddToCart", {
      content_ids: [selectedProduct.id],
      content_name: selectedProduct.name,
      value: unitPrice * selQty,
      currency: "BDT",
    });
    setSelectedProduct(null);
    setIsCartOpen(true);
    showToast(`Added "${selectedProduct.name}" to your bag`);
  };

  const cartCount = cart.reduce((s, i) => s + i.quantity, 0);
  const cartSubtotal = cart.reduce((s, i) => s + i.price * i.quantity, 0);
  const { totalDiscount: comboDiscount } = calculateCartComboDiscount(cart);
  const couponDiscountAmount =
    appliedCoupon && cartSubtotal >= appliedCoupon.minOrder
      ? Math.round((cartSubtotal * appliedCoupon.discountPercent) / 100)
      : 0;
  const discountAmount = couponDiscountAmount + comboDiscount;
  const netSubtotal = Math.max(0, cartSubtotal - discountAmount);
  const freeDeliveryThreshold = freeDeliveryMin;
  const deliveryFee =
    netSubtotal >= freeDeliveryThreshold
      ? 0
      : custCity === "Inside Dhaka"
      ? deliveryInside
      : deliveryOutside;
  const grandTotal = netSubtotal + deliveryFee;

  const handleApplyPromo = (overrideCode?: string) => {
    setPromoError("");
    const code = (overrideCode ?? promoInput).trim().toUpperCase();
    if (!code) return;
    const match = coupons.find((c) => c.code.toUpperCase() === code && c.status === "Active");
    if (!match) {
      setPromoError("Invalid or expired promo code.");
      setAppliedCoupon(null);
      return;
    }
    if (cartSubtotal < match.minOrder) {
      setPromoError(`Minimum order ৳${match.minOrder.toLocaleString()} required for ${match.code}.`);
      setAppliedCoupon(null);
      return;
    }
    setAppliedCoupon(match);
    showToast(`Applied ${match.discountPercent}% discount (${match.code})!`);
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmittingOrder) return;
    if (!custName.trim() || !custPhone.trim() || !custAddress.trim() || cart.length === 0) {
      showToast("Please fill all delivery details");
      return;
    }
    const cleanBdPhone = custPhone.replace(/[\s-]/g, "");
    if (!/^01[3-9]\d{8}$/.test(cleanBdPhone)) {
      showToast("Please enter a valid 11-digit BD mobile number (013–019)");
      return;
    }
    setIsSubmittingOrder(true);

    const orderId = `ORD-${Math.floor(1000 + Math.random() * 9000)}`;
    const advPaid =
      paymentMethod === "Cash on Delivery" ? 0 : Math.max(0, Number(advanceAmount) || 0);
    const firstItem = cart[0];
    const totalQty = cart.reduce((s, i) => s + i.quantity, 0);
    const itemSummary =
      cart.length === 1 ? firstItem.name : `${firstItem.name} (+${cart.length - 1} more)`;
    const variantSummary =
      cart.length === 1
        ? `Size: ${firstItem.size}${firstItem.length ? ` • Length: ${firstItem.length}` : ""} • ${firstItem.color}`
        : cart
            .map((c) => `${c.name} (${c.size}${c.length ? `/${c.length}` : ""}, ${c.color} ×${c.quantity})`)
            .join(" | ");
    const combinedTailoring = cart
      .filter((c) => c.tailoringNote)
      .map((c) => `${c.name}: ${c.tailoringNote}`)
      .join(" | ");
    const orderDateLabel =
      "Today, " + new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    const lineItemsPayload = cart.map((c) => {
      const prodObj = products.find((p) => p.id === c.productId);
      const colObj = prodObj?.colors.find((col) => col.name === c.color);
      return {
        productId: c.productId,
        name: c.name,
        color: c.color,
        colorHex: colObj?.hex,
        image: c.image || colObj?.image || prodObj?.image,
        size: c.size,
        length: c.length,
        quantity: c.quantity,
        price: c.price,
      };
    });

    try {
      await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId,
          customerName: custName.trim(),
          phone: custPhone.trim(),
          address: custAddress.trim(),
          city: custCity,
          item: itemSummary,
          variant: variantSummary,
          quantity: totalQty,
          lineItems: lineItemsPayload,
          tailoringNote: combinedTailoring || undefined,
          price: netSubtotal,
          deliveryCharge: deliveryFee,
          advancePaid: advPaid,
          paymentMethod,
          trxId: trxId.trim() || undefined,
          customerNotes: orderNotes.trim() || (appliedCoupon ? `Promo: ${appliedCoupon.code}` : undefined),
          date: orderDateLabel,
        }),
      });
    } catch {} finally {
      setIsSubmittingOrder(false);
    }

    // Optimistically update local product stock
    const deductMap: Record<string, number> = {};
    cart.forEach((c) => {
      deductMap[c.productId] = (deductMap[c.productId] || 0) + c.quantity;
    });
    setProducts((prev) =>
      prev.map((p) => {
        const sub = deductMap[p.id] || 0;
        if (sub > 0) {
          const nextStock = Math.max(0, p.stock - sub);
          return {
            ...p,
            stock: nextStock,
            status: nextStock === 0 ? "Out of Stock" : nextStock <= 15 ? "Low Stock" : "In Stock",
          };
        }
        return p;
      })
    );

    setConfirmedOrder({
      id: orderId,
      customerName: custName.trim(),
      phone: custPhone.trim(),
      total: grandTotal,
      codDue: Math.max(0, grandTotal - advPaid),
      itemsSummary: itemSummary,
    });
    setCart([]);
    setAppliedCoupon(null);
    setPromoInput("");
    setIsCheckoutOpen(false);
    setIsCartOpen(false);
    if (customerUser) {
      refreshCustomerSession();
    }
  };

  const wishlistProducts = products.filter((p) => wishlistIds.includes(p.id));

  const searchPreviewProducts = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase().trim();
    return products
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.fabric.toLowerCase().includes(q)
      )
      .slice(0, 5);
  }, [searchQuery, products]);

  const copyPromoCode = (code: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(code);
      showToast(`Promo Code ${code} Copied!`);
    } else {
      showToast(`Use code: ${code}`);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#1C1917] font-sans selection:bg-[#C5A880] selection:text-white overflow-x-clip pb-20 lg:pb-0">
      <FacebookPixel pixelId={facebookPixelId} />
      {toast && (
        <div className="fixed bottom-20 lg:bottom-5 right-4 lg:right-5 z-[70] px-4 py-2.5 rounded-xl bg-[#1C1917] text-[#FAF8F5] border border-[#C5A880]/40 text-xs font-medium shadow-2xl flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#C5A880] shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      <StoreHeader
        supportPhone={whatsappNumber || supportPhone}
        cartCount={cartCount}
        wishlistCount={wishlistIds.length}
        activeCategory={activeCategory}
        customCategories={customCategories}
        storeName={storeName}
        storeLogoUrl={storeLogoUrl}
        announcementText={announcementText}
        setActiveCategory={(cat) => {
          if (selectedProduct) {
            closeProductModal();
          }
          setActiveCategory(cat);
          setTimeout(() => {
            if (cat === "All") {
              document.getElementById("new-arrivals")?.scrollIntoView({ behavior: "smooth" });
            } else {
              document.getElementById("collection")?.scrollIntoView({ behavior: "smooth" });
            }
          }, 60);
        }}
        setActiveSubCategory={setActiveSubCategory}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        isSearchOpen={isSearchOpen}
        setIsSearchOpen={setIsSearchOpen}
        searchPreviewProducts={searchPreviewProducts}
        isMobileMenuOpen={isMobileMenuOpen}
        setIsMobileMenuOpen={setIsMobileMenuOpen}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenWishlist={() => setIsWishlistOpen(true)}
        onOpenProduct={(item) => openProductModal(item)}
        onCopyPromo={copyPromoCode}
        customerUser={customerUser}
        onOpenAuth={() => setIsAuthOpen(true)}
      />

      {selectedProduct ? (
        isHijabOrEssential(selectedProduct) ? (
          <HijabDetailModal
            product={selectedProduct}
            supportPhone={supportPhone}
            deliveryInside={deliveryInside}
            deliveryOutside={deliveryOutside}
            freeDeliveryThreshold={freeDeliveryThreshold}
            isSaved={wishlistIds.includes(selectedProduct.id)}
            wearWithProducts={hijabAtelierProducts
              .filter((item) => item.id !== selectedProduct.id)
              .slice(0, 4)}
            selColor={selColor}
            setSelColor={setSelColor}
            selSize={selSize}
            setSelSize={setSelSize}
            selQty={selQty}
            setSelQty={setSelQty}
            onClose={closeProductModal}
            onAddToBag={handleAddToBag}
            onBuyNow={handleBuyNowFromModal}
            onToggleWishlist={() => toggleWishlist(selectedProduct.id, selectedProduct.name)}
            onSelectProduct={(item) => openProductModal(item)}
            reviews={productReviews}
            showReviews={showProductReviews}
            defaultReviewerName={customerUser?.name || ""}
            onReviewAdded={(rev) => {
              setProductReviews((prev) => [rev, ...prev]);
              showToast("Thank you! Your review has been posted.");
            }}
          />
        ) : (
          <ProductModal
            product={selectedProduct}
            supportPhone={supportPhone}
            similarProducts={products
              .filter(
                (item) =>
                  item.id !== selectedProduct.id &&
                  item.category === selectedProduct.category
              )
              .slice(0, 4)}
            selColor={selColor}
            setSelColor={setSelColor}
            selSize={selSize}
            setSelSize={setSelSize}
            selLength={selLength}
            setSelLength={setSelLength}
            selQty={selQty}
            setSelQty={setSelQty}
            selTailoring={selTailoring}
            setSelTailoring={setSelTailoring}
            showFitGuide={showFitGuide}
            setShowFitGuide={setShowFitGuide}
            onClose={closeProductModal}
            onAddToBag={handleAddToBag}
            onBuyNow={handleBuyNowFromModal}
            onSelectProduct={(sim) => openProductModal(sim)}
            reviews={productReviews}
            showReviews={showProductReviews}
            defaultReviewerName={customerUser?.name || ""}
            onReviewAdded={(rev) => {
              setProductReviews((prev) => [rev, ...prev]);
              showToast("Thank you! Your review has been posted.");
            }}
          />
        )
      ) : (
      <>
      <HeroSection
        heroVideoUrl={heroVideoUrl}
        heroPosterUrl={heroPosterUrl}
        heroOfferImage1={heroOfferImage1}
        heroOfferImage2={heroOfferImage2}
        heroBadge={heroBadge}
        heroTitle={heroTitle}
        heroHighlight={heroHighlight}
        heroDescription={heroDescription}
        onExploreHijabs={() => {
          document.getElementById("hijab-atelier")?.scrollIntoView({ behavior: "smooth" });
        }}
      />

      <PromoBannersSection
        banners={promoBanners}
        onBannerClick={(linkUrl) => {
          if (linkUrl && linkUrl.startsWith("http")) {
            window.open(linkUrl, "_blank", "noreferrer");
          } else if (linkUrl && linkUrl !== "#collection") {
            const matchedCat = customCategories.find(
              (c) => c.name.toLowerCase() === linkUrl.toLowerCase()
            );
            if (matchedCat) {
              setActiveCategory(matchedCat.name);
              setActiveSubCategory("All");
            }
            document.getElementById("collection")?.scrollIntoView({ behavior: "smooth" });
          } else {
            document.getElementById("collection")?.scrollIntoView({ behavior: "smooth" });
          }
        }}
      />

      {/* NEW ARRIVALS SECTION — AUTOMATICALLY SHOWS NEWEST PRODUCTS FIRST */}
      {products.length > 0 && (
        <section
          id="new-arrivals"
          className="border-y border-[#E7E2DA] bg-gradient-to-b from-[#FAF8F5] via-white to-[#FAF8F5]"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E7E2DA] pb-5">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200/80 text-[10px] uppercase tracking-[0.22em] text-[#9A7B4F] font-semibold">
                  <Sparkles className="w-3 h-3 text-[#B59461]" />
                  <span>Just Landed • Latest Drops</span>
                </div>
                <div className="flex flex-wrap items-baseline gap-2.5">
                  <h2 className="font-serif text-2xl sm:text-3xl font-normal text-[#1C1917]">
                    New Arrivals
                  </h2>
                  <span className="text-xs text-[#78716C] font-medium">
                    (নতুন কালেকশন)
                  </span>
                </div>
                <p className="text-xs text-[#57534E]">
                  সর্বশেষ যুক্ত হওয়া নতুন ডিজাইনগুলো সবার আগে এখানে দেখুন।
                </p>
              </div>

              <a
                href="#collection"
                className="inline-flex items-center gap-2 self-start sm:self-auto px-5 py-2.5 rounded-full bg-[#1C1917] hover:bg-black text-[#FAF8F5] text-[11px] uppercase tracking-[0.16em] font-semibold transition shadow-xs"
              >
                <span>View All Collection</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {products.slice(0, 8).map((p) => {
                const revs = showProductReviews
                  ? productReviews.filter((r) => r.productId === p.id && r.isApproved)
                  : [];
                const avg =
                  revs.length > 0
                    ? revs.reduce((s, r) => s + r.rating, 0) / revs.length
                    : 0;
                return (
                  <div key={`new-${p.id}`} className="relative">
                    <span className="pointer-events-none absolute top-2.5 left-2.5 z-10 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-[#1C1917] to-[#9A7B4F] text-[#FAF8F5] text-[9px] uppercase tracking-[0.18em] font-bold shadow-sm">
                      NEW
                    </span>
                    <ProductCard
                      product={p}
                      isSaved={wishlistIds.includes(p.id)}
                      selectedColorName={cardColors[p.id]}
                      onSelectColor={(colorName) =>
                        setCardColors((prev) => ({ ...prev, [p.id]: colorName }))
                      }
                      onToggleWishlist={() => toggleWishlist(p.id, p.name)}
                      onOpenModal={() => openProductModal(p)}
                      onQuickAdd={() => addSingleProductToCart(p, false)}
                      reviewCount={revs.length}
                      averageRating={avg}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* CURATED COLLECTION GRID */}
      <section id="collection" className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E7E2DA] pb-5">
          <div>
            <span className="text-[10px] uppercase tracking-[0.25em] text-[#9A7B4F] font-semibold">
              Curated Catalog ({filteredProducts.length} Pieces)
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-normal text-[#1C1917] mt-1">
              The Signature Collection
            </h2>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full">
              {["All", ...customCategories.map((c) => c.name)].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setActiveCategory(cat);
                    setActiveSubCategory("All");
                  }}
                  className={`px-3.5 py-1.5 rounded-full text-xs transition shrink-0 cursor-pointer ${
                    activeCategory === cat
                      ? "bg-[#1C1917] text-[#FAF8F5] font-medium shadow-xs"
                      : "bg-white text-[#57534E] border border-[#E7E2DA] hover:border-[#1C1917] hover:text-[#1C1917]"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {(() => {
              const activeCatObj = customCategories.find((c) => c.name === activeCategory);
              const subList = activeCatObj?.subCategories || [];
              if (activeCategory === "All" || subList.length === 0) return null;
              return (
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setActiveSubCategory("All")}
                    className={`px-3 py-1 rounded-full text-[11px] transition cursor-pointer ${
                      activeSubCategory === "All"
                        ? "bg-[#9A7B4F] text-white font-medium"
                        : "bg-[#FAF8F5] text-[#57534E] border border-[#E7E2DA] hover:border-[#9A7B4F]"
                    }`}
                  >
                    All {activeCategory}
                  </button>
                  {subList.map((sub) => (
                    <button
                      key={sub}
                      type="button"
                      onClick={() => setActiveSubCategory(sub)}
                      className={`px-3 py-1 rounded-full text-[11px] transition cursor-pointer ${
                        activeSubCategory === sub
                          ? "bg-[#9A7B4F] text-white font-medium"
                          : "bg-[#FAF8F5] text-[#57534E] border border-[#E7E2DA] hover:border-[#9A7B4F]"
                      }`}
                    >
                      {sub}
                    </button>
                  ))}
                </div>
              );
            })()}

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="px-3 py-1.5 rounded-full bg-white border border-[#E7E2DA] text-xs text-[#44403C] focus:outline-none focus:border-[#B59461] cursor-pointer"
            >
              <option value="featured">Sort: Featured</option>
              <option value="low-high">Price: Low to High</option>
              <option value="high-low">Price: High to Low</option>
            </select>
          </div>
        </div>

        {activeCategory !== "All" && (
          <div className="flex items-center gap-2 overflow-x-auto pb-2 pt-1 border-b border-[#F0ECE4]">
            <span className="text-[10px] uppercase tracking-wider text-[#9A7B4F] font-semibold shrink-0 pr-1">
              Filter By Type:
            </span>
            <button
              type="button"
              onClick={() => setActiveSubCategory("All")}
              className={`px-3 py-1 rounded-full text-[11px] transition shrink-0 cursor-pointer ${
                activeSubCategory === "All"
                  ? "bg-[#B59461] text-white font-medium shadow-xs"
                  : "bg-[#F3EFE9] text-[#57534E] hover:bg-[#EBE5DC]"
              }`}
            >
              All {activeCategory}
            </button>
            {MASTER_DEPARTMENTS.find((d) => d.name === activeCategory)?.subItems.map((sub) => (
              <button
                key={sub}
                type="button"
                onClick={() => setActiveSubCategory(sub)}
                className={`px-3 py-1 rounded-full text-[11px] transition shrink-0 cursor-pointer ${
                  activeSubCategory === sub
                    ? "bg-[#B59461] text-white font-medium shadow-xs"
                    : "bg-[#F3EFE9] text-[#57534E] hover:bg-[#EBE5DC]"
                }`}
              >
                {sub}
              </button>
            ))}
          </div>
        )}

        {filteredProducts.length === 0 ? (
          <div className="text-center py-16 bg-white border border-[#E7E2DA] text-[#78716C] text-sm">
            No items matched your filter.
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {displayedProducts.map((p) => {
                const revs = showProductReviews
                  ? productReviews.filter((r) => r.productId === p.id && r.isApproved)
                  : [];
                const avg =
                  revs.length > 0
                    ? revs.reduce((s, r) => s + r.rating, 0) / revs.length
                    : 0;
                return (
                  <ProductCard
                    key={p.id}
                    product={p}
                    isSaved={wishlistIds.includes(p.id)}
                    selectedColorName={cardColors[p.id]}
                    onSelectColor={(colorName) => setCardColors((prev) => ({ ...prev, [p.id]: colorName }))}
                    onToggleWishlist={() => toggleWishlist(p.id, p.name)}
                    onOpenModal={() => openProductModal(p)}
                    onQuickAdd={() => addSingleProductToCart(p, false)}
                    reviewCount={revs.length}
                    averageRating={avg}
                  />
                );
              })}
            </div>

            {activeCategory === "All" && !searchQuery.trim() && filteredProducts.length > 8 && (
              <div className="text-center pt-8">
                <button
                  type="button"
                  onClick={() => setShowAllItems(!showAllItems)}
                  className="px-7 py-3 rounded-full border border-[#1C1917] hover:bg-[#1C1917] hover:text-white text-[#1C1917] text-xs font-semibold uppercase tracking-[0.16em] transition cursor-pointer shadow-xs"
                >
                  {showAllItems
                    ? "Show Less (Top 8 Picks) ↑"
                    : `View All Products (${filteredProducts.length} Items) ↓`}
                </button>
              </div>
            )}
          </>
        )}
      </section>

      {/* DEDICATED HIJAB & UNDERCAP ATELIER (ZERO DUPLICATION WITH SIGNATURE) */}
      <HijabAtelierSection
        hijabProducts={hijabAtelierProducts}
        wishlistIds={wishlistIds}
        cardColors={cardColors}
        collectionModalFilter={hijabModalFilter}
        onChangeCollectionModalFilter={setHijabModalFilter}
        onSelectColor={(id, colorName) => setCardColors((prev) => ({ ...prev, [id]: colorName }))}
        onToggleWishlist={toggleWishlist}
        onOpenModal={(p, preferredColor) => openProductModal(p, undefined, preferredColor)}
        onQuickAdd={(p, preferredColor) => addSingleProductToCart(p, false, preferredColor)}
        onBuyNow={(p, preferredColor) => addSingleProductToCart(p, true, preferredColor)}
      />

      {/* HIJAB IN MOTION EDITORIAL VIDEO SECTION */}
      <HijabVideoSection onExploreHijabs={() => setHijabModalFilter("all")} />

      {/* CUSTOMER STORIES & REVIEWS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-16 space-y-6">
        <div className="text-center space-y-1.5">
          <span className="text-[10px] uppercase tracking-[0.25em] text-[#9A7B4F] font-semibold">
            Verified Clients Across Bangladesh
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl font-normal text-[#1C1917]">
            Loved By Our Community
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {CUSTOMER_REVIEWS.map((rev) => {
            const matchedProduct = products.find((p) =>
              p.name.toLowerCase().includes(rev.item.toLowerCase()) ||
              rev.item.toLowerCase().includes(p.name.toLowerCase().split(" ")[0])
            );
            return (
              <div
                key={rev.name}
                className="p-6 bg-white border border-[#E7E2DA] hover:border-[#C5A880] hover:shadow-md transition-all duration-300 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex gap-1 text-[#B59461]">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star key={n} className="w-3.5 h-3.5 fill-[#B59461]" />
                      ))}
                    </div>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[10px] font-medium text-emerald-700">
                      <ShieldCheck className="w-3 h-3" />
                      Verified Buyer
                    </span>
                  </div>
                  <p className="text-xs sm:text-[13px] text-[#44403C] leading-relaxed italic">
                    &ldquo;{rev.quote}&rdquo;
                  </p>
                </div>

                <div className="pt-3 border-t border-[#F0ECE4] flex items-center gap-3 text-xs">
                  <div className="w-8 h-8 rounded-full bg-[#F3EFE9] border border-[#C5A880]/50 flex items-center justify-center font-serif font-semibold text-[#9A7B4F] shrink-0">
                    {rev.name.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <div className="font-medium text-[#1C1917]">{rev.name}</div>
                    <div className="text-[10px] text-[#78716C] truncate">
                      {rev.city} •{" "}
                      <button
                        type="button"
                        onClick={() => {
                          if (matchedProduct) {
                            openProductModal(matchedProduct);
                          } else {
                            setSearchQuery(rev.item);
                            document.getElementById("collection")?.scrollIntoView({ behavior: "smooth" });
                          }
                        }}
                        className="text-[#9A7B4F] hover:text-[#1C1917] hover:underline font-medium cursor-pointer transition"
                      >
                        {rev.item} →
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
      </>
      )}

      <StoreFooter
        supportPhone={supportPhone}
        deliveryInside={deliveryInside}
        deliveryOutside={deliveryOutside}
        freeDeliveryThreshold={freeDeliveryThreshold}
        onSelectCategory={(cat) => {
          if (selectedProduct) {
            closeProductModal();
          }
          if (cat === "Hijabs" || cat === "Essentials") {
            setActiveCategory("All");
            setActiveSubCategory("All");
            setTimeout(() => {
              document.getElementById("hijab-atelier")?.scrollIntoView({ behavior: "smooth" });
            }, 60);
          } else {
            setActiveCategory(cat);
            setActiveSubCategory("All");
            setTimeout(() => {
              document.getElementById("collection")?.scrollIntoView({ behavior: "smooth" });
            }, 60);
          }
        }}
      />

      <WishlistDrawer
        isOpen={isWishlistOpen}
        onClose={() => setIsWishlistOpen(false)}
        products={wishlistProducts}
        onSelectProduct={(p) => openProductModal(p)}
        onRemoveWishlist={toggleWishlist}
      />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        cartCount={cartCount}
        netSubtotal={netSubtotal}
        freeDeliveryThreshold={freeDeliveryThreshold}
        promoInput={promoInput}
        setPromoInput={setPromoInput}
        promoError={promoError}
        coupons={coupons}
        appliedCoupon={appliedCoupon}
        discountAmount={discountAmount}
        onApplyPromo={handleApplyPromo}
        onUpdateQty={(cartId, delta) =>
          setCart((prev) =>
            prev.map((c) =>
              c.cartId === cartId ? { ...c, quantity: Math.max(1, c.quantity + delta) } : c
            )
          )
        }
        onRemoveItem={(cartId) => setCart((prev) => prev.filter((c) => c.cartId !== cartId))}
        onProceedCheckout={() => setIsCheckoutOpen(true)}
      />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        cart={cart}
        isSubmitting={isSubmittingOrder}
        custName={custName}
        setCustName={setCustName}
        custPhone={custPhone}
        setCustPhone={setCustPhone}
        custAddress={custAddress}
        setCustAddress={setCustAddress}
        custCity={custCity}
        setCustCity={setCustCity}
        paymentMethod={paymentMethod}
        setPaymentMethod={setPaymentMethod}
        advanceAmount={advanceAmount}
        setAdvanceAmount={setAdvanceAmount}
        trxId={trxId}
        setTrxId={setTrxId}
        orderNotes={orderNotes}
        setOrderNotes={setOrderNotes}
        deliveryInside={deliveryInside}
        deliveryOutside={deliveryOutside}
        supportPhone={supportPhone}
        netSubtotal={netSubtotal}
        deliveryFee={deliveryFee}
        grandTotal={grandTotal}
        onSubmit={handlePlaceOrder}
        customerUserName={customerUser?.name || null}
        onOpenAuth={() => setIsAuthOpen(true)}
      />

      <AuthAccountModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        user={customerUser}
        orders={customerOrders}
        wishlistProducts={wishlistProducts}
        supportPhone={whatsappNumber || supportPhone}
        onSelectProduct={(p) => openProductModal(p)}
        onAuthSuccess={(user) => {
          setCustomerUser(user);
          setCustName(user.name);
          setCustPhone(user.phone);
          if (user.address) setCustAddress(user.address);
          if (user.city) setCustCity(user.city);
          refreshCustomerSession();
        }}
        onLogout={async () => {
          await fetch("/api/auth/logout", { method: "POST" });
          setCustomerUser(null);
          setCustomerOrders([]);
          showToast("Signed out");
          setIsAuthOpen(false);
        }}
        onShowToast={showToast}
      />

      <OrderConfirmedModal
        order={confirmedOrder}
        supportPhone={whatsappNumber || supportPhone}
        onClose={() => setConfirmedOrder(null)}
      />

      {/* FLOATING WHATSAPP + SHOPPING BAG STACK (RESPONSIVE ON ALL DEVICES) */}
      <div className="fixed bottom-20 right-3.5 lg:bottom-6 lg:right-6 z-40 flex flex-col items-end gap-2.5 sm:gap-3">
        {/* Floating WhatsApp Button (Number controlled from Admin Settings) */}
        <a
          href={formatBdWhatsAppUrl(
            whatsappNumber || supportPhone,
            `আসসালামু আলাইকুম ${storeName}! আমি একটি প্রোডাক্ট সম্পর্কে জানতে ও অর্ডার করতে চাই।`
          )}
          target="_blank"
          rel="noreferrer"
          aria-label="Chat on WhatsApp"
          title={`WhatsApp: ${whatsappNumber || supportPhone}`}
          className="group relative flex items-center gap-2 bg-[#25D366] hover:bg-[#1EBE5D] text-white p-3 sm:px-4 sm:py-2.5 rounded-full shadow-xl shadow-emerald-600/30 border border-white/40 transition-all duration-300 transform hover:scale-105 active:scale-95"
        >
          <span className="pointer-events-none absolute -inset-0.5 rounded-full bg-[#25D366]/35 animate-ping opacity-40" />
          <svg
            viewBox="0 0 32 32"
            fill="currentColor"
            className="relative w-5 h-5 sm:w-4 sm:h-4 shrink-0"
            aria-hidden="true"
          >
            <path d="M16.004 3.2c-7.06 0-12.8 5.74-12.8 12.8 0 2.26.59 4.46 1.71 6.4L3.1 29l6.79-1.78a12.74 12.74 0 0 0 6.11 1.56h.01c7.06 0 12.8-5.74 12.8-12.8 0-3.42-1.33-6.64-3.75-9.05A12.72 12.72 0 0 0 16.004 3.2zm0 23.42h-.01a10.6 10.6 0 0 1-5.41-1.48l-.39-.23-4.03 1.06 1.08-3.93-.25-.4a10.58 10.58 0 0 1-1.63-5.64c0-5.86 4.77-10.62 10.64-10.62 2.84 0 5.51 1.11 7.51 3.12a10.56 10.56 0 0 1 3.11 7.51c0 5.86-4.77 10.61-10.62 10.61zm5.82-7.95c-.32-.16-1.89-.93-2.18-1.04-.29-.11-.5-.16-.72.16-.21.32-.82 1.04-1.01 1.25-.19.21-.37.24-.69.08-.32-.16-1.35-.5-2.57-1.59-.95-.85-1.59-1.89-1.78-2.21-.19-.32-.02-.49.14-.65.14-.14.32-.37.48-.56.16-.19.21-.32.32-.53.11-.21.05-.4-.03-.56-.08-.16-.72-1.73-.98-2.37-.26-.62-.52-.54-.72-.55h-.61c-.21 0-.56.08-.85.4-.29.32-1.12 1.09-1.12 2.66s1.15 3.09 1.31 3.3c.16.21 2.26 3.45 5.47 4.84.76.33 1.36.53 1.82.68.77.24 1.46.21 2.01.13.61-.09 1.89-.77 2.15-1.52.27-.75.27-1.39.19-1.52-.08-.13-.29-.21-.61-.37z" />
          </svg>
          <span className="relative hidden sm:inline text-xs font-semibold tracking-wide">
            WhatsApp
          </span>
        </a>

        {/* FLOATING BOUTIQUE SHOPPING BAG TRIGGER (Desktop; mobile uses bottom nav Bag) */}
        <button
          type="button"
          onClick={() => setIsCartOpen(true)}
          className="hidden lg:flex bg-[#1C1917] hover:bg-black text-[#FAF8F5] border border-[#B59461]/80 px-5 py-3 rounded-full shadow-2xl items-center gap-3 transition-all duration-300 transform hover:scale-105 active:scale-95 cursor-pointer group"
          title="Open Shopping Bag"
        >
          <div className="relative">
            <ShoppingBag className="w-4 h-4 text-[#D4AF37] group-hover:scale-110 transition-transform" />
            {cartCount > 0 && (
              <span className="w-2 h-2 rounded-full bg-[#D4AF37] absolute -top-1 -right-1 animate-ping" />
            )}
          </div>
          <span className="font-serif tracking-wider uppercase text-xs font-medium">Bag</span>
          <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-full bg-[#B59461] text-[#1C1917]">
            {cartCount}
          </span>
          {cartCount > 0 && (
            <span className="hidden sm:inline font-mono text-xs text-[#E8DFD1] border-l border-white/20 pl-2">
              ৳ {cartSubtotal.toLocaleString()}
            </span>
          )}
        </button>
      </div>
    </div>
  );
}
