import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { calculateUserReputation } from "@/lib/reputation";

export async function GET(
  req: NextRequest,
  { params }: { params: { username: string } }
) {
  try {
    const username = params.username;
    const currentUser = await getCurrentUser(req);

    const user = await prisma.user.findUnique({
      where: { username },
      select: {
        id: true,
        username: true,
        email: true,
        createdAt: true,
        _count: {
          select: {
            posts: true,
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const reputationBreakdown = await calculateUserReputation(user.id);

    // Fetch user's posts
    const posts = await prisma.post.findMany({
      where: { authorId: user.id },
      include: {
        author: {
          select: { id: true, username: true },
        },
        votes: {
          select: { userId: true, type: true },
        },
        _count: {
          select: { comments: true },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    const processedPosts = posts.map((post) => {
      const upvoteCount = post.votes.filter((v) => v.type === "UPVOTE").length;
      const downvoteCount = post.votes.filter((v) => v.type === "DOWNVOTE").length;

      let userVote: "UPVOTE" | "DOWNVOTE" | null = null;
      if (currentUser) {
        const match = post.votes.find((v) => v.userId === currentUser.id);
        if (match) userVote = match.type as "UPVOTE" | "DOWNVOTE";
      }

      return {
        id: post.id,
        title: post.isDeleted ? "[Deleted Post]" : post.title,
        content: post.isDeleted ? "This post has been deleted. lol" : post.content,
        isDeleted: post.isDeleted,
        createdAt: post.createdAt,
        author: {
          id: user.id,
          username: user.username,
          reputation: reputationBreakdown.totalReputation,
        },
        upvoteCount,
        downvoteCount,
        netVotes: upvoteCount - downvoteCount,
        commentsCount: post._count.comments,
        userVote,
      };
    });

    return NextResponse.json({
      user: {
        id: user.id,
        username: user.username,
        joinDate: user.createdAt,
        totalPosts: user._count.posts,
        reputationScore: reputationBreakdown.totalReputation,
        reputationBreakdown,
        isSelf: currentUser?.id === user.id,
      },
      posts: processedPosts,
    });
  } catch (error: any) {
    console.error("GET /api/users/[username] Error:", error);
    return NextResponse.json({ error: "Failed to fetch user profile" }, { status: 500 });
  }
}
