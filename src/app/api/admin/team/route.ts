import { NextRequest, NextResponse } from "next/server";
import { RowDataPacket } from "mysql2/promise";
import { ensureDbReady } from "@/lib/db";
import { hashPassword } from "@/lib/customerAuth";

const DEFAULT_ADMIN_EMAIL = "admin@nrfashionbd.com";

async function getReadyTeamPool() {
  const pool = await ensureDbReady();
  const [rows] = await pool.query<RowDataPacket[]>(
    "SELECT COUNT(*) AS cnt FROM admin_users"
  );
  if ((rows[0]?.cnt ?? 0) === 0) {
    await pool.query(
      `INSERT IGNORE INTO admin_users (id, name, email, password_hash, role, permissions_json, is_active)
       VALUES (?, ?, ?, ?, ?, NULL, 1)`,
      ["ADM-1", "Super Admin", DEFAULT_ADMIN_EMAIL, hashPassword("admin12345"), "Super Admin"]
    );
  }
  return pool;
}

function mapTeamRow(r: RowDataPacket) {
  let perms: string[] | undefined;
  if (r.permissions_json) {
    try {
      const parsed =
        typeof r.permissions_json === "string"
          ? JSON.parse(r.permissions_json)
          : r.permissions_json;
      if (Array.isArray(parsed)) perms = parsed;
    } catch {}
  }
  return {
    id: String(r.id),
    name: String(r.name),
    email: String(r.email),
    role: String(r.role),
    permissions: perms,
    isActive: Boolean(r.is_active),
    lastLogin: r.last_login ? String(r.last_login) : undefined,
    createdAt: r.created_at ? new Date(r.created_at).toISOString() : undefined,
  };
}

export async function GET() {
  try {
    const pool = await getReadyTeamPool();
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT id, name, email, role, permissions_json, is_active, last_login, created_at FROM admin_users ORDER BY created_at ASC"
    );
    return NextResponse.json({ members: rows.map(mapTeamRow) });
  } catch (err) {
    console.error("GET /api/admin/team failed:", err);
    return NextResponse.json({ error: "Failed to load team" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { name, email, password, role, permissions } = await req.json();
    const cleanName = String(name || "").trim();
    const cleanEmail = String(email || "").trim().toLowerCase();
    const rawPass = String(password || "");
    const validRoles = ["Super Admin", "Owner", "Order Moderator", "Dispatch Staff"];
    const cleanRole = validRoles.includes(role) ? role : "Order Moderator";

    if (!cleanName || !cleanEmail || rawPass.length < 6) {
      return NextResponse.json(
        { error: "Name, valid email, and password (min 6 chars) are required." },
        { status: 400 }
      );
    }

    const pool = await getReadyTeamPool();
    const [existing] = await pool.query<RowDataPacket[]>(
      "SELECT id FROM admin_users WHERE LOWER(email) = ? LIMIT 1",
      [cleanEmail]
    );
    if (existing.length > 0) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const id = `ADM-${Date.now().toString().slice(-6)}`;
    const permsJson =
      Array.isArray(permissions) && permissions.length > 0
        ? JSON.stringify(permissions)
        : null;

    await pool.query(
      `INSERT INTO admin_users (id, name, email, password_hash, role, permissions_json, is_active)
       VALUES (?, ?, ?, ?, ?, ?, 1)`,
      [id, cleanName, cleanEmail, hashPassword(rawPass), cleanRole, permsJson]
    );

    return NextResponse.json({
      member: {
        id,
        name: cleanName,
        email: cleanEmail,
        role: cleanRole,
        permissions: Array.isArray(permissions) ? permissions : undefined,
        isActive: true,
      },
    });
  } catch (err) {
    console.error("POST /api/admin/team failed:", err);
    return NextResponse.json({ error: "Failed to create team member" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const { id, role, isActive, permissions, password, name } = await req.json();
    if (!id) {
      return NextResponse.json({ error: "Member ID is required" }, { status: 400 });
    }
    const pool = await getReadyTeamPool();

    if (id === "ADM-1" && isActive === false) {
      return NextResponse.json(
        { error: "Primary Super Admin cannot be suspended." },
        { status: 400 }
      );
    }

    const updates: string[] = [];
    const params: unknown[] = [];

    if (typeof name === "string" && name.trim()) {
      updates.push("name = ?");
      params.push(name.trim());
    }
    if (typeof role === "string" && ["Super Admin", "Owner", "Order Moderator", "Dispatch Staff"].includes(role)) {
      if (id === "ADM-1" && role !== "Super Admin") {
        return NextResponse.json(
          { error: "Primary Super Admin role cannot be downgraded." },
          { status: 400 }
        );
      }
      updates.push("role = ?");
      params.push(role);
    }
    if (typeof isActive === "boolean") {
      updates.push("is_active = ?");
      params.push(isActive ? 1 : 0);
    }
    if (permissions !== undefined) {
      updates.push("permissions_json = ?");
      params.push(
        Array.isArray(permissions) && permissions.length > 0
          ? JSON.stringify(permissions)
          : null
      );
    }
    if (typeof password === "string" && password.length >= 6) {
      updates.push("password_hash = ?");
      params.push(hashPassword(password));
    }

    if (updates.length > 0) {
      params.push(id);
      await pool.query(
        `UPDATE admin_users SET ${updates.join(", ")} WHERE id = ?`,
        params
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("PATCH /api/admin/team failed:", err);
    return NextResponse.json({ error: "Failed to update team member" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const id = req.nextUrl.searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Member ID is required" }, { status: 400 });
    }
    if (id === "ADM-1") {
      return NextResponse.json(
        { error: "Primary Super Admin account cannot be deleted." },
        { status: 400 }
      );
    }
    const pool = await getReadyTeamPool();
    await pool.query("DELETE FROM admin_users WHERE id = ?", [id]);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/admin/team failed:", err);
    return NextResponse.json({ error: "Failed to delete team member" }, { status: 500 });
  }
}
