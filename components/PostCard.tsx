"use client";

import { useState } from "react";
import Link from "next/link";
import { MessageSquare, Edit3, Trash2, ShieldAlert, Award, Clock } from "lucide-react";
import VoteControl from "./VoteControl";
import EditPostModal from "./EditPostModal";
import { formatDistanceToNow } from "date-fns";

export interface PostData {
  id: string;
  title: string;
  content: string;
  isDeleted: boolean;
  deletedAt?: string | null;
  createdAt: string;
  author: {
    id: string;
    username: string;
    reputation: number;
  };
  upvoteCount: number;
  downvoteCount: number;
  netVotes: number;
  commentsCount: number;
  userVote: "UPVOTE" | "DOWNVOTE" | null;
  canEdit?: boolean;
  remainingEditTime?: string;
}

interface PostCardProps {
  post: PostData;
  currentUser?: { id: string; username: string } | null;
  onPostUpdated?: () => void;
  onRequestAuth?: () => void;
}

export default function PostCard({
  post: initialPost,
  currentUser,
  onPostUpdated,
  onRequestAuth,
}: PostCardProps) {
  const [post, setPost] = useState(initialPost);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const isAuthor = currentUser?.username === post.author.username && !post.isDeleted;

  const handleVoteChange = (newUpvotes: number, newDownvotes: number, newVote: "UPVOTE" | "DOWNVOTE" | null) => {
    setPost((prev) => ({
      ...prev,
      upvoteCount: newUpvotes,
      downvoteCount: newDownvotes,
      netVotes: newUpvotes - newDownvotes,
      userVote: newVote,
    }));
  };

  const handleSoftDelete = async () => {
    if (!confirm("Are you sure you want to delete this post? Content will be set to 'This post has been deleted. lol'.")) return;

    setIsDeleting(true);
    try {
      const res = await fetch(`/api/posts/${post.id}`, {
        method: "DELETE",
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to delete post");

      setPost((prev) => ({
        ...prev,
        isDeleted: true,
        title: "[Deleted Post]",
        content: "This post has been deleted. lol",
        canEdit: false,
      }));

      if (onPostUpdated) onPostUpdated();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setIsDeleting(false);
    }
  };

  const timeAgo = formatDistanceToNow(new Date(post.createdAt), { addSuffix: true });

  return (
    <div
      className={`relative bg-slate-900/90 border rounded-2xl p-5 shadow-xl transition-all hover:border-slate-700/80 ${
        post.isDeleted
          ? "border-red-900/40 bg-red-950/10"
          : "border-slate-800"
      }`}
    >
      {/* Header Info */}
      <div className="flex items-center justify-between gap-3 mb-3 text-xs text-slate-400">
        <div className="flex items-center gap-2 flex-wrap">
          {post.isDeleted ? (
            <span className="font-semibold text-slate-500 italic">[deleted]</span>
          ) : (
            <Link
              href={`/profile/${post.author.username}`}
              className="group flex items-center gap-1.5 font-semibold text-slate-200 hover:text-sky-400 transition-colors"
            >
              <span className="w-6 h-6 rounded-full bg-gradient-to-tr from-sky-500 to-indigo-600 flex items-center justify-center text-[10px] font-bold text-white uppercase">
                {post.author.username.charAt(0)}
              </span>
              <span>u/{post.author.username}</span>
              <span className="flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-slate-800 text-amber-400 font-mono text-[10px] font-bold border border-amber-500/20" title="Author Reputation (+5 per upvote, -2 per downvote)">
                <Award className="w-3 h-3" />
                {post.author.reputation} rep
              </span>
            </Link>
          )}

          <span>•</span>
          <span title={new Date(post.createdAt).toLocaleString()}>{timeAgo}</span>
        </div>

        {/* Action Controls for Author */}
        {isAuthor && (
          <div className="flex items-center gap-2">
            {post.canEdit && (
              <button
                onClick={() => setIsEditOpen(true)}
                className="flex items-center gap-1 px-2.5 py-1 bg-amber-500/10 border border-amber-500/30 hover:bg-amber-500/20 text-amber-300 rounded-lg text-xs font-semibold transition-all"
                title="Editable within 10 minutes of creation"
              >
                <Edit3 className="w-3 h-3" />
                <span>Edit</span>
                {post.remainingEditTime && (
                  <span className="font-mono text-[10px] opacity-80">({post.remainingEditTime})</span>
                )}
              </button>
            )}

            <button
              onClick={handleSoftDelete}
              disabled={isDeleting}
              className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-950/40 rounded-lg transition-colors"
              title="Soft delete post"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Post Title */}
      <h3 className="text-base sm:text-lg font-bold text-slate-100 mb-2 leading-snug">
        {post.isDeleted ? (
          <span className="text-slate-400 italic font-medium flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-amber-500 shrink-0" />
            {post.title}
          </span>
        ) : (
          <Link href={`/posts/${post.id}`} className="hover:text-sky-400 transition-colors">
            {post.title}
          </Link>
        )}
      </h3>

      {/* Post Content */}
      <div className={`text-sm mb-4 whitespace-pre-line leading-relaxed ${
        post.isDeleted
          ? "p-3 bg-red-950/40 border border-red-800/40 rounded-xl text-red-300 font-semibold font-mono text-xs"
          : "text-slate-300"
      }`}>
        {post.content}
      </div>

      {/* Bottom Footer Actions */}
      <div className="flex items-center justify-between gap-4 pt-2 border-t border-slate-800/60">
        {/* Vote Component */}
        <VoteControl
          postId={post.id}
          initialUpvoteCount={post.upvoteCount}
          initialDownvoteCount={post.downvoteCount}
          initialUserVote={post.userVote}
          onVoteChange={handleVoteChange}
          onRequestAuth={onRequestAuth}
        />

        {/* Comments Link */}
        <Link
          href={`/posts/${post.id}`}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-950/60 border border-slate-800 rounded-xl text-xs font-semibold text-slate-300 hover:text-sky-400 hover:border-slate-700 transition-all"
        >
          <MessageSquare className="w-3.5 h-3.5" />
          <span>{post.commentsCount} Comments</span>
        </Link>
      </div>

      {/* Edit Modal */}
      {isAuthor && (
        <EditPostModal
          isOpen={isEditOpen}
          onClose={() => setIsEditOpen(false)}
          postId={post.id}
          initialTitle={post.title}
          initialContent={post.content}
          createdAt={post.createdAt}
          onPostUpdated={() => {
            if (onPostUpdated) onPostUpdated();
          }}
        />
      )}
    </div>
  );
}
