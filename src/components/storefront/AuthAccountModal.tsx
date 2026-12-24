"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Crown,
  Eye,
  EyeOff,
  Heart,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  MapPin,
  MessageCircle,
  Package,
  Phone,
  ShieldCheck,
  User,
  X,
} from "lucide-react";
import { formatBdWhatsAppUrl, StoreProduct } from "@/lib/storeData";

export interface CustomerUser {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  address: string;
  city: "Inside Dhaka" | "Outside Dhaka";
}

export interface CustomerOrderSummary {
  id: string;
  item: string;
  variant: string;
  quantity: number;
  price: number;
  deliveryCharge: number;
  advancePaid: number;
  paymentMethod: string;
  status: string;
  courier: string;
  trackingId: string | null;
  date: string;
}

interface AuthAccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: CustomerUser | null;
  orders: CustomerOrderSummary[];
  wishlistProducts?: StoreProduct[];
  supportPhone?: string;
  onSelectProduct?: (product: StoreProduct) => void;
  onAuthSuccess: (user: CustomerUser) => void;
  onLogout: () => void;
  onShowToast: (msg: string) => void;
}

export function AuthAccountModal({
  isOpen,
  onClose,
  user,
  orders,
  wishlistProducts = [],
  supportPhone = "+880 1679-352270",
  onSelectProduct,
  onAuthSuccess,
  onLogout,
  onShowToast,
}: AuthAccountModalProps) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [accountTab, setAccountTab] = useState<
    "overview" | "orders" | "wishlist" | "profile" | "support"
  >("overview");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Login / Register fields
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState<"Inside Dhaka" | "Outside Dhaka">("Inside Dhaka");

  // Profile edit fields
  const [editName, setEditName] = useState(user?.name || "");
  const [editEmail, setEditEmail] = useState(user?.email || "");
  const [editAddress, setEditAddress] = useState(user?.address || "");
  const [editCity, setEditCity] = useState<"Inside Dhaka" | "Outside Dhaka">(
    user?.city || "Inside Dhaka"
  );

  React.useEffect(() => {
    if (user) {
      setEditName(user.name);
      setEditEmail(user.email || "");
      setEditAddress(user.address || "");
      setEditCity(user.city || "Inside Dhaka");
    }
  }, [user]);

  if (!isOpen) return null;

  const totalSpent = orders.reduce((s, o) => s + o.price + o.deliveryCharge, 0);
  const tierLabel =
    totalSpent >= 10000 ? "VIP Platinum" : orders.length >= 2 ? "Gold Loyal" : "Member";

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Sign in failed.");
        return;
      }
      onAuthSuccess(data.user);
      setPassword("");
      onShowToast(`Welcome back, ${data.user.name}`);
      onClose();
    } catch {
      setErrorMsg("Network error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, email, password, address, city }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Registration failed.");
        return;
      }
      onAuthSuccess(data.user);
      setPassword("");
      onShowToast(`Account created! Welcome, ${data.user.name}`);
      onClose();
    } catch {
      setErrorMsg("Network error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editName,
          email: editEmail,
          address: editAddress,
          city: editCity,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Could not update profile.");
        return;
      }
      onAuthSuccess(data.user);
      onShowToast("Saved delivery profile");
    } catch {
      setErrorMsg("Network error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white border border-[#E7E2DA] w-full max-w-2xl p-5 sm:p-6 space-y-4 shadow-2xl max-h-[92vh] overflow-y-auto text-xs">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E7E2DA] pb-3">
          <div>
            <span className="text-[10px] text-[#9A7B4F] uppercase font-semibold tracking-widest">
              {user ? `User Dashboard · ${tierLabel}` : "NR Fashion · Customer Portal"}
            </span>
            <h3 className="font-serif text-xl font-medium text-[#1C1917]">
              {user ? `Welcome, ${user.name}` : mode === "login" ? "Sign In" : "Create Account"}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#78716C] hover:text-[#1C1917] hover:bg-[#FAF8F5] cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {!user ? (
          <>
            {/* Mode Switch */}
            <div className="grid grid-cols-2 gap-2 p-1 bg-[#FAF8F5] border border-[#E7E2DA]">
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setErrorMsg("");
                }}
                className={`py-2 text-[11px] uppercase tracking-wider font-semibold transition cursor-pointer ${
                  mode === "login"
                    ? "bg-[#1C1917] text-white"
                    : "text-[#57534E] hover:text-[#1C1917]"
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("register");
                  setErrorMsg("");
                }}
                className={`py-2 text-[11px] uppercase tracking-wider font-semibold transition cursor-pointer ${
                  mode === "register"
                    ? "bg-[#1C1917] text-white"
                    : "text-[#57534E] hover:text-[#1C1917]"
                }`}
              >
                Register
              </button>
            </div>

            {errorMsg && (
              <div className="p-2.5 bg-red-50 border border-red-200 text-red-700 text-[11px]">
                {errorMsg}
              </div>
            )}

            {mode === "login" ? (
              <form onSubmit={handleLogin} className="space-y-3">
                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-[#57534E] mb-1 font-medium">
                    Mobile Number
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="01XXXXXXXXX"
                    className="w-full px-3 py-2.5 border border-[#E7E2DA] bg-[#FAF8F5] focus:bg-white focus:border-[#1C1917] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-[#57534E] mb-1 font-medium">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full px-3 py-2.5 pr-10 border border-[#E7E2DA] bg-[#FAF8F5] focus:bg-white focus:border-[#1C1917] outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#78716C] hover:text-[#1C1917] cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 bg-[#1C1917] hover:bg-black text-white uppercase tracking-[0.18em] text-[11px] font-semibold transition cursor-pointer disabled:opacity-60"
                >
                  {isSubmitting ? "Signing In..." : "Sign In"}
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-[#57534E] mb-1 font-medium">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Sadia Rahman"
                      className="w-full px-3 py-2.5 border border-[#E7E2DA] bg-[#FAF8F5] focus:bg-white focus:border-[#1C1917] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-[#57534E] mb-1 font-medium">
                      Mobile Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="01XXXXXXXXX"
                      className="w-full px-3 py-2.5 border border-[#E7E2DA] bg-[#FAF8F5] focus:bg-white focus:border-[#1C1917] outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-[#57534E] mb-1 font-medium">
                    Email (Optional)
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3 py-2.5 border border-[#E7E2DA] bg-[#FAF8F5] focus:bg-white focus:border-[#1C1917] outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-[#57534E] mb-1 font-medium">
                      Delivery Zone
                    </label>
                    <select
                      value={city}
                      onChange={(e) =>
                        setCity(e.target.value === "Outside Dhaka" ? "Outside Dhaka" : "Inside Dhaka")
                      }
                      className="w-full px-3 py-2.5 border border-[#E7E2DA] bg-[#FAF8F5] focus:bg-white focus:border-[#1C1917] outline-none"
                    >
                      <option value="Inside Dhaka">Inside Dhaka</option>
                      <option value="Outside Dhaka">Outside Dhaka</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-[#57534E] mb-1 font-medium">
                      Password *
                    </label>
                    <input
                      type="password"
                      required
                      minLength={4}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Min 4 characters"
                      className="w-full px-3 py-2.5 border border-[#E7E2DA] bg-[#FAF8F5] focus:bg-white focus:border-[#1C1917] outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-[#57534E] mb-1 font-medium">
                    Saved Delivery Address (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="House, Road, Area, Thana..."
                    className="w-full px-3 py-2 border border-[#E7E2DA] bg-[#FAF8F5] focus:bg-white focus:border-[#1C1917] outline-none resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 bg-[#1C1917] hover:bg-black text-white uppercase tracking-[0.18em] text-[11px] font-semibold transition cursor-pointer disabled:opacity-60"
                >
                  {isSubmitting ? "Creating Account..." : "Create Account"}
                </button>
              </form>
            )}

            {/* Guest Checkout Reassurance */}
            <div className="p-3 bg-[#FAF8F5] border border-[#E7E2DA] flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#9A7B4F] shrink-0 mt-0.5" />
              <div className="space-y-1 text-[11px] text-[#57534E]">
                <p className="font-medium text-[#1C1917]">
                  লগইন ছাড়াও অর্ডার করতে পারবেন (Guest Checkout)
                </p>
                <p>
                  অ্যাকাউন্ট না করেও যেকোনো প্রোডাক্ট ব্যাগে যোগ করে সরাসরি অর্ডার কনফার্ম করতে পারবেন।
                </p>
              </div>
            </div>
          </>
        ) : (
          /* Logged-In User Dashboard */
          <div className="space-y-4">
            {/* Profile Summary Banner */}
            <div className="p-3.5 bg-gradient-to-r from-[#FAF8F5] to-[#F3EFE8] border border-[#E7E2DA] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-full bg-[#1C1917] text-[#D4AF37] flex items-center justify-center shrink-0">
                  <Crown className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="font-semibold text-[#1C1917] truncate flex items-center gap-2">
                    <span>{user.name}</span>
                    <span className="px-2 py-0.5 rounded-full bg-[#D4AF37]/20 text-[#9A7B4F] text-[10px] font-semibold">
                      {tierLabel}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#78716C] flex items-center gap-2">
                    <span className="inline-flex items-center gap-1">
                      <Phone className="w-3 h-3" /> {user.phone}
                    </span>
                    <span>· {user.city}</span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={onLogout}
                className="inline-flex items-center gap-1 px-3 py-1.5 bg-white border border-[#E7E2DA] hover:border-[#1C1917] text-[10px] uppercase tracking-wider font-semibold text-[#57534E] hover:text-[#1C1917] cursor-pointer"
              >
                <LogOut className="w-3 h-3" />
                <span>Sign Out</span>
              </button>
            </div>

            {/* 5 User Dashboard Menu Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {[
                { id: "overview", label: "ড্যাশবোর্ড", icon: LayoutDashboard },
                { id: "orders", label: `অর্ডার (${orders.length})`, icon: Package },
                { id: "wishlist", label: `পছন্দ (${wishlistProducts.length})`, icon: Heart },
                { id: "profile", label: "ঠিকানা", icon: MapPin },
                { id: "support", label: "সাপোর্ট", icon: HelpCircle },
              ].map((t) => {
                const Icon = t.icon;
                const active = accountTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setAccountTab(t.id as typeof accountTab)}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 text-[11px] font-semibold transition shrink-0 cursor-pointer border ${
                      active
                        ? "bg-[#1C1917] text-white border-[#1C1917]"
                        : "bg-[#FAF8F5] text-[#57534E] border-[#E7E2DA] hover:border-[#1C1917]"
                    }`}
                  >
                    <Icon className={`w-3.5 h-3.5 ${active ? "text-[#D4AF37]" : "text-[#9A7B4F]"}`} />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Tab 1: Overview */}
            {accountTab === "overview" && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div className="p-3 bg-[#FAF8F5] border border-[#E7E2DA]">
                    <div className="text-[10px] text-[#78716C] uppercase">মোট অর্ডার</div>
                    <div className="font-serif text-lg font-semibold text-[#1C1917]">
                      {orders.length}
                    </div>
                  </div>
                  <div className="p-3 bg-[#FAF8F5] border border-[#E7E2DA]">
                    <div className="text-[10px] text-[#78716C] uppercase">মোট কেনাকাটা</div>
                    <div className="font-serif text-lg font-semibold text-[#9A7B4F]">
                      ৳ {totalSpent.toLocaleString()}
                    </div>
                  </div>
                  <div className="p-3 bg-[#FAF8F5] border border-[#E7E2DA]">
                    <div className="text-[10px] text-[#78716C] uppercase">উইশলিস্ট</div>
                    <div className="font-serif text-lg font-semibold text-[#1C1917]">
                      {wishlistProducts.length}
                    </div>
                  </div>
                  <div className="p-3 bg-[#FAF8F5] border border-[#E7E2DA]">
                    <div className="text-[10px] text-[#78716C] uppercase">ডেলিভারি জোন</div>
                    <div className="font-medium text-xs text-[#1C1917] mt-1">{user.city}</div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setAccountTab("orders")}
                    className="p-3 border border-[#E7E2DA] hover:border-[#1C1917] bg-white text-left flex items-center justify-between cursor-pointer transition"
                  >
                    <div>
                      <div className="font-semibold text-[#1C1917]">আমার অর্ডারসমূহ দেখুন</div>
                      <div className="text-[10px] text-[#78716C]">লাইভ কুরিয়ার ও ডেলিভারি স্ট্যাটাস</div>
                    </div>
                    <Package className="w-4 h-4 text-[#9A7B4F]" />
                  </button>
                  <Link
                    href="/track-order"
                    onClick={onClose}
                    className="p-3 border border-[#E7E2DA] hover:border-[#1C1917] bg-white flex items-center justify-between transition"
                  >
                    <div>
                      <div className="font-semibold text-[#1C1917]">অর্ডার ট্র্যাক করুন</div>
                      <div className="text-[10px] text-[#78716C]">Steadfast / Pathao ট্র্যাকিং</div>
                    </div>
                    <User className="w-4 h-4 text-[#9A7B4F]" />
                  </Link>
                </div>
              </div>
            )}

            {/* Tab 2: My Orders */}
            {accountTab === "orders" && (
              <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                {orders.length === 0 ? (
                  <div className="py-8 text-center text-[#78716C] space-y-2">
                    <Package className="w-6 h-6 mx-auto text-[#B59461]" />
                    <p>আপনার {user.phone} নাম্বারে এখনো কোনো অর্ডার নেই।</p>
                  </div>
                ) : (
                  orders.map((ord) => (
                    <div
                      key={ord.id}
                      className="p-3 border border-[#E7E2DA] bg-[#FAF8F5] space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono font-semibold text-[#1C1917]">{ord.id}</span>
                        <span className="px-2 py-0.5 text-[10px] uppercase tracking-wider font-semibold bg-white border border-[#E7E2DA] text-[#9A7B4F]">
                          {ord.status}
                        </span>
                      </div>
                      <div className="text-[11px] text-[#44403C] font-medium">{ord.item}</div>
                      <div className="flex items-center justify-between text-[11px] text-[#78716C]">
                        <span>{ord.date}</span>
                        <span className="font-mono font-semibold text-[#1C1917]">
                          ৳ {(ord.price + ord.deliveryCharge).toLocaleString()}
                        </span>
                      </div>
                      {ord.trackingId && (
                        <div className="text-[10px] text-[#57534E] pt-1 border-t border-[#E7E2DA]">
                          Courier: {ord.courier} · Tracking:{" "}
                          <span className="font-mono font-semibold">{ord.trackingId}</span>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}

            {/* Tab 3: Wishlist */}
            {accountTab === "wishlist" && (
              <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                {wishlistProducts.length === 0 ? (
                  <div className="py-8 text-center text-[#78716C] space-y-2">
                    <Heart className="w-6 h-6 mx-auto text-[#B59461]" />
                    <p>আপনার পছন্দের তালিকায় এখনো কোনো প্রোডাক্ট নেই।</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {wishlistProducts.map((item) => (
                      <div
                        key={item.id}
                        className="p-2.5 border border-[#E7E2DA] bg-[#FAF8F5] flex items-center gap-3"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-12 h-14 object-cover border border-[#E7E2DA] shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="font-serif font-medium text-[#1C1917] truncate">
                            {item.name}
                          </div>
                          <div className="font-mono text-[11px] font-semibold text-[#9A7B4F]">
                            ৳ {item.price.toLocaleString()}
                          </div>
                          {onSelectProduct && (
                            <button
                              type="button"
                              onClick={() => {
                                onClose();
                                onSelectProduct(item);
                              }}
                              className="mt-1 text-[10px] uppercase tracking-wider font-semibold text-[#1C1917] underline cursor-pointer"
                            >
                              View Product →
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Tab 4: Saved Address */}
            {accountTab === "profile" && (
              <form onSubmit={handleSaveProfile} className="space-y-3">
                {errorMsg && (
                  <div className="p-2 bg-red-50 border border-red-200 text-red-700 text-[11px]">
                    {errorMsg}
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-[#57534E] mb-1 font-medium">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="w-full px-3 py-2 border border-[#E7E2DA] bg-[#FAF8F5] focus:bg-white focus:border-[#1C1917] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-[#57534E] mb-1 font-medium">
                      Email
                    </label>
                    <input
                      type="email"
                      value={editEmail}
                      onChange={(e) => setEditEmail(e.target.value)}
                      placeholder="Optional"
                      className="w-full px-3 py-2 border border-[#E7E2DA] bg-[#FAF8F5] focus:bg-white focus:border-[#1C1917] outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-[#57534E] mb-1 font-medium">
                    Delivery Zone
                  </label>
                  <select
                    value={editCity}
                    onChange={(e) =>
                      setEditCity(
                        e.target.value === "Outside Dhaka" ? "Outside Dhaka" : "Inside Dhaka"
                      )
                    }
                    className="w-full px-3 py-2 border border-[#E7E2DA] bg-[#FAF8F5] focus:bg-white focus:border-[#1C1917] outline-none"
                  >
                    <option value="Inside Dhaka">Inside Dhaka</option>
                    <option value="Outside Dhaka">Outside Dhaka</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-[#57534E] mb-1 font-medium">
                    Default Delivery Address
                  </label>
                  <textarea
                    rows={2}
                    value={editAddress}
                    onChange={(e) => setEditAddress(e.target.value)}
                    placeholder="House, Road, Area..."
                    className="w-full px-3 py-2 border border-[#E7E2DA] bg-[#FAF8F5] focus:bg-white focus:border-[#1C1917] outline-none resize-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-2.5 bg-[#1C1917] hover:bg-black text-white uppercase tracking-[0.16em] text-[11px] font-semibold transition cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{isSubmitting ? "Saving..." : "Save Profile"}</span>
                </button>
              </form>
            )}

            {/* Tab 5: Support & Help */}
            {accountTab === "support" && (
              <div className="space-y-3">
                <a
                  href={formatBdWhatsAppUrl(
                    supportPhone,
                    `Assalamu Alaikum! Ami ${user.name} (${user.phone}) amar order niye kotha bolte chai.`
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="p-3.5 bg-[#FAF8F5] border border-[#E7E2DA] hover:border-[#1C1917] flex items-center justify-between transition"
                >
                  <div className="flex items-center gap-3">
                    <MessageCircle className="w-5 h-5 text-emerald-700" />
                    <div>
                      <div className="font-semibold text-[#1C1917]">WhatsApp সাপোর্ট</div>
                      <div className="text-[11px] text-[#78716C]">{supportPhone}</div>
                    </div>
                  </div>
                  <span className="text-[10px] uppercase tracking-wider font-semibold text-[#9A7B4F]">
                    Chat Now →
                  </span>
                </a>

                <Link
                  href="/track-order"
                  onClick={onClose}
                  className="p-3.5 bg-[#FAF8F5] border border-[#E7E2DA] hover:border-[#1C1917] flex items-center justify-between transition"
                >
                  <div className="flex items-center gap-3">
                    <Package className="w-5 h-5 text-[#9A7B4F]" />
                    <div>
                      <div className="font-semibold text-[#1C1917]">ফুল অর্ডার ট্র্যাকার</div>
                      <div className="text-[11px] text-[#78716C]">
                        অর্ডার আইডি বা মোবাইল নাম্বার দিয়ে অর্ডার খুঁজুন
                      </div>
                    </div>
                  </div>
                  <span className="text-[10px] uppercase tracking-wider font-semibold text-[#9A7B4F]">
                    Open →
                  </span>
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
