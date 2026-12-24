import { NextRequest, NextResponse } from "next/server";
import { RowDataPacket } from "mysql2/promise";
import { ensureDbReady } from "@/lib/db";

function mapReview(r: RowDataPacket) {
  return {
    id: String(r.id),
    productId: String(r.product_id),
    reviewerName: String(r.reviewer_name),
    location: String(r.location || "Dhaka"),
    rating: Number(r.rating) || 5,
    comment: String(r.comment),
    isApproved: Boolean(r.is_approved),
    createdAt: r.created_at ? new Date(r.created_at).toISOString() : undefined,
  };
}

export async function GET(req: NextRequest) {
  try {
    const pool = await ensureDbReady();
    const productId = req.nextUrl.searchParams.get("productId");
    const includeAll = req.nextUrl.searchParams.get("all") === "1";

    let query = "SELECT * FROM product_reviews";
    const params: string[] = [];
    const conditions: string[] = [];

    if (!includeAll) {
      conditions.push("is_approved = 1");
    }
    if (productId) {
      conditions.push("product_id = ?");
      params.push(productId);
    }
    if (conditions.length > 0) {
      query += " WHERE " + conditions.join(" AND ");
    }
    query += " ORDER BY created_at DESC";

    const [rows] = await pool.query<RowDataPacket[]>(query, params);
    return NextResponse.json({ reviews: rows.map(mapReview) });
  } catch (err) {
    console.error("GET /api/reviews failed:", err);
    return NextResponse.json({ error: "Failed to load reviews" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const productId = String(body.productId || "").trim();
    const reviewerName = String(body.reviewerName || "").trim();
    const location = String(body.location || "Dhaka").trim() || "Dhaka";
    const rating = Math.min(5, Math.max(1, Number(body.rating) || 5));
    const comment = String(body.comment || "").trim();
    const isApproved = body.isApproved === false ? 0 : 1;

    if (!productId || !reviewerName || !comment) {
      return NextResponse.json(
        { error: "Product, reviewer name, and comment are required." },
        { status: 400 }
      );
    }

    const pool = await ensureDbReady();
    const id = `REV-${Date.now().toString().slice(-6)}-${Math.floor(10 + Math.random() * 89)}`;

    await pool.query(
      `INSERT INTO product_reviews (id, product_id, reviewer_name, location, rating, comment, is_approved)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [id, productId, reviewerName, location, rating, comment, isApproved]
    );

    return NextResponse.json(
      {
        review: {
          id,
          productId,
          reviewerName,
          location,
          rating,
          comment,
          isApproved: Boolean(isApproved),
          createdAt: new Date().toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/reviews failed:", err);
    return NextResponse.json({ error: "Failed to save review" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const id = String(body.id || "").trim();
    if (!id) {
      return NextResponse.json({ error: "Review ID is required." }, { status: 400 });
    }

    const pool = await ensureDbReady();
    const isApproved = body.isApproved ? 1 : 0;
    await pool.query("UPDATE product_reviews SET is_approved = ? WHERE id = ?", [
      isApproved,
      id,
    ]);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("PATCH /api/reviews failed:", err);
    return NextResponse.json({ error: "Failed to update review" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const id = req.nextUrl.searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Review ID is required." }, { status: 400 });
    }
    const pool = await ensureDbReady();
    await pool.query("DELETE FROM product_reviews WHERE id = ?", [id]);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/reviews failed:", err);
    return NextResponse.json({ error: "Failed to delete review" }, { status: 500 });
  }
}
