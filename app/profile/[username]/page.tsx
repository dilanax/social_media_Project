"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import PostCard, { PostData } from "@/components/PostCard";
import AuthModal from "@/components/AuthModal";
import {
  Calendar,
  FileText,
  Award,
  ArrowLeft,
  ThumbsUp,
  ThumbsDown,
  User as UserIcon,
  ShieldCheck,
} from "lucide-react";
import { format } from "date-fns";

interface UserProfileData {
  id: string;
  username: string;
  joinDate: string;
  totalPosts: number;
  reputationScore: number;
  reputationBreakdown: {
    totalReputation: number;
    upvotesReceived: number;
    downvotesReceived: number;
    upvotePoints: number;
    downvotePoints: number;
  };
  isSelf: boolean;
}

export default function UserProfilePage() {
  const params = useParams();
  const username = params.username as string;

  const [profile, setProfile] = useState<UserProfileData | null>(null);
  const [userPosts, setUserPosts] = useState<PostData[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<{ id: string; username: string } | null>(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/users/${username}`);
      const data = await res.json();
      if (res.ok) {
        setProfile(data.user);
        setUserPosts(data.posts || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCurrentUser = async () => {
    try {
      const res = await fetch("/api/auth/me");
      const data = await res.json();
      if (res.ok && data.user) {
        setCurrentUser(data.user);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchCurrentUser();
    if (username) fetchProfile();
  }, [username]);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar onPostCreated={fetchProfile} />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
        
        {/* Back Link */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-sky-400 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Feed
        </Link>

        {loading ? (
          <div className="p-8 bg-slate-900/50 border border-slate-800 rounded-2xl animate-pulse space-y-4">
            <div className="w-20 h-20 rounded-full bg-slate-800" />
            <div className="w-40 h-6 bg-slate-800 rounded" />
            <div className="w-full h-24 bg-slate-800/60 rounded" />
          </div>
        ) : !profile ? (
          <div className="py-16 text-center bg-slate-900/40 border border-slate-800 rounded-2xl space-y-2">
            <UserIcon className="w-10 h-10 text-slate-500 mx-auto" />
            <h2 className="text-lg font-bold text-slate-300">User Not Found</h2>
            <p className="text-xs text-slate-500">The requested profile u/{username} does not exist.</p>
          </div>
        ) : (
          <div className="space-y-6">
            
            {/* Header Card */}
            <div className="relative bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-2xl overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-sky-500/10 via-indigo-500/5 to-transparent rounded-bl-full pointer-events-none" />

              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
                {/* Avatar */}
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-tr from-sky-500 via-indigo-500 to-purple-600 flex items-center justify-center text-2xl font-black text-white uppercase shadow-lg shadow-sky-500/20 shrink-0">
                  {profile.username.charAt(0)}
                </div>

                <div className="space-y-1.5 flex-1">
                  <div className="flex items-center gap-2">
                    <h1 className="text-xl sm:text-2xl font-black text-slate-100">
                      u/{profile.username}
                    </h1>
                    {profile.isSelf && (
                      <span className="px-2.5 py-0.5 rounded-full bg-sky-500/10 border border-sky-500/30 text-sky-400 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                        <ShieldCheck className="w-3 h-3" /> You
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-4 text-xs text-slate-400 flex-wrap pt-1">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-500" />
                      <span>Joined {format(new Date(profile.joinDate), "MMMM d, yyyy")}</span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-slate-500" />
                      <span className="font-semibold text-slate-200">{profile.totalPosts} Total Posts</span>
                    </div>
                  </div>
                </div>

                {/* Main Reputation Badge */}
                <div className="p-4 bg-slate-950/80 border border-amber-500/30 rounded-2xl text-center shrink-0 min-w-[140px]">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-amber-400 flex items-center justify-center gap-1">
                    <Award className="w-3.5 h-3.5" />
                    Reputation Score
                  </div>
                  <div className="text-2xl font-black font-mono text-amber-300 mt-0.5">
                    {profile.reputationScore > 0 ? `+${profile.reputationScore}` : profile.reputationScore}
                  </div>
                </div>
              </div>

              {/* Formula & Points Breakdown */}
              <div className="mt-6 pt-5 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3 bg-slate-950/60 border border-slate-800 rounded-xl flex items-center justify-between">
                  <span className="text-xs text-slate-400 flex items-center gap-1.5">
                    <ThumbsUp className="w-3.5 h-3.5 text-upvote" />
                    Upvotes Received (+5 ea):
                  </span>
                  <span className="text-xs font-bold font-mono text-upvote">
                    +{profile.reputationBreakdown.upvotePoints} pts ({profile.reputationBreakdown.upvotesReceived})
                  </span>
                </div>

                <div className="p-3 bg-slate-950/60 border border-slate-800 rounded-xl flex items-center justify-between">
                  <span className="text-xs text-slate-400 flex items-center gap-1.5">
                    <ThumbsDown className="w-3.5 h-3.5 text-downvote" />
                    Downvotes Received (-2 ea):
                  </span>
                  <span className="text-xs font-bold font-mono text-downvote">
                    -{profile.reputationBreakdown.downvotePoints} pts ({profile.reputationBreakdown.downvotesReceived})
                  </span>
                </div>

                <div className="p-3 bg-slate-950/60 border border-slate-800 rounded-xl flex items-center justify-between">
                  <span className="text-xs text-slate-400">Formula:</span>
                  <span className="text-[11px] font-mono text-slate-300 font-semibold">
                    (Upvotes × 5) - (Downvotes × 2)
                  </span>
                </div>
              </div>

            </div>

            {/* Posts by User */}
            <div className="space-y-4 pt-2">
              <h2 className="text-base font-bold text-slate-200 flex items-center gap-2">
                <FileText className="w-4 h-4 text-sky-400" />
                Posts by u/{profile.username} ({userPosts.length})
              </h2>

              {userPosts.length === 0 ? (
                <div className="py-12 text-center bg-slate-900/40 border border-slate-800 rounded-2xl text-xs text-slate-500">
                  This user hasn't published any posts yet.
                </div>
              ) : (
                userPosts.map((post) => (
                  <PostCard
                    key={post.id}
                    post={post}
                    currentUser={currentUser}
                    onPostUpdated={fetchProfile}
                    onRequestAuth={() => setIsAuthOpen(true)}
                  />
                ))
              )}
            </div>

          </div>
        )}
      </main>

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onSuccess={() => {
          fetchCurrentUser();
          fetchProfile();
        }}
      />
    </div>
  );
}
