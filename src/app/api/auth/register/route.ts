import { NextRequest, NextResponse } from "next/server";
import { RowDataPacket } from "mysql2/promise";
import { ensureDbReady } from "@/lib/db";
import {
  hashPassword,
  normalizeBdPhone,
  SESSION_COOKIE_NAME,
  signSessionToken,
} from "@/lib/customerAuth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    const rawPhone = String(body.phone || "").trim();
    const email = body.email ? String(body.email).trim() : null;
    const password = String(body.password || "");
    const address = body.address ? String(body.address).trim() : "";
    const city = body.city === "Outside Dhaka" ? "Outside Dhaka" : "Inside Dhaka";

    const cleanPhone = normalizeBdPhone(rawPhone);
    if (!name || name.length < 2) {
      return NextResponse.json({ error: "Please enter your full name." }, { status: 400 });
    }
    if (!/^01[3-9]\d{8}$/.test(cleanPhone)) {
      return NextResponse.json(
        { error: "Please enter a valid 11-digit BD mobile number (01XXXXXXXXX)." },
        { status: 400 }
      );
    }
    if (password.length < 4) {
      return NextResponse.json(
        { error: "Password must be at least 4 characters." },
        { status: 400 }
      );
    }

    const pool = await ensureDbReady();
    const [existing] = await pool.query<RowDataPacket[]>(
      "SELECT id FROM customer_accounts WHERE phone = ? LIMIT 1",
      [cleanPhone]
    );
    if (existing.length > 0) {
      return NextResponse.json(
        { error: "An account with this mobile number already exists. Please sign in." },
        { status: 409 }
      );
    }

    const id = `ACC-${Date.now().toString().slice(-6)}-${Math.floor(10 + Math.random() * 89)}`;
    const passwordHash = hashPassword(password);

    await pool.query(
      `INSERT INTO customer_accounts (id, name, phone, email, password_hash, address, city)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [id, name, cleanPhone, email, passwordHash, address || null, city]
    );

    const user = { id, name, phone: cleanPhone, email, address, city };
    const token = signSessionToken({ id, phone: cleanPhone, name });

    const res = NextResponse.json({ user }, { status: 201 });
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
    return res;
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json({ error: "Could not create account." }, { status: 500 });
  }
}
