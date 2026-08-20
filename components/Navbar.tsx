"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Flame,
  Trophy,
  Sparkles,
  Search,
  PlusCircle,
  LogIn,
  LogOut,
  Database,
  Award,
  User as UserIcon,
} from "lucide-react";
import AuthModal from "./AuthModal";
import CreatePostModal from "./CreatePostModal";

export interface UserSession {
  id: string;
  username: string;
  email: string;
  reputation?: number;
}

interface NavbarProps {
  onSearchChange?: (query: string) => void;
  onSortChange?: (sort: string) => void;
  activeSort?: string;
  onPostCreated?: () => void;
}

import { Suspense } from "react";

function NavbarContent({
  onSearchChange,
  onSortChange,
  activeSort = "hot",
  onPostCreated,
}: NavbarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [user, setUser] = useState<UserSession | null>(null);
  const [loadingUser, setLoadingUser] = useState(true);
  const [searchQuery, setSearchQuery] = useState(searchParams?.get("search") || "");

  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const fetchCurrentUser = async () => {
    try {
      const res = await fetch("/api/auth/me");
      const data = await res.json();
      if (res.ok && data.user) {
        setUser(data.user);
      } else {
        setUser(null);
      }
    } catch (err) {
      setUser(null);
    } finally {
      setLoadingUser(false);
    }
  };

  useEffect(() => {
    fetchCurrentUser();
  }, []);

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      setUser(null);
      router.refresh();
    } catch (err) {
      console.error(err);
    }
  };

  const handleSearchInput = (val: string) => {
    setSearchQuery(val);
    if (onSearchChange) onSearchChange(val);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-slate-950/80 backdrop-blur-md border-b border-slate-800/80">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
        
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-sky-500 via-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-sky-500/20 group-hover:scale-105 transition-transform">
            <Flame className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="text-base font-black tracking-tight text-white group-hover:text-sky-400 transition-colors">
              Pulse<span className="text-sky-500">Hub</span>
            </span>
            <span className="hidden sm:block text-[10px] font-semibold tracking-wider uppercase text-slate-400 -mt-1">
              Community Platform
            </span>
          </div>
        </Link>

        {/* Search Bar */}
        <div className="flex-1 max-w-md relative hidden md:block">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => handleSearchInput(e.target.value)}
            placeholder="Search posts by title or content..."
            className="w-full pl-10 pr-4 py-2 bg-slate-900/90 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition-all"
          />
        </div>

        {/* Navigation Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          
          {/* ER Diagram Link */}
          <Link
            href="/erd"
            className="hidden sm:flex items-center gap-1.5 px-3 py-2 bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white rounded-xl text-xs font-semibold transition-all"
            title="Database ER Diagram"
          >
            <Database className="w-3.5 h-3.5 text-indigo-400" />
            <span>ERD</span>
          </Link>

          {/* Create Post Button */}
          <button
            onClick={() => {
              if (user) setIsCreateOpen(true);
              else {
                setAuthMode("login");
                setIsAuthOpen(true);
              }
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white rounded-xl text-xs font-semibold shadow-md shadow-sky-500/20 transition-all transform active:scale-95 shrink-0"
          >
            <PlusCircle className="w-4 h-4" />
            <span className="hidden sm:inline">Create Post</span>
          </button>

          {/* Auth State */}
          {loadingUser ? (
            <div className="w-8 h-8 rounded-full bg-slate-800 animate-pulse" />
          ) : user ? (
            <div className="flex items-center gap-2 pl-2 border-l border-slate-800">
              <Link
                href={`/profile/${user.username}`}
                className="flex items-center gap-2 p-1 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-xl transition-all"
              >
                <span className="w-7 h-7 rounded-lg bg-gradient-to-tr from-sky-500 to-indigo-600 flex items-center justify-center text-xs font-bold text-white uppercase">
                  {user.username.charAt(0)}
                </span>
                <div className="hidden lg:block text-left pr-2">
                  <div className="text-xs font-bold text-slate-200 leading-tight">
                    {user.username}
                  </div>
                  <div className="text-[10px] font-mono text-amber-400 flex items-center gap-1">
                    <Award className="w-2.5 h-2.5" />
                    {user.reputation ?? 0} rep
                  </div>
                </div>
              </Link>

              <button
                onClick={handleLogout}
                className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-950/40 rounded-xl transition-colors"
                title="Log Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setAuthMode("login");
                  setIsAuthOpen(true);
                }}
                className="px-3 py-2 text-xs font-semibold text-slate-300 hover:text-white transition-colors"
              >
                Log In
              </button>
              <button
                onClick={() => {
                  setAuthMode("register");
                  setIsAuthOpen(true);
                }}
                className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold border border-slate-700 transition-all"
              >
                Sign Up
              </button>
            </div>
          )}
        </div>

      </div>

      {/* Mobile Search Bar */}
      <div className="px-4 pb-3 md:hidden">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => handleSearchInput(e.target.value)}
            placeholder="Search posts..."
            className="w-full pl-9 pr-4 py-2 bg-slate-900/90 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-sky-500"
          />
        </div>
      </div>

      {/* Modals */}
      <AuthModal
        isOpen={isAuthOpen}
        initialMode={authMode}
        onClose={() => setIsAuthOpen(false)}
        onSuccess={() => {
          fetchCurrentUser();
          if (onPostCreated) onPostCreated();
        }}
      />

      <CreatePostModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onPostCreated={() => {
          if (onPostCreated) onPostCreated();
          fetchCurrentUser();
        }}
      />
    </header>
  );
}

export default function Navbar(props: NavbarProps) {
  return (
    <Suspense fallback={<header className="h-14 bg-slate-950/80 border-b border-slate-800/80" />}>
      <NavbarContent {...props} />
    </Suspense>
  );
}
