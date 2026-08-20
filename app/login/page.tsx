"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import { LogIn, ArrowLeft, Zap, CheckCircle2, Flame } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Login failed");

      router.push("/");
      router.refresh();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = async (user: string) => {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: user, password: "password123" }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Quick login failed");

      router.push("/");
      router.refresh();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 my-auto">
        <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden text-slate-100 p-6 space-y-6">
          
          {/* Header */}
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-sky-500 via-indigo-500 to-purple-600 flex items-center justify-center mx-auto shadow-lg shadow-sky-500/20">
              <Flame className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-black text-slate-100">Welcome Back to PulseHub</h1>
            <p className="text-xs text-slate-400">Sign in to your account to create posts, vote, and comment.</p>
          </div>

          {error && (
            <div className="p-3 bg-red-950/70 border border-red-800/80 rounded-xl text-red-300 text-xs font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">
                Username or Email
              </label>
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="e.g. ben or ben@example.com"
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition-all"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white font-semibold rounded-xl text-sm shadow-lg shadow-sky-500/20 transition-all transform active:scale-95 disabled:opacity-50"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          {/* Quick Demo Login */}
          <div className="pt-4 border-t border-slate-800">
            <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400 mb-2.5 flex items-center gap-1.5 justify-center">
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              Quick Demo Login Presets
            </p>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleQuickLogin("ben")}
                disabled={loading}
                className="px-2.5 py-2 bg-slate-950 hover:bg-slate-800 border border-slate-700/60 rounded-xl text-xs font-medium text-sky-400 hover:text-sky-300 transition-all flex items-center justify-center gap-1"
              >
                <CheckCircle2 className="w-3 h-3 text-sky-400" />
                ben
              </button>
              <button
                type="button"
                onClick={() => handleQuickLogin("alice")}
                disabled={loading}
                className="px-2.5 py-2 bg-slate-950 hover:bg-slate-800 border border-slate-700/60 rounded-xl text-xs font-medium text-indigo-400 hover:text-indigo-300 transition-all flex items-center justify-center gap-1"
              >
                alice
              </button>
              <button
                type="button"
                onClick={() => handleQuickLogin("bob")}
                disabled={loading}
                className="px-2.5 py-2 bg-slate-950 hover:bg-slate-800 border border-slate-700/60 rounded-xl text-xs font-medium text-emerald-400 hover:text-emerald-300 transition-all flex items-center justify-center gap-1"
              >
                bob
              </button>
            </div>
          </div>

          <div className="text-center text-xs text-slate-400">
            Don't have an account?{" "}
            <Link href="/register" className="text-sky-400 hover:underline font-semibold">
              Sign Up
            </Link>
          </div>

        </div>
      </main>
    </div>
  );
}
