"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { MessageSquare, Send, Trash2, Award, CornerDownRight } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export interface CommentData {
  id: string;
  content: string;
  createdAt: string;
  author: {
    id: string;
    username: string;
    reputation: number;
  };
  isAuthor: boolean;
}

interface CommentSectionProps {
  postId: string;
  currentUser?: { id: string; username: string } | null;
  onRequestAuth: () => void;
}

export default function CommentSection({ postId, currentUser, onRequestAuth }: CommentSectionProps) {
  const [comments, setComments] = useState<CommentData[]>([]);
  const [newComment, setNewComment] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const fetchComments = async () => {
    try {
      const res = await fetch(`/api/posts/${postId}/comments`);
      const data = await res.json();
      if (res.ok) {
        setComments(data.comments || []);
      }
    } catch (err) {
      console.error("Failed to fetch comments", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComments();
  }, [postId]);

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      onRequestAuth();
      return;
    }

    if (!newComment.trim()) return;

    setError("");
    setSubmitting(true);

    try {
      const res = await fetch(`/api/posts/${postId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: newComment }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to add comment");

      setComments((prev) => [...prev, data.comment]);
      setNewComment("");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!confirm("Delete this comment?")) return;

    try {
      const res = await fetch(`/api/comments/${commentId}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to delete comment");
      }

      setComments((prev) => prev.filter((c) => c.id !== commentId));
    } catch (err: any) {
      alert(err.message);
    }
  };

  return (
    <div className="mt-6 pt-6 border-t border-slate-800/80 space-y-6">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-bold text-slate-200 flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-sky-400" />
          Discussion ({comments.length})
        </h4>
      </div>

      {/* Add Comment Input */}
      {currentUser ? (
        <form onSubmit={handleAddComment} className="space-y-3">
          {error && (
            <div className="p-2.5 bg-red-950/60 border border-red-800/80 rounded-xl text-red-300 text-xs font-medium">
              {error}
            </div>
          )}

          <div className="relative">
            <textarea
              rows={3}
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Join the discussion... Share your thoughts"
              className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition-all resize-none"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting || !newComment.trim()}
              className="flex items-center gap-2 px-4 py-2 bg-sky-500 hover:bg-sky-400 text-white font-semibold rounded-xl text-xs shadow-md shadow-sky-500/20 transition-all transform active:scale-95 disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              {submitting ? "Posting..." : "Post Comment"}
            </button>
          </div>
        </form>
      ) : (
        <div className="p-4 bg-slate-950/60 border border-slate-800/80 rounded-xl text-center">
          <p className="text-xs text-slate-400 mb-2">Want to participate in the conversation?</p>
          <button
            onClick={onRequestAuth}
            className="px-4 py-2 bg-sky-500/20 hover:bg-sky-500/30 border border-sky-500/40 text-sky-400 font-semibold rounded-xl text-xs transition-all"
          >
            Log In to Comment
          </button>
        </div>
      )}

      {/* Comments List */}
      <div className="space-y-3">
        {loading ? (
          <div className="py-6 text-center text-xs text-slate-500">Loading comments...</div>
        ) : comments.length === 0 ? (
          <div className="py-8 text-center text-slate-500 text-xs bg-slate-950/30 border border-dashed border-slate-800/80 rounded-xl">
            No comments yet. Be the first to start the discussion!
          </div>
        ) : (
          comments.map((comment) => (
            <div
              key={comment.id}
              className="p-3.5 bg-slate-950/40 border border-slate-800/60 rounded-xl space-y-2 text-xs transition-all hover:border-slate-800"
            >
              <div className="flex items-center justify-between text-slate-400">
                <div className="flex items-center gap-2">
                  <CornerDownRight className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                  <Link
                    href={`/profile/${comment.author.username}`}
                    className="font-semibold text-slate-200 hover:text-sky-400 transition-colors"
                  >
                    u/{comment.author.username}
                  </Link>
                  <span className="flex items-center gap-0.5 px-1.5 py-0.2 rounded bg-slate-900 text-amber-400 font-mono text-[10px]">
                    <Award className="w-2.5 h-2.5" />
                    {comment.author.reputation}
                  </span>
                  <span>•</span>
                  <span>{formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}</span>
                </div>

                {comment.isAuthor && (
                  <button
                    onClick={() => handleDeleteComment(comment.id)}
                    className="text-slate-500 hover:text-red-400 transition-colors p-1"
                    title="Delete comment"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="pl-5 text-slate-300 leading-relaxed font-normal whitespace-pre-line">
                {comment.content}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
