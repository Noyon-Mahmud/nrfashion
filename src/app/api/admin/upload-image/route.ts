import { NextRequest, NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

const UPLOAD_DIR = path.join(process.cwd(), "uploads", "images");
const ALLOWED_EXTS = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif", ".svg"]);
const MAX_BYTES = 10 * 1024 * 1024; // 10 MB

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "No image file provided." }, { status: 400 });
    }

    if (file.size === 0 || file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "Image must be between 1 byte and 10 MB." },
        { status: 400 }
      );
    }

    const origExt = path.extname(file.name || "").toLowerCase();
    const ext = ALLOWED_EXTS.has(origExt) ? origExt : ".jpg";

    await fs.mkdir(UPLOAD_DIR, { recursive: true });
    const filename = `img-${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`;
    const targetPath = path.join(UPLOAD_DIR, filename);

    const buffer = Buffer.from(await file.arrayBuffer());
    await fs.writeFile(targetPath, buffer);

    return NextResponse.json({
      url: `/api/media/${filename}`,
      filename,
      size: file.size,
    });
  } catch (err) {
    console.error("Image upload failed:", err);
    return NextResponse.json({ error: "Failed to upload image." }, { status: 500 });
  }
}
