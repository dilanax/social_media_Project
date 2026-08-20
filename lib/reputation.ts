import { prisma } from "./prisma";

export interface ReputationBreakdown {
  totalReputation: number;
  upvotesReceived: number;
  downvotesReceived: number;
  upvotePoints: number;
  downvotePoints: number;
}

export async function calculateUserReputation(userId: string): Promise<ReputationBreakdown> {
  // Find all posts by this author
  const authorPosts = await prisma.post.findMany({
    where: { authorId: userId },
    select: { id: true },
  });

  const postIds = authorPosts.map((p) => p.id);

  if (postIds.length === 0) {
    return {
      totalReputation: 0,
      upvotesReceived: 0,
      downvotesReceived: 0,
      upvotePoints: 0,
      downvotePoints: 0,
    };
  }

  // Count upvotes received
  const upvotesReceived = await prisma.vote.count({
    where: {
      postId: { in: postIds },
      type: "UPVOTE",
    },
  });

  // Count downvotes received
  const downvotesReceived = await prisma.vote.count({
    where: {
      postId: { in: postIds },
      type: "DOWNVOTE",
    },
  });

  const upvotePoints = upvotesReceived * 5;
  const downvotePoints = downvotesReceived * 2;
  const totalReputation = upvotePoints - downvotePoints;

  return {
    totalReputation,
    upvotesReceived,
    downvotesReceived,
    upvotePoints,
    downvotePoints,
  };
}
