export interface RankablePost {
  createdAt: Date;
  upvoteCount: number;
  downvoteCount: number;
  commentsCount: number;
}

export function calculatePostRankScore(post: RankablePost): number {
  const now = new Date();
  const ageInMs = Math.max(0, now.getTime() - new Date(post.createdAt).getTime());
  const ageInHours = ageInMs / (1000 * 60 * 60);

  const netVotes = post.upvoteCount - post.downvoteCount;
  const commentWeight = post.commentsCount * 2;
  const baseScore = netVotes + commentWeight + 1;

  // Hacker News / Reddit style gravity decay formula:
  // Gravity = 1.5, base age offset = 2 hours
  const decayFactor = Math.pow(ageInHours + 2, 1.5);

  return baseScore / decayFactor;
}

export function sortPostsByRank<T extends RankablePost>(posts: T[]): T[] {
  return [...posts].sort((a, b) => {
    const scoreA = calculatePostRankScore(a);
    const scoreB = calculatePostRankScore(b);
    return scoreB - scoreA; // Descending order
  });
}
