import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { checkCanEditPost } from "@/lib/editWindow";
import { calculateUserReputation } from "@/lib/reputation";
import { z } from "zod";

const updatePostSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters").max(150),
  content: z.string().min(5, "Content must be at least 5 characters").max(5000),
});

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const postId = params.id;
    const currentUser = await getCurrentUser(req);

    const post = await prisma.post.findUnique({
      where: { id: postId },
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
    });

    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    const upvoteCount = post.votes.filter((v) => v.type === "UPVOTE").length;
    const downvoteCount = post.votes.filter((v) => v.type === "DOWNVOTE").length;
    const netVotes = upvoteCount - downvoteCount;

    let userVote: "UPVOTE" | "DOWNVOTE" | null = null;
    if (currentUser) {
      const match = post.votes.find((v) => v.userId === currentUser.id);
      if (match) {
        userVote = match.type as "UPVOTE" | "DOWNVOTE";
      }
    }

    const editInfo = checkCanEditPost(post.createdAt);
    const authorRep = await calculateUserReputation(post.author.id);

    return NextResponse.json({
      post: {
        id: post.id,
        title: post.isDeleted ? "[Deleted Post]" : post.title,
        content: post.isDeleted ? "This post has been deleted. lol" : post.content,
        rawTitle: post.title,
        rawContent: post.content,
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
        commentsCount: post._count.comments,
        userVote,
        canEdit: !post.isDeleted && editInfo.canEdit && currentUser?.id === post.author.id,
        remainingEditTime: editInfo.remainingFormatted,
        isAuthor: currentUser?.id === post.author.id,
      },
    });
  } catch (error: any) {
    console.error("GET /api/posts/[id] Error:", error);
    return NextResponse.json({ error: "Failed to fetch post details" }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser(req);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized. Please log in." }, { status: 401 });
    }

    const postId = params.id;
    const post = await prisma.post.findUnique({
      where: { id: postId },
    });

    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    // Must be post author
    if (post.authorId !== user.id) {
      return NextResponse.json({ error: "Forbidden. You can only edit your own posts." }, { status: 403 });
    }

    // Check if post is deleted
    if (post.isDeleted) {
      return NextResponse.json({ error: "Deleted posts cannot be edited." }, { status: 400 });
    }

    // Enforce Business Rule: Posts may only be edited within 10 minutes of creation
    const editInfo = checkCanEditPost(post.createdAt);
    if (!editInfo.canEdit) {
      return NextResponse.json(
        {
          error: "Edit limit expired. Posts may only be edited within 10 minutes of creation.",
          canEdit: false,
        },
        { status: 403 }
      );
    }

    const body = await req.json();
    const validation = updatePostSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.errors[0].message },
        { status: 400 }
      );
    }

    const { title, content } = validation.data;

    const updatedPost = await prisma.post.update({
      where: { id: postId },
      data: {
        title,
        content,
      },
    });

    return NextResponse.json({ post: updatedPost, message: "Post updated successfully" });
  } catch (error: any) {
    console.error("PUT /api/posts/[id] Error:", error);
    return NextResponse.json({ error: "Failed to update post" }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser(req);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized. Please log in." }, { status: 401 });
    }

    const postId = params.id;
    const post = await prisma.post.findUnique({
      where: { id: postId },
    });

    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    // Must be post author
    if (post.authorId !== user.id) {
      return NextResponse.json({ error: "Forbidden. You can only delete your own posts." }, { status: 403 });
    }

    // Enforce Business Rule: Soft Delete
    const softDeletedPost = await prisma.post.update({
      where: { id: postId },
      data: {
        isDeleted: true,
        deletedAt: new Date(),
      },
    });

    return NextResponse.json({
      message: "Post deleted successfully",
      post: {
        ...softDeletedPost,
        content: "This post has been deleted. lol",
        title: "[Deleted Post]",
      },
    });
  } catch (error: any) {
    console.error("DELETE /api/posts/[id] Error:", error);
    return NextResponse.json({ error: "Failed to delete post" }, { status: 500 });
  }
}
