import { NextRequest, NextResponse } from "next/server";
import { RowDataPacket } from "mysql2/promise";
import { ensureDbReady } from "@/lib/db";
import {
  normalizeBdPhone,
  SESSION_COOKIE_NAME,
  signSessionToken,
  verifyPassword,
} from "@/lib/customerAuth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const cleanPhone = normalizeBdPhone(String(body.phone || ""));
    const password = String(body.password || "");

    if (!cleanPhone || !password) {
      return NextResponse.json(
        { error: "Mobile number and password are required." },
        { status: 400 }
      );
    }

    const pool = await ensureDbReady();
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT * FROM customer_accounts WHERE phone = ? LIMIT 1",
      [cleanPhone]
    );

    const account = rows[0];
    if (!account || !verifyPassword(password, String(account.password_hash))) {
      return NextResponse.json(
        { error: "Invalid mobile number or password." },
        { status: 401 }
      );
    }

    const user = {
      id: String(account.id),
      name: String(account.name),
      phone: String(account.phone),
      email: account.email ? String(account.email) : null,
      address: account.address ? String(account.address) : "",
      city: account.city === "Outside Dhaka" ? "Outside Dhaka" : "Inside Dhaka",
    };

    const token = signSessionToken({
      id: user.id,
      phone: user.phone,
      name: user.name,
    });

    const res = NextResponse.json({ user });
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
    return res;
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json({ error: "Login failed." }, { status: 500 });
  }
}
