import { NextRequest, NextResponse } from "next/server";
import { RowDataPacket } from "mysql2/promise";
import { ensureDbReady } from "@/lib/db";
import { getSessionFromRequest, normalizeBdPhone } from "@/lib/customerAuth";

export async function GET(req: NextRequest) {
  try {
    const session = getSessionFromRequest(req);
    if (!session) {
      return NextResponse.json({ user: null, orders: [] });
    }

    const pool = await ensureDbReady();
    const [accRows] = await pool.query<RowDataPacket[]>(
      "SELECT id, name, phone, email, address, city FROM customer_accounts WHERE id = ? LIMIT 1",
      [session.id]
    );

    const account = accRows[0];
    if (!account) {
      return NextResponse.json({ user: null, orders: [] });
    }

    const user = {
      id: String(account.id),
      name: String(account.name),
      phone: String(account.phone),
      email: account.email ? String(account.email) : null,
      address: account.address ? String(account.address) : "",
      city: account.city === "Outside Dhaka" ? "Outside Dhaka" : "Inside Dhaka",
    };

    // Fetch matching orders by normalized phone
    const [orderRows] = await pool.query<RowDataPacket[]>(
      "SELECT id, item, variant, quantity, price, delivery_charge, advance_paid, payment_method, status, courier, tracking_id, date_label, phone FROM orders ORDER BY created_at DESC LIMIT 50"
    );

    const targetPhone = normalizeBdPhone(user.phone);
    const orders = orderRows
      .filter((o) => normalizeBdPhone(String(o.phone || "")) === targetPhone)
      .map((o) => ({
        id: String(o.id),
        item: String(o.item),
        variant: String(o.variant),
        quantity: Number(o.quantity),
        price: Number(o.price),
        deliveryCharge: Number(o.delivery_charge),
        advancePaid: Number(o.advance_paid),
        paymentMethod: String(o.payment_method),
        status: String(o.status),
        courier: String(o.courier),
        trackingId: o.tracking_id ? String(o.tracking_id) : null,
        date: String(o.date_label),
      }));

    return NextResponse.json({ user, orders });
  } catch (error) {
    console.error("Auth me error:", error);
    return NextResponse.json({ user: null, orders: [] });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = getSessionFromRequest(req);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const name = String(body.name || "").trim();
    const email = body.email ? String(body.email).trim() : null;
    const address = body.address ? String(body.address).trim() : "";
    const city = body.city === "Outside Dhaka" ? "Outside Dhaka" : "Inside Dhaka";

    if (!name || name.length < 2) {
      return NextResponse.json({ error: "Name is required." }, { status: 400 });
    }

    const pool = await ensureDbReady();
    await pool.query(
      "UPDATE customer_accounts SET name = ?, email = ?, address = ?, city = ? WHERE id = ?",
      [name, email, address || null, city, session.id]
    );

    return NextResponse.json({
      user: {
        id: session.id,
        phone: session.phone,
        name,
        email,
        address,
        city,
      },
    });
  } catch (error) {
    console.error("Auth profile update error:", error);
    return NextResponse.json({ error: "Update failed." }, { status: 500 });
  }
}
