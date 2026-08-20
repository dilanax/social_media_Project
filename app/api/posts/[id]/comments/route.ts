import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { calculateUserReputation } from "@/lib/reputation";
import { z } from "zod";

const createCommentSchema = z.object({
  content: z.string().min(1, "Comment content cannot be empty").max(1000, "Comment cannot exceed 1000 characters"),
});

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const postId = params.id;
    const currentUser = await getCurrentUser(req);

    const comments = await prisma.comment.findMany({
      where: {
        postId,
        isDeleted: false,
      },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            createdAt: true,
          },
        },
      },
      orderBy: {
        createdAt: "asc",
      },
    });

    const processedComments = await Promise.all(
      comments.map(async (comment) => {
        const authorRep = await calculateUserReputation(comment.author.id);
        return {
          id: comment.id,
          content: comment.content,
          createdAt: comment.createdAt,
          author: {
            id: comment.author.id,
            username: comment.author.username,
            reputation: authorRep.totalReputation,
          },
          isAuthor: currentUser?.id === comment.author.id,
        };
      })
    );

    return NextResponse.json({ comments: processedComments }, { status: 200 });
  } catch (error: any) {
    console.error("GET /api/posts/[id]/comments Error:", error);
    return NextResponse.json({ error: "Failed to fetch comments" }, { status: 500 });
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser(req);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized. Please log in to comment." }, { status: 401 });
    }

    const postId = params.id;
    const post = await prisma.post.findUnique({
      where: { id: postId },
    });

    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    const body = await req.json();
    const validation = createCommentSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.errors[0].message },
        { status: 400 }
      );
    }

    const comment = await prisma.comment.create({
      data: {
        content: validation.data.content,
        authorId: user.id,
        postId: postId,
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

    const authorRep = await calculateUserReputation(user.id);

    return NextResponse.json(
      {
        comment: {
          id: comment.id,
          content: comment.content,
          createdAt: comment.createdAt,
          author: {
            id: comment.author.id,
            username: comment.author.username,
            reputation: authorRep.totalReputation,
          },
          isAuthor: true,
        },
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("POST /api/posts/[id]/comments Error:", error);
    return NextResponse.json({ error: "Failed to create comment" }, { status: 500 });
  }
}
