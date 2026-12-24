import { NextRequest, NextResponse } from "next/server";
import { ensureDbReady, getSettingsMap } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      orderId,
      recipientName,
      recipientPhone,
      recipientAddress,
      city,
      itemQuantity,
      amountToCollect,
      itemDescription,
    } = body as {
      orderId: string;
      recipientName: string;
      recipientPhone: string;
      recipientAddress: string;
      city: "Inside Dhaka" | "Outside Dhaka";
      itemQuantity: number;
      amountToCollect: number;
      itemDescription?: string;
    };

    if (!orderId || !recipientName || !recipientPhone || !recipientAddress) {
      return NextResponse.json({ error: "Missing required order fields." }, { status: 400 });
    }

    const pool = await ensureDbReady();
    const settings = await getSettingsMap(pool);

    const clientId = settings.pathao_client_id || "";
    const clientSecret = settings.pathao_client_secret || "";
    const username = settings.pathao_username || "";
    const password = settings.pathao_password || "";
    const storeId = Number(settings.pathao_store_id || 0);
    const isLive = settings.pathao_env === "live";

    const baseUrl = isLive
      ? "https://api-hermes.pathao.com"
      : "https://courier-api-sandbox.pathao.com";

    // If full Pathao API credentials are configured, call Pathao Merchant API
    if (clientId && clientSecret && username && password && storeId > 0) {
      const tokenRes = await fetch(`${baseUrl}/aladdin/api/v1/issue-token`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          client_id: clientId,
          client_secret: clientSecret,
          username,
          password,
          grant_type: "password",
        }),
      });
      const tokenData = await tokenRes.json();
      if (!tokenRes.ok || !tokenData.access_token) {
        return NextResponse.json(
          { error: tokenData.message || "Pathao authentication failed. Check credentials." },
          { status: 400 }
        );
      }

      const cleanPhone = recipientPhone.replace(/\D/g, "").slice(-11);
      const orderRes = await fetch(`${baseUrl}/aladdin/api/v1/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${tokenData.access_token}`,
        },
        body: JSON.stringify({
          store_id: storeId,
          merchant_order_id: orderId,
          recipient_name: recipientName,
          recipient_phone: cleanPhone,
          recipient_address: recipientAddress,
          recipient_city: city === "Inside Dhaka" ? 1 : 2,
          recipient_zone: 1,
          delivery_type: 48,
          item_type: 2,
          item_quantity: Number(itemQuantity) || 1,
          item_weight: 0.5,
          amount_to_collect: Math.max(0, Math.round(Number(amountToCollect) || 0)),
          item_description: itemDescription || "NR Fashion Modest Wear",
        }),
      });
      const orderData = await orderRes.json();
      if (!orderRes.ok || !orderData?.data?.consignment_id) {
        return NextResponse.json(
          { error: orderData?.message || "Pathao parcel creation failed." },
          { status: 400 }
        );
      }

      const consignmentId = String(orderData.data.consignment_id);
      await pool.query(
        "UPDATE orders SET courier = 'Pathao Courier', tracking_id = ?, consignment_id = ?, status = 'Shipped' WHERE id = ?",
        [consignmentId, consignmentId, orderId]
      );

      return NextResponse.json({
        ok: true,
        mode: isLive ? "live" : "sandbox",
        trackingId: consignmentId,
        consignmentId,
      });
    }

    // Fallback Sandbox Demo mode when API keys are not yet entered
    const demoTracking = `PTH-${Math.floor(10000 + Math.random() * 89999)}`;
    const demoConsignment = `PTH-CID-${Math.floor(10000 + Math.random() * 89999)}`;
    await pool.query(
      "UPDATE orders SET courier = 'Pathao Courier', tracking_id = ?, consignment_id = ?, status = 'Shipped' WHERE id = ?",
      [demoTracking, demoConsignment, orderId]
    );

    return NextResponse.json({
      ok: true,
      mode: "sandbox_demo",
      trackingId: demoTracking,
      consignmentId: demoConsignment,
    });
  } catch (err) {
    console.error("Pathao API error:", err);
    return NextResponse.json({ error: "Pathao courier request failed." }, { status: 500 });
  }
}
