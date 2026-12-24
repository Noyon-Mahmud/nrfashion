import { NextRequest, NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

const UPLOAD_DIR = path.join(process.cwd(), "uploads", "videos");
const ALLOWED_EXTS = new Set([".mp4", ".webm", ".mov", ".m4v"]);
const MAX_BYTES = 50 * 1024 * 1024; // 50 MB

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "No video file provided." }, { status: 400 });
    }

    if (file.size === 0 || file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "Video must be between 1 byte and 50 MB." },
        { status: 400 }
      );
    }

    const origExt = path.extname(file.name || "").toLowerCase();
    const ext = ALLOWED_EXTS.has(origExt) ? origExt : ".mp4";

    await fs.mkdir(UPLOAD_DIR, { recursive: true });
    const filename = `hero-${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`;
    const targetPath = path.join(UPLOAD_DIR, filename);

    const buffer = Buffer.from(await file.arrayBuffer());
    await fs.writeFile(targetPath, buffer);

    return NextResponse.json({
      url: `/api/media/${filename}`,
      filename,
      size: file.size,
    });
  } catch (err) {
    console.error("Video upload failed:", err);
    return NextResponse.json({ error: "Failed to upload video." }, { status: 500 });
  }
}
