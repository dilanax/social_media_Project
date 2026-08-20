import { prisma } from "./prisma";

export interface RateLimitResult {
  allowed: boolean;
  count: number;
  max: number;
  remaining: number;
  resetInMinutes: number;
}

export async function checkPostRateLimit(userId: string): Promise<RateLimitResult> {
  const MAX_POSTS_PER_HOUR = 5;
  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);

  const postsInLastHour = await prisma.post.findMany({
    where: {
      authorId: userId,
      createdAt: {
        gte: oneHourAgo,
      },
    },
    orderBy: {
      createdAt: "asc",
    },
  });

  const count = postsInLastHour.length;
  const allowed = count < MAX_POSTS_PER_HOUR;
  const remaining = Math.max(0, MAX_POSTS_PER_HOUR - count);

  let resetInMinutes = 0;
  if (postsInLastHour.length > 0) {
    const oldestInWindow = postsInLastHour[0].createdAt;
    const windowExpiresAt = new Date(oldestInWindow.getTime() + 60 * 60 * 1000);
    resetInMinutes = Math.ceil((windowExpiresAt.getTime() - Date.now()) / (1000 * 60));
  }

  return {
    allowed,
    count,
    max: MAX_POSTS_PER_HOUR,
    remaining,
    resetInMinutes: Math.max(0, resetInMinutes),
  };
}
