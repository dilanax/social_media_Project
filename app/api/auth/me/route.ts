import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { calculateUserReputation } from "@/lib/reputation";

export async function GET(req: NextRequest) {
  const user = await getCurrentUser(req);
  if (!user) {
    return NextResponse.json({ user: null }, { status: 200 });
  }

  const reputation = await calculateUserReputation(user.id);

  return NextResponse.json({
    user: {
      ...user,
      reputation: reputation.totalReputation,
      reputationBreakdown: reputation,
    },
  });
}
