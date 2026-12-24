import { NextRequest, NextResponse } from "next/server";
import { RowDataPacket } from "mysql2/promise";
import { ensureDbReady, mapOrderRow } from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    const q = (req.nextUrl.searchParams.get("q") || "").trim().toLowerCase().replace(/^#/, "");
    if (!q) {
      return NextResponse.json({ order: null });
    }

    const pool = await ensureDbReady();
    const [rows] = await pool.query<RowDataPacket[]>("SELECT * FROM orders ORDER BY created_at DESC");
    const orders = rows.map(mapOrderRow);
    const cleanNum = q.replace(/\D/g, "");

    const found = orders.find(
      (o) =>
        o.id.toLowerCase() === q ||
        (cleanNum.length >= 6 && o.phone.replace(/\D/g, "").includes(cleanNum))
    );

    return NextResponse.json({ order: found || null });
  } catch (err) {
    console.error("GET /api/orders/track failed:", err);
    return NextResponse.json({ error: "Failed to track order" }, { status: 500 });
  }
}
