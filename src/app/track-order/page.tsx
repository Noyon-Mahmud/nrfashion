"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Crown,
  ExternalLink,
  Package,
  Search,
  Truck,
} from "lucide-react";

interface TrackedOrder {
  id: string;
  customerName: string;
  phone: string;
  address: string;
  city: string;
  item: string;
  variant: string;
  price: number;
  deliveryCharge: number;
  advancePaid: number;
  status: string;
  courier: string;
  trackingId?: string;
  date: string;
}

const FALLBACK_ORDERS: TrackedOrder[] = [
  {
    id: "ORD-901",
    customerName: "Sadia Sultana",
    phone: "01712-345678",
    address: "House 12, Road 4, Dhanmondi, Dhaka",
    city: "Inside Dhaka",
    item: "Indian Joypuri 3pcs",
    variant: "Size: M (38-40) • Joypuri Red & Mustard",
    price: 3200,
    deliveryCharge: 80,
    advancePaid: 200,
    status: "Pending",
    courier: "Steadfast Courier",
    date: "Today, 4:20 PM",
  },
  {
    id: "ORD-902",
    customerName: "Nusrat Jahan",
    phone: "01823-456789",
    address: "GEC Circle, East Nasirabad, Chittagong",
    city: "Outside Dhaka",
    item: "Malaysian Readymade Hijab (Set of 3)",
    variant: "Dusty Rose, Champagne, Jet Black",
    price: 1950,
    deliveryCharge: 150,
    advancePaid: 2100,
    status: "Confirmed",
    courier: "Pathao Courier",
    trackingId: "PTH-88301",
    date: "Today, 2:15 PM",
  },
  {
    id: "ORD-903",
    customerName: "Ayesha Siddiqa",
    phone: "01911-223344",
    address: "Sector 7, Road 11, Uttara, Dhaka",
    city: "Inside Dhaka",
    item: "Slab Cotton Khimar (Premium Flow)",
    variant: 'Free Size • Length: 56" • Jet Black',
    price: 1250,
    deliveryCharge: 80,
    advancePaid: 0,
    status: "Shipped",
    courier: "Steadfast Courier",
    trackingId: "ST-49921",
    date: "Yesterday",
  },
];

