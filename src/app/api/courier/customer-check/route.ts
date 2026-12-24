import { NextRequest, NextResponse } from "next/server";
import { RowDataPacket } from "mysql2/promise";
import { ensureDbReady, getSettingsMap } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const rawPhone = String(body.phone || "").trim();
    const cleanPhone = rawPhone.replace(/\D/g, "").slice(-11);

    if (!cleanPhone || cleanPhone.length < 10) {
      return NextResponse.json({ error: "Valid mobile number required." }, { status: 400 });
    }

    const pool = await ensureDbReady();
    const [orderRows] = await pool.query<RowDataPacket[]>(
      "SELECT id, customer_name, phone, status, courier, tracking_id, price, date_label FROM orders ORDER BY created_at DESC"
    );

    const matched = orderRows.filter(
      (r) => String(r.phone || "").replace(/\D/g, "").slice(-11) === cleanPhone
    );

    const total = matched.length;
    const delivered = matched.filter((r) => r.status === "Delivered").length;
    const confirmedOrShipped = matched.filter(
      (r) => r.status === "Confirmed" || r.status === "Shipped" || r.status === "Packing"
    ).length;
    const cancelledOrReturned = matched.filter(
      (r) => r.status === "Cancelled" || r.status === "Returned"
    ).length;
    const pending = matched.filter((r) => r.status === "Pending").length;

    const completedCount = delivered + cancelledOrReturned;
    const successRate =
      completedCount > 0
        ? Math.round((delivered / completedCount) * 100)
        : total > 0
        ? 100
        : 0;

    // Optional Steadfast Fraud Check if Steadfast API keys are set
    let courierCheck: {
      source: string;
      totalParcels?: number;
      delivered?: number;
      cancelled?: number;
      note?: string;
    } | null = null;

    const settings = await getSettingsMap(pool);
    const sfKey = settings.steadfast_key || "";
    const sfSecret = settings.steadfast_secret || "";
    if (sfKey && sfSecret) {
      try {
        const sfRes = await fetch(
          `https://portal.packzy.com/api/v1/fraud_check/${cleanPhone}`,
          {
            headers: {
              "Api-Key": sfKey,
              "Secret-Key": sfSecret,
              "Content-Type": "application/json",
            },
          }
        );
        if (sfRes.ok) {
          const sfData = await sfRes.json();
          courierCheck = {
            source: "Steadfast Live",
            totalParcels: Number(sfData.total_parcels ?? sfData.total ?? 0),
            delivered: Number(sfData.total_delivered ?? sfData.delivered ?? 0),
            cancelled: Number(sfData.total_cancelled ?? sfData.cancelled ?? 0),
          };
        }
      } catch {}
    }

    const riskLevel =
      cancelledOrReturned >= 2 || (courierCheck && (courierCheck.cancelled || 0) >= 3)
        ? "High Risk"
        : cancelledOrReturned === 1
        ? "Caution"
        : delivered >= 1 || confirmedOrShipped >= 1
        ? "Trusted"
        : "New Customer";

    return NextResponse.json({
      phone: cleanPhone,
      localStats: {
        total,
        delivered,
        confirmedOrShipped,
        pending,
        cancelledOrReturned,
        successRate,
      },
      courierCheck: courierCheck || {
        source: "Local + Pathao/Steadfast Tracker",
        note: "Live Steadfast fraud API auto-activates when Steadfast API keys are saved in Settings.",
      },
      riskLevel,
      recentOrders: matched.slice(0, 5).map((r) => ({
        id: String(r.id),
        status: String(r.status),
        courier: String(r.courier),
        trackingId: r.tracking_id ? String(r.tracking_id) : null,
        price: Number(r.price),
        date: String(r.date_label),
      })),
    });
  } catch (err) {
    console.error("Customer check failed:", err);
    return NextResponse.json({ error: "Customer check failed." }, { status: 500 });
  }
}
