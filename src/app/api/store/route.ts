import { NextResponse } from "next/server";
import { RowDataPacket } from "mysql2/promise";
import { ensureDbReady, getSettingsMap, mapCouponRow, mapProductRow } from "@/lib/db";
import { DEFAULT_CUSTOM_CATEGORIES } from "@/lib/storeData";

export async function GET() {
  try {
    const pool = await ensureDbReady();
    const [[prodRows], [couponRows], [reviewRows], settings] = await Promise.all([
      pool.query<RowDataPacket[]>("SELECT * FROM products ORDER BY sort_order ASC, id ASC"),
      pool.query<RowDataPacket[]>("SELECT * FROM coupons"),
      pool.query<RowDataPacket[]>(
        "SELECT * FROM product_reviews WHERE is_approved = 1 ORDER BY created_at DESC"
      ),
      getSettingsMap(pool),
    ]);

    return NextResponse.json({
      products: prodRows.map(mapProductRow),
      coupons: couponRows.map(mapCouponRow),
      reviews: reviewRows.map((r) => ({
        id: String(r.id),
        productId: String(r.product_id),
        reviewerName: String(r.reviewer_name),
        location: String(r.location || "Dhaka"),
        rating: Number(r.rating) || 5,
        comment: String(r.comment),
        isApproved: Boolean(r.is_approved),
        createdAt: r.created_at ? new Date(r.created_at).toISOString() : undefined,
      })),
      settings: {
        storeName: settings.store_name || "NR Fashion",
        storeLogoUrl: settings.store_logo_url || "/logo.jpg",
        announcementText: settings.announcement_text || "Complimentary Nationwide Delivery Over ৳5,000",
        freeDeliveryThreshold: Number(settings.free_delivery_threshold) || 5000,
        storeAddress: settings.store_address || "Dhaka, Bangladesh",
        heroBadge: settings.hero_badge || "Spring / Eid 2026 Collection",
        heroTitle: settings.hero_title || "Modest Elegance &",
        heroHighlight: settings.hero_highlight || "Designer Collections.",
        heroDescription: settings.hero_description || "Explore authentic Malaysian readymade hijabs, full-coverage slab cotton khimars, exquisite Indian 3-pieces, Joypuri print suits, and trending co-ord sets.",
        heroPosterUrl: settings.hero_poster_url || "/videos/hijab-lookbook-poster.jpg",
        heroOfferImage1: settings.hero_offer_image_1 || "/products/indian-joypuri-221.jpg",
        heroOfferImage2: settings.hero_offer_image_2 || "/products/hijab-102.jpg",
        deliveryInside: Number(settings.delivery_inside) || 80,
        deliveryOutside: Number(settings.delivery_outside) || 150,
        supportPhone: settings.support_phone || "+880 1679-352270",
        whatsappNumber: settings.whatsapp_number || settings.support_phone || "+880 1679-352270",
        facebookPixelId: settings.facebook_pixel_id || "",
        heroVideoUrl: settings.hero_video_url || "/videos/hijab-lookbook.mp4",
        showProductReviews: settings.show_product_reviews !== "0",
        customCategories: (() => {
          try {
            return settings.custom_categories_json
              ? JSON.parse(settings.custom_categories_json)
              : DEFAULT_CUSTOM_CATEGORIES;
          } catch {
            return DEFAULT_CUSTOM_CATEGORIES;
          }
        })(),
        promoBanners: (() => {
          try {
            return settings.promo_banners_json
              ? JSON.parse(settings.promo_banners_json)
              : [];
          } catch {
            return [];
          }
        })(),
      },
    });
  } catch (err) {
    console.error("GET /api/store failed:", err);
    return NextResponse.json({ error: "Database connection failed" }, { status: 500 });
  }
}
