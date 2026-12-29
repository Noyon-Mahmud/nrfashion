import { NextRequest, NextResponse } from "next/server";
import { RowDataPacket } from "mysql2/promise";
import { ensureDbReady, mapProductRow, seedInitialData } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const { type, data } = await req.json();
    const pool = await ensureDbReady();

    if (type === "reset") {
      await seedInitialData(pool, true);
      return NextResponse.json({ ok: true });
    }

    if (type === "products" && Array.isArray(data)) {
      if (data.length === 0) {
        return NextResponse.json({ ok: false, skipped: "Refusing to wipe products with empty array" });
      }
      // Auto-snapshot current products into store_settings before updating
      try {
        const [prevRows] = await pool.query<RowDataPacket[]>(
          "SELECT * FROM products ORDER BY sort_order ASC, id ASC"
        );
        if (prevRows.length > 0) {
          await pool.query(
            "INSERT INTO store_settings (setting_key, setting_value) VALUES ('products_last_backup_json', ?) ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)",
            [JSON.stringify(prevRows.map(mapProductRow))]
          );
        }
      } catch {}

      await pool.query("DELETE FROM products");
      for (let i = 0; i < data.length; i++) {
        const p = data[i];
        await pool.query(
          `INSERT INTO products (id, name, category, sub_category, price, compare_at_price, discount_percent, cost_price, stock, fabric, colors_json, sizes_json, size_prices_json, lengths_json, status, image, images_json, description, is_hot, is_best_seller, combo_offer_json, sort_order)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            p.id,
            p.name,
            p.category,
            p.subCategory ?? null,
            Number(p.price) || 0,
            p.compareAtPrice !== undefined && p.compareAtPrice !== null && p.compareAtPrice !== "" ? Number(p.compareAtPrice) : null,
            p.discountPercent !== undefined && p.discountPercent !== null && p.discountPercent !== "" ? Number(p.discountPercent) : null,
            p.costPrice !== undefined ? Number(p.costPrice) : null,
            Number(p.stock) || 0,
            p.fabric || "",
            JSON.stringify(p.colors || []),
            JSON.stringify(p.sizes || []),
            p.sizePrices && Object.keys(p.sizePrices).length > 0 ? JSON.stringify(p.sizePrices) : null,
            p.lengths ? JSON.stringify(p.lengths) : null,
            p.status || "In Stock",
            p.image || "",
            Array.isArray(p.images) && p.images.length > 0 ? JSON.stringify(p.images) : null,
            p.description || null,
            p.isHot ? 1 : 0,
            p.isBestSeller ? 1 : 0,
            p.comboOffer ? JSON.stringify(p.comboOffer) : null,
            i,
          ]
        );
      }
    } else if (type === "matrixStock" && Array.isArray(data)) {
      await pool.query("DELETE FROM matrix_stock");
      for (const m of data) {
        await pool.query(
          "INSERT INTO matrix_stock (id, product_id, color, size, length_val, stock, pre_order_allowed, min_threshold) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
          [m.id, m.productId, m.color, m.size, m.length, Number(m.stock) || 0, m.preOrderAllowed ? 1 : 0, Number(m.minThreshold) || 3]
        );
      }
    } else if (type === "orders" && Array.isArray(data)) {
      await pool.query("DELETE FROM orders");
      for (const o of data) {
        await pool.query(
          `INSERT INTO orders (id, customer_name, phone, address, city, item, variant, quantity, line_items_json, tailoring_note, tailoring_fee, price, delivery_charge, advance_paid, payment_method, trx_id, status, courier, tracking_id, consignment_id, source, customer_notes, risk_score, courier_settled, date_label)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            o.id, o.customerName, o.phone, o.address, o.city, o.item, o.variant,
            Number(o.quantity) || 1, o.lineItems ? JSON.stringify(o.lineItems) : null,
            o.tailoringNote || null, o.tailoringFee ?? null, Number(o.price) || 0,
            Number(o.deliveryCharge) || 0, Number(o.advancePaid) || 0, o.paymentMethod,
            o.trxId || null, o.status, o.courier, o.trackingId || null, o.consignmentId || null,
            o.source || null, o.customerNotes || null, o.riskScore || null,
            o.courierSettled ? 1 : 0, o.date,
          ]
        );
      }
    } else if (type === "customers" && Array.isArray(data)) {
      await pool.query("DELETE FROM customers");
      for (const c of data) {
        await pool.query(
          `INSERT INTO customers (id, name, phone, email, address, city, tier, total_orders, total_spent, last_order_date, notes, preferred_size, preferred_length)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            c.id, c.name, c.phone, c.email || null, c.address, c.city, c.tier,
            Number(c.totalOrders) || 0, Number(c.totalSpent) || 0, c.lastOrderDate,
            c.notes || null, c.preferredSize || null, c.preferredLength || null,
          ]
        );
      }
    } else if (type === "coupons" && Array.isArray(data)) {
      await pool.query("DELETE FROM coupons");
      for (const c of data) {
        await pool.query(
          "INSERT INTO coupons (code, discount_percent, min_order, status) VALUES (?, ?, ?, ?)",
          [c.code, Number(c.discountPercent) || 0, Number(c.minOrder) || 0, c.status || "Active"]
        );
      }
    } else if (type === "expenses" && Array.isArray(data)) {
      await pool.query("DELETE FROM expenses");
      for (const e of data) {
        await pool.query(
          "INSERT INTO expenses (id, category, amount, usd_amount, note, date_label) VALUES (?, ?, ?, ?, ?, ?)",
          [e.id, e.category, Number(e.amount) || 0, e.usdAmount ?? null, e.note, e.date]
        );
      }
    } else if (type === "fabrics" && Array.isArray(data)) {
      await pool.query("DELETE FROM fabrics");
      for (const f of data) {
        await pool.query(
          "INSERT INTO fabrics (id, name, color, yards, cost_per_yard) VALUES (?, ?, ?, ?, ?)",
          [f.id, f.name, f.color, Number(f.yards) || 0, Number(f.costPerYard) || 0]
        );
      }
    } else if (type === "batches" && Array.isArray(data)) {
      await pool.query("DELETE FROM karigor_batches");
      for (const b of data) {
        await pool.query(
          "INSERT INTO karigor_batches (id, batch_code, product_id, product_name, master_tailor, quantity, due_date, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
          [b.id, b.batchCode, b.productId, b.productName, b.masterTailor, Number(b.quantity) || 0, b.dueDate, b.status]
        );
      }
    } else if (type === "activityLogs" && Array.isArray(data)) {
      await pool.query("DELETE FROM activity_logs");
      for (const l of data.slice(0, 40)) {
        await pool.query(
          "INSERT INTO activity_logs (id, actor_role, action, time_label) VALUES (?, ?, ?, ?)",
          [l.id, l.actorRole, l.action, l.time]
        );
      }
    } else if (type === "settings" && data && typeof data === "object") {
      const entries: [string, string][] = [
        ["store_name", String(data.storeName ?? "NR Fashion")],
        ["store_logo_url", String(data.storeLogoUrl ?? "/logo.jpg")],
        ["announcement_text", String(data.announcementText ?? "Complimentary Nationwide Delivery Over ৳5,000")],
        ["free_delivery_threshold", String(data.freeDeliveryThreshold ?? "5000")],
        ["store_address", String(data.storeAddress ?? "Dhaka, Bangladesh")],
        ["hero_badge", String(data.heroBadge ?? "Spring / Eid 2026 Collection")],
        ["hero_title", String(data.heroTitle ?? "Modest Elegance &")],
        ["hero_highlight", String(data.heroHighlight ?? "Designer Collections.")],
        ["hero_description", String(data.heroDescription ?? "Explore authentic Malaysian readymade hijabs, full-coverage slab cotton khimars, exquisite Indian 3-pieces, Joypuri print suits, and trending co-ord sets.")],
        ["hero_poster_url", String(data.heroPosterUrl ?? "/videos/hijab-lookbook-poster.jpg")],
        ["hero_offer_image_1", String(data.heroOfferImage1 ?? "/products/indian-joypuri-221.jpg")],
        ["hero_offer_image_2", String(data.heroOfferImage2 ?? "/products/hijab-102.jpg")],
        ["delivery_inside", String(data.deliveryInside ?? "80")],
        ["delivery_outside", String(data.deliveryOutside ?? "150")],
        ["support_phone", String(data.supportPhone ?? "+880 1679-352270")],
        ["whatsapp_number", String(data.whatsappNumber ?? data.supportPhone ?? "+880 1679-352270")],
        ["facebook_pixel_id", String(data.facebookPixelId ?? "")],
        ["facebook_capi_token", String(data.facebookCapiToken ?? "")],
        ["steadfast_key", String(data.steadfastKey ?? "")],
        ["steadfast_secret", String(data.steadfastSecret ?? "")],
        ["pathao_client_id", String(data.pathaoClientId ?? "")],
        ["pathao_client_secret", String(data.pathaoClientSecret ?? "")],
        ["pathao_username", String(data.pathaoUsername ?? "")],
        ["pathao_password", String(data.pathaoPassword ?? "")],
        ["pathao_store_id", String(data.pathaoStoreId ?? "")],
        ["pathao_env", String(data.pathaoEnv ?? "sandbox")],
        ["hero_video_url", String(data.heroVideoUrl ?? "/videos/hijab-lookbook.mp4")],
        ["show_product_reviews", data.showProductReviews === false ? "0" : "1"],
      ];
      if (Array.isArray(data.customCategories)) {
        entries.push(["custom_categories_json", JSON.stringify(data.customCategories)]);
      }
      if (Array.isArray(data.promoBanners)) {
        entries.push(["promo_banners_json", JSON.stringify(data.promoBanners)]);
      }
      for (const [k, v] of entries) {
        await pool.query(
          "INSERT INTO store_settings (setting_key, setting_value) VALUES (?, ?) ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)",
          [k, v]
        );
      }
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("POST /api/admin/sync failed:", err);
    return NextResponse.json({ error: "Database sync failed" }, { status: 500 });
  }
}
