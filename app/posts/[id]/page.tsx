"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import PostCard, { PostData } from "@/components/PostCard";
import CommentSection from "@/components/CommentSection";
import AuthModal from "@/components/AuthModal";
import { ArrowLeft, AlertCircle } from "lucide-react";

export default function PostDetailPage() {
  const params = useParams();
  const router = useRouter();
  const postId = params.id as string;

  const [post, setPost] = useState<PostData | null>(null);
  const [loading, setLoading] = useState(true);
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

  const fetchPost = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/posts/${postId}`);
      const data = await res.json();
      if (res.ok && data.post) {
        setPost(data.post);
      } else {
        setPost(null);
      }
    } catch (err) {
      setPost(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCurrentUser();
    if (postId) fetchPost();
  }, [postId]);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        onPostCreated={() => {
          fetchPost();
          fetchCurrentUser();
        }}
      />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
        
        {/* Back Button */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-sky-400 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Feed
        </Link>

        {loading ? (
          <div className="p-8 bg-slate-900/50 border border-slate-800 rounded-2xl animate-pulse space-y-4">
            <div className="w-32 h-4 bg-slate-800 rounded" />
            <div className="w-3/4 h-6 bg-slate-800 rounded" />
            <div className="w-full h-20 bg-slate-800/60 rounded" />
          </div>
        ) : !post ? (
          <div className="py-16 text-center bg-slate-900/40 border border-slate-800 rounded-2xl space-y-3">
            <AlertCircle className="w-10 h-10 text-slate-500 mx-auto" />
            <h2 className="text-lg font-bold text-slate-300">Post Not Found</h2>
            <p className="text-xs text-slate-500">
              The requested post does not exist or may have been permanently removed.
            </p>
            <button
              onClick={() => router.push("/")}
              className="mt-2 px-4 py-2 bg-sky-500 text-white font-semibold rounded-xl text-xs"
            >
              Return Home
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            <PostCard
              post={post}
              currentUser={currentUser}
              onPostUpdated={fetchPost}
              onRequestAuth={() => setIsAuthOpen(true)}
            />

            {/* Comments Thread */}
            <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 shadow-xl">
              <CommentSection
                postId={post.id}
                currentUser={currentUser}
                onRequestAuth={() => setIsAuthOpen(true)}
              />
            </div>
          </div>
        )}
      </main>

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onSuccess={() => {
          fetchCurrentUser();
          fetchPost();
        }}
      />
    </div>
  );
}
