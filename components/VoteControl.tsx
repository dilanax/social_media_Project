"use client";

import { useState } from "react";
import { ArrowBigUp, ArrowBigDown } from "lucide-react";

interface VoteControlProps {
  postId: string;
  initialUpvoteCount: number;
  initialDownvoteCount: number;
  initialUserVote: "UPVOTE" | "DOWNVOTE" | null;
  onVoteChange?: (newUpvotes: number, newDownvotes: number, newVote: "UPVOTE" | "DOWNVOTE" | null) => void;
  onRequestAuth?: () => void;
}

export default function VoteControl({
  postId,
  initialUpvoteCount,
  initialDownvoteCount,
  initialUserVote,
  onVoteChange,
  onRequestAuth,
}: VoteControlProps) {
  const [upvotes, setUpvotes] = useState(initialUpvoteCount);
  const [downvotes, setDownvotes] = useState(initialDownvoteCount);
  const [userVote, setUserVote] = useState<"UPVOTE" | "DOWNVOTE" | null>(initialUserVote);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const netVotes = upvotes - downvotes;

  const handleVote = async (requestedType: "UPVOTE" | "DOWNVOTE") => {
    if (isSubmitting) return;

    // Save previous state for rollback
    const prevUpvotes = upvotes;
    const prevDownvotes = downvotes;
    const prevVote = userVote;

    // Compute optimistic updates
    let nextUpvotes = upvotes;
    let nextDownvotes = downvotes;
    let nextUserVote: "UPVOTE" | "DOWNVOTE" | null = null;

    if (userVote === requestedType) {
      // Toggle off (remove vote)
      nextUserVote = null;
      if (requestedType === "UPVOTE") nextUpvotes--;
      else nextDownvotes--;
    } else {
      // Toggle on or switch
      nextUserVote = requestedType;
      if (requestedType === "UPVOTE") {
        nextUpvotes++;
        if (userVote === "DOWNVOTE") nextDownvotes--;
      } else {
        nextDownvotes++;
        if (userVote === "UPVOTE") nextUpvotes--;
      }
    }

    // Apply Optimistic State
    setUpvotes(nextUpvotes);
    setDownvotes(nextDownvotes);
    setUserVote(nextUserVote);
    if (onVoteChange) onVoteChange(nextUpvotes, nextDownvotes, nextUserVote);

    setIsSubmitting(true);

    try {
      const res = await fetch(`/api/posts/${postId}/vote`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: requestedType }),
      });

      const data = await res.json();

      if (res.status === 401) {
        // Rollback
        setUpvotes(prevUpvotes);
        setDownvotes(prevDownvotes);
        setUserVote(prevVote);
        if (onRequestAuth) onRequestAuth();
        return;
      }

      if (!res.ok) {
        throw new Error(data.error || "Failed to vote");
      }

      // Update with server truth
      setUpvotes(data.upvoteCount);
      setDownvotes(data.downvoteCount);
      setUserVote(data.userVote);
      if (onVoteChange) onVoteChange(data.upvoteCount, data.downvoteCount, data.userVote);
    } catch (err) {
      // Rollback on error
      setUpvotes(prevUpvotes);
      setDownvotes(prevDownvotes);
      setUserVote(prevVote);
      if (onVoteChange) onVoteChange(prevUpvotes, prevDownvotes, prevVote);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="inline-flex items-center bg-slate-950/80 border border-slate-800/80 rounded-xl p-1 gap-1 shadow-inner">
      {/* Upvote Button */}
      <button
        onClick={() => handleVote("UPVOTE")}
        disabled={isSubmitting}
        title="Upvote (+5 author rep)"
        className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
          userVote === "UPVOTE"
            ? "bg-upvote text-white shadow-md shadow-upvote/30 animate-bounce-subtle scale-105"
            : "text-slate-400 hover:text-upvote hover:bg-upvote/10"
        }`}
      >
        <ArrowBigUp className={`w-4 h-4 ${userVote === "UPVOTE" ? "fill-current" : ""}`} />
        <span>{upvotes}</span>
      </button>

      {/* Net Score Pill */}
      <span
        className={`px-1.5 text-xs font-bold font-mono transition-colors ${
          netVotes > 0
            ? "text-amber-400"
            : netVotes < 0
            ? "text-indigo-400"
            : "text-slate-400"
        }`}
      >
        {netVotes > 0 ? `+${netVotes}` : netVotes}
      </span>

      {/* Downvote Button */}
      <button
        onClick={() => handleVote("DOWNVOTE")}
        disabled={isSubmitting}
        title="Downvote (-2 author rep)"
        className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
          userVote === "DOWNVOTE"
            ? "bg-downvote text-white shadow-md shadow-downvote/30 animate-bounce-subtle scale-105"
            : "text-slate-400 hover:text-downvote hover:bg-downvote/10"
        }`}
      >
        <ArrowBigDown className={`w-4 h-4 ${userVote === "DOWNVOTE" ? "fill-current" : ""}`} />
        <span>{downvotes}</span>
      </button>
    </div>
  );
}
