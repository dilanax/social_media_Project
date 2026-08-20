"use client";

import { useState, useEffect } from "react";
import { X, Save, Clock, AlertTriangle } from "lucide-react";
import { checkCanEditPost } from "@/lib/editWindow";

interface EditPostModalProps {
  isOpen: boolean;
  onClose: () => void;
  postId: string;
  initialTitle: string;
  initialContent: string;
  createdAt: string;
  onPostUpdated: () => void;
}

export default function EditPostModal({
  isOpen,
  onClose,
  postId,
  initialTitle,
  initialContent,
  createdAt,
  onPostUpdated,
}: EditPostModalProps) {
  const [title, setTitle] = useState(initialTitle);
  const [content, setContent] = useState(initialContent);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [remainingTime, setRemainingTime] = useState("");
  const [isExpired, setIsExpired] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    setTitle(initialTitle);
    setContent(initialContent);
    setError("");

    const updateTimer = () => {
      const res = checkCanEditPost(createdAt);
      setRemainingTime(res.remainingFormatted);
      if (!res.canEdit) {
        setIsExpired(true);
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [isOpen, createdAt, initialTitle, initialContent]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isExpired) return;

    setError("");
    setLoading(true);

    try {
      const res = await fetch(`/api/posts/${postId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, content }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to update post");
      }

      onPostUpdated();
      onClose();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden text-slate-100">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/50">
          <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
            Edit Post
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 10-Min Edit Window Timer Badge */}
        <div className="px-6 pt-4">
          {!isExpired ? (
            <div className="px-3.5 py-2 bg-amber-950/40 border border-amber-800/50 rounded-xl text-amber-300 text-xs flex items-center justify-between">
              <span className="flex items-center gap-1.5 font-medium">
                <Clock className="w-3.5 h-3.5 animate-spin" />
                10-Minute Edit Window Active:
              </span>
              <span className="font-mono font-bold bg-amber-900/60 px-2 py-0.5 rounded text-amber-200">
                {remainingTime} remaining
              </span>
            </div>
          ) : (
            <div className="px-3.5 py-2 bg-red-950/60 border border-red-800/80 rounded-xl text-red-300 text-xs flex items-center gap-2 font-medium">
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
              Edit window expired! Posts can only be edited within 10 minutes of creation.
            </div>
          )}
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3.5 bg-red-950/70 border border-red-800/80 rounded-xl text-red-300 text-xs font-medium">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">
              Title
            </label>
            <input
              type="text"
              required
              disabled={isExpired || loading}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-all disabled:opacity-50"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">
              Content
            </label>
            <textarea
              required
              rows={5}
              disabled={isExpired || loading}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-all resize-none disabled:opacity-50"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-xs font-semibold text-slate-400 hover:text-slate-200 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isExpired || loading || !title.trim() || !content.trim()}
              className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-white font-semibold rounded-xl text-xs shadow-lg shadow-amber-500/20 transition-all transform active:scale-95 disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" />
              {loading ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
