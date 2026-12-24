"use client";

import React, { useState } from "react";
import { ImagePlus, Plus, Star, Upload, X } from "lucide-react";

interface ProductImagesBuilderProps {
  mainImage: string;
  images: string[];
  onChange: (nextMain: string, nextImages: string[]) => void;
  onToast?: (msg: string) => void;
}

export function ProductImagesBuilder({
  mainImage,
  images,
  onChange,
  onToast,
}: ProductImagesBuilderProps) {
  const [urlDraft, setUrlDraft] = useState("");
  const [isUploading, setIsUploading] = useState(false);

  // Merge mainImage + images into a deduplicated gallery list
  const gallery: string[] = [];
  if (mainImage && !gallery.includes(mainImage)) gallery.push(mainImage);
  for (const img of images) {
    if (img && !gallery.includes(img)) gallery.push(img);
  }

  const commitGallery = (nextList: string[]) => {
    const clean = nextList.filter(Boolean);
    const nextMain = clean[0] || "";
    onChange(nextMain, clean);
  };

  const handleAddUrl = () => {
    const trimmed = urlDraft.trim();
    if (!trimmed) return;
    if (gallery.includes(trimmed)) {
      setUrlDraft("");
      return;
    }
    commitGallery([...gallery, trimmed]);
    setUrlDraft("");
  };

  const handleMultiUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setIsUploading(true);
    try {
      const uploadedUrls: string[] = [];
      for (const file of files) {
        const fd = new FormData();
        fd.append("file", file);
        const res = await fetch("/api/admin/upload-image", {
          method: "POST",
          body: fd,
        });
        const data = await res.json();
        if (res.ok && data.url) {
          uploadedUrls.push(data.url);
        }
      }
      if (uploadedUrls.length > 0) {
        commitGallery([...gallery, ...uploadedUrls]);
        onToast?.(`Uploaded ${uploadedUrls.length} image(s)!`);
      } else {
        onToast?.("Image upload failed.");
      }
    } catch {
      onToast?.("Image upload failed.");
    } finally {
      setIsUploading(false);
      e.target.value = "";
    }
  };

  const setAsMain = (url: string) => {
    const rest = gallery.filter((g) => g !== url);
    commitGallery([url, ...rest]);
  };

  const removeImage = (url: string) => {
    commitGallery(gallery.filter((g) => g !== url));
  };

  return (
    <div className="p-3 bg-slate-50 border border-sky-200 rounded-xl space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="font-semibold text-slate-800 block text-xs">
            Product Images ({gallery.length}) — URL বা একসাথে একাধিক ছবি আপলোড করুন
          </span>
          <span className="text-[10px] text-slate-500">
            প্রথম ছবিটি মেইন কভার হিসেবে দেখাবে। যেকোনো ছবিতে &ldquo;Set Main&rdquo; ক্লিক করে কভার পরিবর্তন করতে পারবেন।
          </span>
        </div>

        <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-[11px] font-medium cursor-pointer transition shadow-2xs">
          <Upload className="w-3.5 h-3.5" />
          <span>{isUploading ? "Uploading..." : "Upload Multiple Images"}</span>
          <input
            type="file"
            multiple
            accept="image/*"
            disabled={isUploading}
            onChange={handleMultiUpload}
            className="hidden"
          />
        </label>
      </div>

      {/* Paste URL + Add */}
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={urlDraft}
          onChange={(e) => setUrlDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              handleAddUrl();
            }
          }}
          placeholder="Paste image URL (e.g. /products/... or https://...)"
          className="flex-1 px-3 py-2 bg-white border border-sky-200 rounded-xl text-slate-900 text-xs font-mono focus:border-sky-500 focus:outline-none"
        />
        <button
          type="button"
          onClick={handleAddUrl}
          className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-white border border-sky-300 hover:bg-sky-50 text-sky-700 text-xs font-semibold cursor-pointer transition"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add URL</span>
        </button>
      </div>

      {/* Gallery Thumbnails */}
      {gallery.length === 0 ? (
        <div className="py-4 text-center border border-dashed border-sky-300 rounded-xl bg-white/70 text-[11px] text-slate-500 flex flex-col items-center gap-1">
          <ImagePlus className="w-5 h-5 text-sky-500" />
          <span>No images added yet. Upload files or paste URLs above.</span>
        </div>
      ) : (
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
          {gallery.map((url, idx) => {
            const isMain = idx === 0;
            return (
              <div
                key={url}
                className={`relative group rounded-xl overflow-hidden border bg-white ${
                  isMain ? "border-amber-400 ring-2 ring-amber-200" : "border-sky-200"
                }`}
              >
                <div className="aspect-[3/4] bg-slate-100 overflow-hidden">
                  <img src={url} alt={`Product ${idx + 1}`} className="w-full h-full object-cover" />
                </div>

                <button
                  type="button"
                  onClick={() => removeImage(url)}
                  title="Remove image"
                  className="absolute top-1 right-1 w-5 h-5 rounded-full bg-slate-900/75 hover:bg-rose-600 text-white flex items-center justify-center cursor-pointer transition"
                >
                  <X className="w-3 h-3" />
                </button>

                {isMain ? (
                  <span className="absolute bottom-1 left-1 right-1 text-center py-0.5 rounded bg-amber-500 text-white text-[9px] font-bold uppercase tracking-wider flex items-center justify-center gap-0.5">
                    <Star className="w-2.5 h-2.5 fill-white" />
                    Main
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setAsMain(url)}
                    className="absolute bottom-1 left-1 right-1 py-0.5 rounded bg-slate-900/75 hover:bg-sky-600 text-white text-[9px] font-semibold text-center cursor-pointer transition"
                  >
                    Set Main
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