export default function TrackOrderPage() {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<TrackedOrder | null>(null);
  const [searched, setSearched] = useState(false);

  const lookupOrder = async (rawTerm: string) => {
    const term = rawTerm.trim().toLowerCase().replace(/^#/, "");
    if (!term) return;

    try {
      const res = await fetch(`/api/orders/track?q=${encodeURIComponent(term)}`, { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setResult(data.order || null);
        setSearched(true);
        return;
      }
    } catch {}

    let list: TrackedOrder[] = FALLBACK_ORDERS;
    try {
      const saved = localStorage.getItem("nr_orders");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) list = parsed;
      }
    } catch {}

    const cleanNum = term.replace(/\D/g, "");
    const found = list.find(
      (o) =>
        o.id.toLowerCase() === term ||
        (cleanNum.length >= 6 && o.phone.replace(/\D/g, "").includes(cleanNum))
    );
    setResult(found || null);
    setSearched(true);
  };

  useEffect(() => {
    if (typeof window === "undefined") return;
    const idParam = new URLSearchParams(window.location.search).get("id");
    if (!idParam || !idParam.trim()) return;
    let cancelled = false;
    (async () => {
      const term = idParam.trim().toLowerCase().replace(/^#/, "");
      try {
        const res = await fetch(`/api/orders/track?q=${encodeURIComponent(term)}`, { cache: "no-store" });
        if (res.ok && !cancelled) {
          const data = await res.json();
          setQuery(idParam);
          setResult(data.order || null);
          setSearched(true);
          return;
        }
      } catch {}
      if (!cancelled) {
        setQuery(idParam);
        await lookupOrder(idParam);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    await lookupOrder(query);
  };

  const steps = ["Pending", "Confirmed", "Shipped", "Delivered"];
  const activeStepIdx = result ? steps.indexOf(result.status) : -1;

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#1C1917] font-sans">
      {/* Header */}
      <header className="border-b border-[#E7E2DA] bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-2 text-xs uppercase tracking-widest font-medium text-[#57534E] hover:text-[#1C1917] transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Store</span>
          </Link>

          <Link href="/" className="flex items-center">
            <img
              src="/logo.jpg"
              alt="NR Fashion"
              className="h-12 sm:h-14 w-auto object-contain mix-blend-multiply contrast-125 select-none"
            />
          </Link>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 sm:px-6 py-12 space-y-8">
        <div className="text-center space-y-2">
          <span className="text-[10px] uppercase tracking-[0.25em] text-[#9A7B4F] font-semibold">
            Client Concierge
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-normal text-[#1C1917]">
            Track Your Order
          </h1>
          <p className="text-xs sm:text-sm text-[#57534E]">
            Enter your Order ID (e.g. <span className="font-mono">ORD-903</span>) or Mobile Number to view live dispatch status.
          </p>
        </div>

        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#78716C]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Order ID (ORD-903) or Phone (01911-223344)"
              required
              className="w-full pl-10 pr-4 py-3 bg-white border border-[#D6CFC5] text-xs text-[#1C1917] focus:outline-none focus:border-[#1C1917]"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-3 bg-[#1C1917] hover:bg-[#292524] text-white text-xs uppercase tracking-[0.18em] font-medium transition cursor-pointer"
          >
            Track Parcel
          </button>
        </form>

        {searched && !result && (
          <div className="p-6 bg-white border border-[#E7E2DA] text-center text-xs text-[#57534E] space-y-2">
            <Package className="w-8 h-8 mx-auto text-[#D6CFC5]" />
            <p>
              No order found for &ldquo;<strong>{query}</strong>&rdquo;. Please check your Order ID or mobile number.
            </p>
          </div>
        )}

        {result && (
          <div className="p-6 bg-white border border-[#E7E2DA] shadow-sm space-y-6 text-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E7E2DA] pb-4">
              <div>
                <span className="font-mono text-sm font-bold text-[#9A7B4F]">#{result.id}</span>
                <div className="text-[#57534E] mt-0.5">Ordered {result.date}</div>
              </div>
              <span className="px-3 py-1 bg-[#FAF8F5] border border-[#D6CFC5] text-[#1C1917] font-semibold uppercase tracking-wider text-[10px] self-start sm:self-auto">
                Status: {result.status}
              </span>
            </div>

            {/* 4-Step Progress Timeline */}
            {activeStepIdx !== -1 ? (
              <div className="grid grid-cols-4 gap-2 text-center">
                {steps.map((st, idx) => {
                  const done = idx <= activeStepIdx;
                  return (
                    <div key={st} className="space-y-1.5">
                      <div
                        className={`w-7 h-7 rounded-full mx-auto flex items-center justify-center border ${
                          done
                            ? "bg-[#1C1917] border-[#1C1917] text-[#D4AF37]"
                            : "bg-[#FAF8F5] border-[#D6CFC5] text-[#A8A29E]"
                        }`}
                      >
                        {done ? <CheckCircle2 className="w-4 h-4" /> : <Clock className="w-3.5 h-3.5" />}
                      </div>
                      <div className={`text-[10px] font-medium ${done ? "text-[#1C1917]" : "text-[#A8A29E]"}`}>
                        {st}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-center font-medium">
                This order is currently marked as: {result.status}
              </div>
            )}

            <div className="p-4 bg-[#FAF8F5] border border-[#E7E2DA] space-y-1.5">
              <div className="font-serif text-sm font-medium text-[#1C1917]">{result.item}</div>
              <div className="font-mono text-[11px] text-[#9A7B4F]">{result.variant}</div>
              <div className="text-[#57534E] pt-1">
                Deliver To: <strong>{result.customerName}</strong> • {result.address} ({result.city})
              </div>
              <div className="font-semibold text-[#1C1917] pt-1">
                COD Payable: ৳ {Math.max(0, result.price + result.deliveryCharge - result.advancePaid).toLocaleString()}
              </div>
            </div>

            {result.trackingId && (
              <div className="flex items-center justify-between pt-2 border-t border-[#E7E2DA]">
                <div className="flex items-center gap-2 text-[#44403C]">
                  <Truck className="w-4 h-4 text-[#9A7B4F]" />
                  <span>
                    {result.courier} • <strong className="font-mono">{result.trackingId}</strong>
                  </span>
                </div>
                <a
                  href={
                    result.courier.toLowerCase().includes("pathao")
                      ? `https://merchant.pathao.com/tracking?consignment_id=${result.trackingId}`
                      : `https://steadfast.com.bd/t/${result.trackingId}`
                  }
                  target="_blank"
                  rel="noreferrer"
                  className="px-3.5 py-2 bg-[#1C1917] text-white text-[11px] font-medium flex items-center gap-1.5 hover:bg-[#292524]"
                >
                  <span>Live Courier Tracking</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
