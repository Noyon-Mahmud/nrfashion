"use client";

import React, { useState } from "react";
import { MessageSquarePlus, Star } from "lucide-react";
import { ProductReview } from "@/lib/storeData";

interface ProductReviewsSectionProps {
  productId: string;
  productName: string;
  reviews: ProductReview[];
  showReviews: boolean;
  defaultReviewerName?: string;
  onReviewAdded: (review: ProductReview) => void;
}

export function ProductReviewsSection({
  productId,
  productName,
  reviews,
  showReviews,
  defaultReviewerName = "",
  onReviewAdded,
}: ProductReviewsSectionProps) {
  const [isWriting, setIsWriting] = useState(false);
  const [name, setName] = useState(defaultReviewerName);
  const [location, setLocation] = useState("Dhaka");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  if (!showReviews) return null;

  const productReviews = reviews.filter((r) => r.productId === productId && r.isApproved);
  const avgRating =
    productReviews.length > 0
      ? (
          productReviews.reduce((sum, r) => sum + r.rating, 0) / productReviews.length
        ).toFixed(1)
      : null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          reviewerName: name,
          location,
          rating,
          comment,
          isApproved: true,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.review) {
        setErrorMsg(data.error || "Could not submit review.");
        return;
      }
      onReviewAdded(data.review);
      setComment("");
      setRating(5);
      setIsWriting(false);
    } catch {
      setErrorMsg("Network error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-5 sm:p-6 border-t border-[#E7E2DA] bg-white space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-[10px] uppercase tracking-[0.22em] text-[#9A7B4F] font-semibold block">
            Verified Customer Feedback
          </span>
          <div className="flex items-center gap-2 mt-0.5">
            <h4 className="font-serif text-lg text-[#1C1917]">
              Reviews for {productName}
            </h4>
            {avgRating && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#FAF8F5] border border-[#E7E2DA] text-[11px] font-medium text-[#1C1917]">
                <Star className="w-3 h-3 fill-[#D4AF37] text-[#D4AF37]" />
                {avgRating} ({productReviews.length})
              </span>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsWriting(!isWriting)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#1C1917]/30 hover:border-[#1C1917] text-[11px] uppercase tracking-[0.14em] font-medium text-[#1C1917] transition cursor-pointer"
        >
          <MessageSquarePlus className="w-3.5 h-3.5 text-[#9A7B4F]" />
          <span>{isWriting ? "Cancel" : "Write a Review"}</span>
        </button>
      </div>

      {isWriting && (
        <form
          onSubmit={handleSubmit}
          className="p-4 bg-[#FAF8F5] border border-[#E7E2DA] space-y-3 text-xs"
        >
          {errorMsg && (
            <div className="p-2 bg-red-50 border border-red-200 text-red-700 text-[11px]">
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-[#57534E] mb-1 font-medium">
                Your Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Sadia Rahman"
                className="w-full px-3 py-2 border border-[#E7E2DA] bg-white focus:border-[#1C1917] outline-none"
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-[#57534E] mb-1 font-medium">
                Area / City
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Dhanmondi, Dhaka"
                className="w-full px-3 py-2 border border-[#E7E2DA] bg-white focus:border-[#1C1917] outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] uppercase tracking-wider text-[#57534E] mb-1 font-medium">
              Rating
            </label>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className="p-1 cursor-pointer"
                  aria-label={`${star} stars`}
                >
                  <Star
                    className={`w-4 h-4 ${
                      star <= rating
                        ? "fill-[#D4AF37] text-[#D4AF37]"
                        : "text-[#D6CFC5]"
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-[10px] uppercase tracking-wider text-[#57534E] mb-1 font-medium">
              Your Review *
            </label>
            <textarea
              rows={2}
              required
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share your experience with the fabric, fit, and delivery..."
              className="w-full px-3 py-2 border border-[#E7E2DA] bg-white focus:border-[#1C1917] outline-none resize-none"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="px-5 py-2.5 bg-[#1C1917] hover:bg-black text-white uppercase tracking-[0.16em] text-[11px] font-semibold transition cursor-pointer disabled:opacity-60"
          >
            {isSubmitting ? "Submitting..." : "Submit Review"}
          </button>
        </form>
      )}

      {productReviews.length === 0 ? (
        <p className="text-xs text-[#78716C] py-2">
          No reviews yet for this piece. Be the first to share your feedback!
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {productReviews.map((rev) => (
            <div
              key={rev.id}
              className="p-3.5 bg-[#FAF8F5] border border-[#E7E2DA] space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-0.5 text-[#D4AF37]">
                  {Array.from({ length: rev.rating }).map((_, idx) => (
                    <Star key={idx} className="w-3 h-3 fill-[#D4AF37]" />
                  ))}
                </div>
                <span className="text-[10px] text-[#78716C]">{rev.location}</span>
              </div>
              <p className="text-xs text-[#44403C] leading-relaxed">
                &ldquo;{rev.comment}&rdquo;
              </p>
              <div className="text-[11px] font-serif font-medium text-[#1C1917] pt-0.5">
                — {rev.reviewerName}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
