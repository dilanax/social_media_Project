import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { checkPostRateLimit } from "@/lib/rateLimit";
import { sortPostsByRank } from "@/lib/ranking";
import { checkCanEditPost } from "@/lib/editWindow";
import { calculateUserReputation } from "@/lib/reputation";
import { z } from "zod";

const createPostSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters").max(150, "Title cannot exceed 150 characters"),
  content: z.string().min(5, "Content must be at least 5 characters").max(5000, "Content cannot exceed 5000 characters"),
});

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const sort = searchParams.get("sort") || "hot"; // 'hot' | 'top' | 'new'
    const search = searchParams.get("search") || "";
    const authorUsername = searchParams.get("author") || "";

    const currentUser = await getCurrentUser(req);

    // Build filter query
    const where: any = {};

    if (search.trim()) {
      where.OR = [
        { title: { contains: search } },
        { content: { contains: search } },
      ];
    }

    if (authorUsername.trim()) {
      where.author = {
        username: authorUsername,
      };
    }

    // Fetch posts with author, votes, and comments count
    const posts = await prisma.post.findMany({
      where,
      include: {
        author: {
          select: {
            id: true,
            username: true,
            createdAt: true,
          },
        },
        votes: {
          select: {
            userId: true,
            type: true,
          },
        },
        _count: {
          select: {
            comments: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    // Process posts: compute vote counts, user vote state, reputation of author, edit window, and soft delete text
    const processedPosts = await Promise.all(
      posts.map(async (post) => {
        const upvoteCount = post.votes.filter((v) => v.type === "UPVOTE").length;
        const downvoteCount = post.votes.filter((v) => v.type === "DOWNVOTE").length;
        const netVotes = upvoteCount - downvoteCount;
        const commentsCount = post._count.comments;

        let userVote: "UPVOTE" | "DOWNVOTE" | null = null;
        if (currentUser) {
          const match = post.votes.find((v) => v.userId === currentUser.id);
          if (match) {
            userVote = match.type as "UPVOTE" | "DOWNVOTE";
          }
        }

        const editInfo = checkCanEditPost(post.createdAt);
        const authorRep = await calculateUserReputation(post.author.id);

        return {
          id: post.id,
          title: post.isDeleted ? "[Deleted Post]" : post.title,
          content: post.isDeleted ? "This post has been deleted. lol" : post.content,
          isDeleted: post.isDeleted,
          deletedAt: post.deletedAt,
          createdAt: post.createdAt,
          updatedAt: post.updatedAt,
          author: {
            id: post.author.id,
            username: post.isDeleted ? "[deleted]" : post.author.username,
            reputation: authorRep.totalReputation,
          },
          upvoteCount,
          downvoteCount,
          netVotes,
          commentsCount,
          userVote,
          canEdit: !post.isDeleted && editInfo.canEdit && currentUser?.id === post.author.id,
          remainingEditTime: editInfo.remainingFormatted,
        };
      })
    );

    // Apply Sorting
    let sortedPosts = processedPosts;

    if (sort === "hot") {
      sortedPosts = sortPostsByRank(processedPosts);
    } else if (sort === "top") {
      sortedPosts = [...processedPosts].sort((a, b) => b.netVotes - a.netVotes);
    } else if (sort === "new") {
      sortedPosts = [...processedPosts].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    }

    return NextResponse.json({ posts: sortedPosts }, { status: 200 });
  } catch (error: any) {
    console.error("GET /api/posts Error:", error);
    return NextResponse.json({ error: "Failed to fetch posts" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser(req);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized. Please log in." }, { status: 401 });
    }

    // Rate Limit Check (5 posts per hour)
    const rateLimit = await checkPostRateLimit(user.id);
    if (!rateLimit.allowed) {
      return NextResponse.json(
        {
          error: `Post rate limit exceeded. You have reached the maximum of ${rateLimit.max} posts per hour. Please wait ${rateLimit.resetInMinutes} minutes before creating a new post.`,
          rateLimit,
        },
        { status: 429 }
      );
    }

    const body = await req.json();
    const validation = createPostSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.errors[0].message },
        { status: 400 }
      );
    }

    const { title, content } = validation.data;

    const post = await prisma.post.create({
      data: {
        title,
        content,
        authorId: user.id,
      },
      include: {
        author: {
          select: {
            id: true,
            username: true,
          },
        },
      },
    });

    return NextResponse.json(
      {
        post: {
          ...post,
          upvoteCount: 0,
          downvoteCount: 0,
          netVotes: 0,
          commentsCount: 0,
          userVote: null,
          canEdit: true,
          remainingEditTime: "10m 00s",
        },
        rateLimit: {
          remaining: rateLimit.remaining - 1,
        },
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("POST /api/posts Error:", error);
    return NextResponse.json({ error: "Failed to create post" }, { status: 500 });
  }
}
