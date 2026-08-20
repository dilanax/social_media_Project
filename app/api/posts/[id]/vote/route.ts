import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { calculateUserReputation } from "@/lib/reputation";
import { z } from "zod";

const voteSchema = z.object({
  type: z.enum(["UPVOTE", "DOWNVOTE"]),
});

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser(req);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized. Please log in to vote." }, { status: 401 });
    }

    const postId = params.id;
    const body = await req.json();
    const validation = voteSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json({ error: "Invalid vote type. Must be UPVOTE or DOWNVOTE." }, { status: 400 });
    }

    const requestedType = validation.data.type;

    const post = await prisma.post.findUnique({
      where: { id: postId },
      select: { id: true, authorId: true },
    });

    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    // Check existing vote
    const existingVote = await prisma.vote.findUnique({
      where: {
        userId_postId: {
          userId: user.id,
          postId: postId,
        },
      },
    });

    let newUserVote: "UPVOTE" | "DOWNVOTE" | null = null;
    let actionTaken = "";

    if (!existingVote) {
      // Case 1: No previous vote -> Create new vote
      await prisma.vote.create({
        data: {
          userId: user.id,
          postId: postId,
          type: requestedType,
        },
      });
      newUserVote = requestedType;
      actionTaken = `Added ${requestedType}`;
    } else if (existingVote.type === requestedType) {
      // Case 2: Same vote repeated -> Remove vote!
      // (Upvote > Upvote again = Remove vote | Downvote > Downvote again = Remove vote)
      await prisma.vote.delete({
        where: { id: existingVote.id },
      });
      newUserVote = null;
      actionTaken = "Removed vote";
    } else {
      // Case 3: Opposite vote -> Change vote!
      // (Upvote > Downvote = Change vote | Downvote > Upvote = Change vote)
      await prisma.vote.update({
        where: { id: existingVote.id },
        data: { type: requestedType },
      });
      newUserVote = requestedType;
      actionTaken = `Changed vote to ${requestedType}`;
    }

    // Get updated counts for post
    const upvoteCount = await prisma.vote.count({
      where: { postId, type: "UPVOTE" },
    });

    const downvoteCount = await prisma.vote.count({
      where: { postId, type: "DOWNVOTE" },
    });

    // Calculate updated author reputation score (+5 upvote, -2 downvote)
    const authorRep = await calculateUserReputation(post.authorId);

    return NextResponse.json({
      success: true,
      actionTaken,
      userVote: newUserVote,
      upvoteCount,
      downvoteCount,
      netVotes: upvoteCount - downvoteCount,
      authorReputation: authorRep.totalReputation,
    });
  } catch (error: any) {
    console.error("POST /api/posts/[id]/vote Error:", error);
    return NextResponse.json({ error: "Failed to process vote" }, { status: 500 });
  }
}
