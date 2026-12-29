"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Lock,
  Mail,
  Eye,
  EyeOff,
  Crown,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
} from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleQuickFill = () => {
    setEmail("admin@nrfashionbd.com");
    setPassword("admin12345");
    setErrorMessage("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (!email || !password) {
      setErrorMessage("Please enter both email and password.");
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await res.json();
      if (!res.ok || !data.user) {
        setIsLoading(false);
        setErrorMessage(data.error || "Invalid credentials. Please check your email & password.");
        return;
      }
      if (typeof window !== "undefined") {
        localStorage.setItem(
          "nr_admin_session",
          JSON.stringify({
            id: data.user.id,
            user: data.user.user,
            email: data.user.email,
            role: data.user.role,
            permissions: data.user.permissions,
            loginTime: new Date().toISOString(),
          })
        );
      }
      router.push("/admin/dashboard");
    } catch {
      setIsLoading(false);
      setErrorMessage("Network error. Please try again.");
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[#0c0a09] text-stone-100 p-4 sm:p-6 relative overflow-hidden font-sans selection:bg-[#c5a880] selection:text-black">
      {/* Ambient Luxury Warm Glow in Background */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[550px] bg-[#d4af37]/6 rounded-full blur-[140px] pointer-events-none" />

      {/* Main Container */}
      <div className="w-full max-w-md relative z-10">
        {/* Brand Header on Top */}
        <div className="text-center mb-8">
          <img
            src="/logo.jpg"
            alt="NR Fashion"
            className="h-20 w-auto mx-auto object-contain invert brightness-125 contrast-125 mix-blend-screen select-none mb-2"
          />
          <p className="text-stone-400 text-xs sm:text-sm mt-1 tracking-wide">
            Admin Management Portal
          </p>
        </div>

        {/* Login Card */}
        <div className="bg-stone-900/70 border border-stone-800/90 rounded-2xl p-6 sm:p-9 shadow-2xl backdrop-blur-xl">
          <div className="mb-6">
            <h2 className="text-xl sm:text-2xl font-serif text-stone-100 font-normal">
              Sign In
            </h2>
            <p className="text-stone-400 text-xs sm:text-sm mt-1">
              Enter your admin credentials to access your dashboard.
            </p>
          </div>

          {/* Error Message */}
          {errorMessage && (
            <div className="mb-5 p-3 rounded-xl bg-red-950/40 border border-red-800/50 flex items-start gap-2.5 text-red-200 text-xs">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div>
              <label className="block text-xs uppercase tracking-wider text-stone-300 font-medium mb-1.5">
                Admin Email
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-stone-500">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@nrfashionbd.com"
                  required
                  className="w-full pl-10 pr-4 py-2.5 bg-stone-950/90 border border-stone-800 rounded-xl text-stone-100 text-sm placeholder:text-stone-600 focus:outline-none focus:border-[#d4af37] focus:ring-1 focus:ring-[#d4af37] transition duration-200"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs uppercase tracking-wider text-stone-300 font-medium">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => alert("Please use the 1-Click Demo Fill button below.")}
                  className="text-xs text-[#d4af37] hover:underline"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-stone-500">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  required
                  className="w-full pl-10 pr-11 py-2.5 bg-stone-950/90 border border-stone-800 rounded-xl text-stone-100 text-sm placeholder:text-stone-600 focus:outline-none focus:border-[#d4af37] focus:ring-1 focus:ring-[#d4af37] transition duration-200"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-stone-500 hover:text-stone-300 transition"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Remember Me */}
            <div className="flex items-center pt-1">
              <label className="flex items-center gap-2 cursor-pointer text-xs text-stone-400 hover:text-stone-300 select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-stone-700 bg-stone-950 text-[#d4af37] focus:ring-[#d4af37]/40 accent-[#d4af37]"
                />
                <span>Remember me on this browser</span>
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-2 py-3 px-6 rounded-xl font-medium text-sm tracking-wide bg-gradient-to-r from-[#c5a880] to-[#d4af37] hover:from-[#d2b68e] hover:to-[#dfbb45] text-stone-950 shadow-lg shadow-[#d4af37]/20 flex items-center justify-center gap-2 transition duration-200 disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-stone-950 border-t-transparent rounded-full animate-spin" />
                  <span>Signing In...</span>
                </>
              ) : (
                <>
                  <span>Sign In to Admin Console</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Quick Demo Fill Box */}
          <div className="mt-6 pt-5 border-t border-stone-800/80">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-3 rounded-xl bg-stone-950/80 border border-stone-800/70">
              <div className="space-y-0.5 min-w-0">
                <div className="text-[11px] uppercase tracking-wider text-stone-400 font-semibold flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Demo Credentials</span>
                </div>
                <div className="text-xs text-stone-300 font-mono truncate">
                  admin@nrfashionbd.com <span className="text-stone-600">•</span> admin12345
                </div>
              </div>

              <button
                type="button"
                onClick={handleQuickFill}
                className="px-3 py-1.5 text-xs font-medium rounded-lg bg-stone-800 hover:bg-stone-700 text-[#e2c9a2] border border-[#d4af37]/30 transition shrink-0 cursor-pointer self-start sm:self-auto"
              >
                1-Click Fill
              </button>
            </div>
          </div>

          {/* Security Note */}
          <div className="mt-5 flex items-center justify-center gap-2 text-[11px] text-stone-500">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            <span>256-bit TLS Protected • NR Fashion</span>
          </div>
        </div>
      </div>
    </div>
  );
}
