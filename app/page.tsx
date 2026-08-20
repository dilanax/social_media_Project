"use client";

import { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import PostCard, { PostData } from "@/components/PostCard";
import AuthModal from "@/components/AuthModal";
import { Flame, Trophy, Sparkles, Filter, AlertCircle, RefreshCw } from "lucide-react";

export default function HomePage() {
  const [posts, setPosts] = useState<PostData[]>([]);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState("hot");
  const [search, setSearch] = useState("");
  const [currentUser, setCurrentUser] = useState<{ id: string; username: string; reputation?: number } | null>(null);

  const [isAuthOpen, setIsAuthOpen] = useState(false);

  const fetchCurrentUser = async () => {
    try {
      const res = await fetch("/api/auth/me");
      const data = await res.json();
      if (res.ok && data.user) {
        setCurrentUser(data.user);
      } else {
        setCurrentUser(null);
      }
    } catch (err) {
      setCurrentUser(null);
    }
  };

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("sort", sort);
      if (search.trim()) params.set("search", search.trim());

      const res = await fetch(`/api/posts?${params.toString()}`);
      const data = await res.json();
      if (res.ok) {
        setPosts(data.posts || []);
      }
    } catch (err) {
      console.error("Failed to fetch posts", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCurrentUser();
  }, []);

  useEffect(() => {
    fetchPosts();
  }, [sort, search]);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Navbar */}
      <Navbar
        activeSort={sort}
        onSortChange={(s) => setSort(s)}
        onSearchChange={(q) => setSearch(q)}
        onPostCreated={() => {
          fetchPosts();
          fetchCurrentUser();
        }}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
        
        {/* Banner / Header Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-slate-900/60 border border-slate-800 rounded-2xl backdrop-blur-sm">
          <div>
            <h1 className="text-lg sm:text-xl font-black text-slate-100 flex items-center gap-2">
              Community Feed
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Discover posts ranked by votes, discussion activity, and decay over post age.
            </p>
          </div>

          {/* Feed Filter Tabs */}
          <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800 self-start sm:self-auto">
            <button
              onClick={() => setSort("hot")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                sort === "hot"
                  ? "bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow-md shadow-orange-500/20"
                  : "text-slate-400 hover:text-slate-200"
              }`}
              title="Hacker News / Reddit style gravity decay score algorithm"
            >
              <Flame className="w-3.5 h-3.5" />
              <span>Hot</span>
            </button>

            <button
              onClick={() => setSort("top")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                sort === "top"
                  ? "bg-gradient-to-r from-sky-500 to-indigo-600 text-white shadow-md shadow-sky-500/20"
                  : "text-slate-400 hover:text-slate-200"
              }`}
              title="Highest net upvotes count"
            >
              <Trophy className="w-3.5 h-3.5" />
              <span>Top</span>
            </button>

            <button
              onClick={() => setSort("new")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                sort === "new"
                  ? "bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-md shadow-emerald-500/20"
                  : "text-slate-400 hover:text-slate-200"
              }`}
              title="Latest posts chronologically"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>New</span>
            </button>
          </div>
        </div>

        {/* Active Search Query Notice */}
        {search.trim() && (
          <div className="flex items-center justify-between px-4 py-2 bg-sky-950/40 border border-sky-800/50 rounded-xl text-xs text-sky-300">
            <span>
              Search results for: <strong className="font-semibold text-white">"{search}"</strong>
            </span>
            <button
              onClick={() => setSearch("")}
              className="text-sky-400 hover:text-sky-200 underline font-medium"
            >
              Clear Search
            </button>
          </div>
        )}

        {/* Post Feed List */}
        <div className="space-y-4">
          {loading ? (
            // Skeleton Loader
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="p-5 bg-slate-900/50 border border-slate-800/80 rounded-2xl space-y-4 animate-pulse">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-slate-800" />
                  <div className="w-32 h-4 bg-slate-800 rounded" />
                </div>
                <div className="w-3/4 h-5 bg-slate-800 rounded" />
                <div className="w-full h-12 bg-slate-800/60 rounded" />
              </div>
            ))
          ) : posts.length === 0 ? (
            // Empty State
            <div className="py-16 px-4 text-center bg-slate-900/40 border border-slate-800/80 rounded-2xl space-y-3">
              <AlertCircle className="w-10 h-10 text-slate-500 mx-auto" />
              <h3 className="text-base font-bold text-slate-300">No Posts Found</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                {search.trim()
                  ? `No posts matched "${search}". Try searching for something else or clear search.`
                  : "No posts have been created yet. Be the first user to publish a post!"}
              </p>
              {search.trim() && (
                <button
                  onClick={() => setSearch("")}
                  className="mt-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-sky-400 rounded-xl text-xs font-semibold border border-slate-700 transition-all"
                >
                  Reset Search
                </button>
              )}
            </div>
          ) : (
            posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                currentUser={currentUser}
                onPostUpdated={fetchPosts}
                onRequestAuth={() => setIsAuthOpen(true)}
              />
            ))
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="py-6 border-t border-slate-800/60 text-center text-xs text-slate-400">
        <div className="max-w-4xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div>PulseHub Social Platform © 2026</div>
          <div className="flex items-center gap-4 text-slate-400">
            <span>Built with Next.js App Router</span>
            <span>•</span>
            <span>Prisma & PostgreSQL</span>
            <span>•</span>
            <a href="/erd" className="hover:text-sky-400 underline">Database ERD</a>
          </div>
        </div>
      </footer>

      {/* Auth Modal Trigger */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onSuccess={() => {
          fetchCurrentUser();
          fetchPosts();
        }}
      />
    </div>
  );
}
