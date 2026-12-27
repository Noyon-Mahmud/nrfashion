import { NextResponse } from "next/server";
import { RowDataPacket } from "mysql2/promise";
import { ensureDbReady, getSettingsMap, mapCouponRow, mapOrderRow, mapProductRow } from "@/lib/db";
import { DEFAULT_CUSTOM_CATEGORIES } from "@/lib/storeData";

export async function GET() {
  try {
    const pool = await ensureDbReady();

    const [
      [prodRows],
      [matrixRows],
      [orderRows],
      [custRows],
      [couponRows],
      [expRows],
      [fabRows],
      [batchRows],
      [logRows],
      [reviewRows],
      settings,
    ] = await Promise.all([
      pool.query<RowDataPacket[]>("SELECT * FROM products ORDER BY sort_order ASC, id ASC"),
      pool.query<RowDataPacket[]>("SELECT * FROM matrix_stock"),
      pool.query<RowDataPacket[]>("SELECT * FROM orders ORDER BY created_at DESC"),
      pool.query<RowDataPacket[]>("SELECT * FROM customers"),
      pool.query<RowDataPacket[]>("SELECT * FROM coupons"),
      pool.query<RowDataPacket[]>("SELECT * FROM expenses ORDER BY created_at DESC"),
      pool.query<RowDataPacket[]>("SELECT * FROM fabrics"),
      pool.query<RowDataPacket[]>("SELECT * FROM karigor_batches"),
      pool.query<RowDataPacket[]>("SELECT * FROM activity_logs ORDER BY created_at DESC LIMIT 40"),
      pool.query<RowDataPacket[]>("SELECT * FROM product_reviews ORDER BY created_at DESC"),
      getSettingsMap(pool),
    ]);

    return NextResponse.json({
      products: prodRows.map(mapProductRow),
      matrixStock: matrixRows.map((m) => ({
        id: m.id,
        productId: m.product_id,
        color: m.color,
        size: m.size,
        length: m.length_val,
        stock: Number(m.stock),
        preOrderAllowed: Boolean(m.pre_order_allowed),
        minThreshold: Number(m.min_threshold),
      })),
      orders: orderRows.map(mapOrderRow),
      customers: custRows.map((c) => ({
        id: c.id,
        name: c.name,
        phone: c.phone,
        email: c.email || undefined,
        address: c.address,
        city: c.city,
        tier: c.tier,
        totalOrders: Number(c.total_orders),
        totalSpent: Number(c.total_spent),
        lastOrderDate: c.last_order_date,
        notes: c.notes || undefined,
        preferredSize: c.preferred_size || undefined,
        preferredLength: c.preferred_length || undefined,
      })),
      coupons: couponRows.map(mapCouponRow),
      expenses: expRows.map((e) => ({
        id: e.id,
        category: e.category,
        amount: Number(e.amount),
        usdAmount: e.usd_amount !== null ? Number(e.usd_amount) : undefined,
        note: e.note,
        date: e.date_label,
      })),
      fabrics: fabRows.map((f) => ({
        id: f.id,
        name: f.name,
        color: f.color,
        yards: Number(f.yards),
        costPerYard: Number(f.cost_per_yard),
      })),
      batches: batchRows.map((b) => ({
        id: b.id,
        batchCode: b.batch_code,
        productId: b.product_id,
        productName: b.product_name,
        masterTailor: b.master_tailor,
        quantity: Number(b.quantity),
        dueDate: b.due_date,
        status: b.status,
      })),
      activityLogs: logRows.map((l) => ({
        id: l.id,
        actorRole: l.actor_role,
        action: l.action,
        time: l.time_label,
      })),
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
        freeDeliveryThreshold: settings.free_delivery_threshold || "5000",
        storeAddress: settings.store_address || "Dhaka, Bangladesh",
        heroBadge: settings.hero_badge || "Spring / Eid 2026 Collection",
        heroTitle: settings.hero_title || "Modest Elegance &",
        heroHighlight: settings.hero_highlight || "Designer Collections.",
        heroDescription: settings.hero_description || "Explore authentic Malaysian readymade hijabs, full-coverage slab cotton khimars, exquisite Indian 3-pieces, Joypuri print suits, and trending co-ord sets.",
        heroPosterUrl: settings.hero_poster_url || "/videos/hijab-lookbook-poster.jpg",
        heroOfferImage1: settings.hero_offer_image_1 || "/products/indian-joypuri-221.jpg",
        heroOfferImage2: settings.hero_offer_image_2 || "/products/hijab-102.jpg",
        deliveryInside: settings.delivery_inside || "80",
        deliveryOutside: settings.delivery_outside || "150",
        supportPhone: settings.support_phone || "+880 1679-352270",
        whatsappNumber: settings.whatsapp_number || settings.support_phone || "+880 1679-352270",
        facebookPixelId: settings.facebook_pixel_id || "",
        facebookCapiToken: settings.facebook_capi_token || "",
        steadfastKey: settings.steadfast_key || "",
        steadfastSecret: settings.steadfast_secret || "",
        pathaoClientId: settings.pathao_client_id || "",
        pathaoClientSecret: settings.pathao_client_secret || "",
        pathaoUsername: settings.pathao_username || "",
        pathaoPassword: settings.pathao_password || "",
        pathaoStoreId: settings.pathao_store_id || "",
        pathaoEnv: settings.pathao_env || "sandbox",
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
    console.error("GET /api/admin/bootstrap failed:", err);
    return NextResponse.json({ error: "Failed to load admin data" }, { status: 500 });
  }
}
