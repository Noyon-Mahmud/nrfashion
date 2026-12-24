import { NextRequest, NextResponse } from "next/server";
import { RowDataPacket } from "mysql2/promise";
import { ensureDbReady } from "@/lib/db";

interface IncomingOrderLine {
  productId: string;
  name: string;
  color: string;
  size: string;
  length?: string;
  quantity: number;
  price: number;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      orderId,
      customerName,
      phone,
      address,
      city,
      item,
      variant,
      quantity,
      lineItems,
      tailoringNote,
      price,
      deliveryCharge,
      advancePaid,
      paymentMethod,
      trxId,
      customerNotes,
      date,
    } = body as {
      orderId: string;
      customerName: string;
      phone: string;
      address: string;
      city: "Inside Dhaka" | "Outside Dhaka";
      item: string;
      variant: string;
      quantity: number;
      lineItems: IncomingOrderLine[];
      tailoringNote?: string;
      price: number;
      deliveryCharge: number;
      advancePaid: number;
      paymentMethod: "Cash on Delivery" | "bKash" | "Nagad";
      trxId?: string;
      customerNotes?: string;
      date: string;
    };

    if (!customerName || !phone || !address || !Array.isArray(lineItems) || lineItems.length === 0) {
      return NextResponse.json({ error: "Invalid order payload" }, { status: 400 });
    }

    const pool = await ensureDbReady();
    const cleanPhone = phone.replace(/\D/g, "");

    const [custRows] = await pool.query<RowDataPacket[]>("SELECT * FROM customers");
    const matchedCust = custRows.find(
      (c) => String(c.phone).replace(/\D/g, "") === cleanPhone
    );

    const riskScore =
      matchedCust && Number(matchedCust.total_orders) >= 1
        ? "Trusted"
        : advancePaid >= 150
        ? "Trusted"
        : city === "Outside Dhaka" && advancePaid === 0
        ? "High COD Risk"
        : "First Timer";

    await pool.query(
      `INSERT INTO orders (id, customer_name, phone, address, city, item, variant, quantity, line_items_json, tailoring_note, price, delivery_charge, advance_paid, payment_method, trx_id, status, courier, source, customer_notes, risk_score, date_label)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending', 'Steadfast Courier', 'Website', ?, ?, ?)`,
      [
        orderId,
        customerName.trim(),
        phone.trim(),
        address.trim(),
        city,
        item,
        variant,
        quantity,
        JSON.stringify(lineItems),
        tailoringNote || null,
        price,
        deliveryCharge,
        advancePaid,
        paymentMethod,
        trxId || null,
        customerNotes || null,
        riskScore,
        date,
      ]
    );

    // Update or create Customer CRM entry
    const firstItem = lineItems[0];
    if (matchedCust) {
      const nextOrders = Number(matchedCust.total_orders) + 1;
      const nextSpent = Number(matchedCust.total_spent) + price;
      const nextTier = nextSpent >= 10000 ? "VIP Platinum" : nextOrders >= 2 ? "Gold Loyal" : "Regular";
      await pool.query(
        "UPDATE customers SET total_orders = ?, total_spent = ?, tier = ?, last_order_date = 'Today', address = ? WHERE id = ?",
        [nextOrders, nextSpent, nextTier, address.trim(), matchedCust.id]
      );
    } else {
      const custId = `CUST-${Math.floor(100 + Math.random() * 900)}`;
      await pool.query(
        `INSERT INTO customers (id, name, phone, address, city, tier, total_orders, total_spent, last_order_date, preferred_size, preferred_length)
         VALUES (?, ?, ?, ?, ?, 'New Customer', 1, ?, 'Today', ?, ?)`,
        [
          custId,
          customerName.trim(),
          phone.trim(),
          address.trim(),
          city,
          price,
          firstItem.size || null,
          firstItem.length || null,
        ]
      );
    }

    // Decrement product stock and matrix stock
    for (const li of lineItems) {
      const [prodRows] = await pool.query<RowDataPacket[]>("SELECT stock FROM products WHERE id = ?", [li.productId]);
      if (prodRows.length > 0) {
        const nextStock = Math.max(0, Number(prodRows[0].stock) - (li.quantity || 1));
        const nextStatus = nextStock === 0 ? "Out of Stock" : nextStock <= 15 ? "Low Stock" : "In Stock";
        await pool.query("UPDATE products SET stock = ?, status = ? WHERE id = ?", [
          nextStock,
          nextStatus,
          li.productId,
        ]);
      }
      await pool.query(
        "UPDATE matrix_stock SET stock = GREATEST(0, stock - ?) WHERE product_id = ? AND color = ? AND size = ? AND (? = '' OR length_val = ?)",
        [li.quantity || 1, li.productId, li.color, li.size, li.length || "", li.length || ""]
      );
    }

    const logId = `LOG-${Date.now().toString().slice(-5)}`;
    await pool.query(
      "INSERT INTO activity_logs (id, actor_role, action, time_label) VALUES (?, 'Website Storefront', ?, 'Just now')",
      [logId, `New customer order #${orderId} (৳${(price + deliveryCharge).toLocaleString()}) by ${customerName.trim()}`]
    );

    return NextResponse.json({ ok: true, orderId });
  } catch (err) {
    console.error("POST /api/orders failed:", err);
    return NextResponse.json({ error: "Failed to save order" }, { status: 500 });
  }
}
