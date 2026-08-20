import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // Clean up existing data
  await prisma.comment.deleteMany();
  await prisma.vote.deleteMany();
  await prisma.post.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash("password123", 10);

  // 1. Create Users
  const ben = await prisma.user.create({
    data: {
      username: "ben",
      email: "ben@example.com",
      passwordHash,
    },
  });

  const alice = await prisma.user.create({
    data: {
      username: "alice",
      email: "alice@example.com",
      passwordHash,
    },
  });

  const bob = await prisma.user.create({
    data: {
      username: "bob",
      email: "bob@example.com",
      passwordHash,
    },
  });

  const charlie = await prisma.user.create({
    data: {
      username: "charlie",
      email: "charlie@example.com",
      passwordHash,
    },
  });

  console.log("✅ Users created: ben, alice, bob, charlie (password: password123)");

  const now = new Date();
  const threeMinsAgo = new Date(now.getTime() - 3 * 60 * 1000);
  const twelveMinsAgo = new Date(now.getTime() - 12 * 60 * 1000);
  const twoHoursAgo = new Date(now.getTime() - 2 * 60 * 60 * 1000);
  const fiveHoursAgo = new Date(now.getTime() - 5 * 60 * 60 * 1000);

  // 2. Create Posts
  // Post 1: Ben's recent post (within 10 min edit window)
  const post1 = await prisma.post.create({
    data: {
      title: "🚀 Welcome to our Next-Gen Social Media Platform!",
      content: "This application features real-time vote toggling, dynamic reputation score updates, a Hacker News gravity ranking algorithm, soft deletes, and a 10-minute edit limit window!\n\nBecause I posted this just 3 minutes ago, I can still edit it!",
      authorId: ben.id,
      createdAt: threeMinsAgo,
    },
  });

  // Post 2: Alice's popular post
  const post2 = await prisma.post.create({
    data: {
      title: "What are your favorite Full-Stack Frameworks in 2026?",
      content: "Next.js App Router combined with Prisma ORM and Tailwind CSS provides an incredible developer experience. What combinations are you building with this year?",
      authorId: alice.id,
      createdAt: twoHoursAgo,
    },
  });

  // Post 3: Bob's post (past 10 min edit window)
  const post3 = await prisma.post.create({
    data: {
      title: "Clean Architecture Principles in TypeScript Applications",
      content: "Structuring full-stack TypeScript projects around domain models and decoupled route handlers ensures scalable codebases. Always enforce strict mode and validate inputs with Zod schemas!",
      authorId: bob.id,
      createdAt: twelveMinsAgo,
    },
  });

  // Post 4: Soft-Deleted Post
  const post4 = await prisma.post.create({
    data: {
      title: "Outdated Announcement [Archived]",
      content: "This content has been soft deleted by author.",
      authorId: charlie.id,
      isDeleted: true,
      deletedAt: fiveHoursAgo,
      createdAt: fiveHoursAgo,
    },
  });

  console.log("✅ Posts created (including active posts and soft-deleted post)");

  // 3. Create Votes
  // Upvotes on Post 1 (Ben's post)
  await prisma.vote.create({ data: { userId: alice.id, postId: post1.id, type: "UPVOTE" } });
  await prisma.vote.create({ data: { userId: bob.id, postId: post1.id, type: "UPVOTE" } });

  // Upvotes and downvotes on Post 2 (Alice's post)
  await prisma.vote.create({ data: { userId: ben.id, postId: post2.id, type: "UPVOTE" } });
  await prisma.vote.create({ data: { userId: bob.id, postId: post2.id, type: "UPVOTE" } });
  await prisma.vote.create({ data: { userId: charlie.id, postId: post2.id, type: "UPVOTE" } });

  // Votes on Post 3 (Bob's post)
  await prisma.vote.create({ data: { userId: ben.id, postId: post3.id, type: "UPVOTE" } });
  await prisma.vote.create({ data: { userId: alice.id, postId: post3.id, type: "DOWNVOTE" } });

  // Votes on Post 4 (Charlie's post)
  await prisma.vote.create({ data: { userId: ben.id, postId: post4.id, type: "UPVOTE" } });

  console.log("✅ Votes created");

  // 4. Create Comments (including comments on soft deleted post to verify they remain visible!)
  await prisma.comment.create({
    data: {
      content: "Awesome platform! The voting and ranking feel super responsive.",
      authorId: alice.id,
      postId: post1.id,
    },
  });

  await prisma.comment.create({
    data: {
      content: "Next.js App Router with Prisma is unbeatable for performance.",
      authorId: ben.id,
      postId: post2.id,
    },
  });

  await prisma.comment.create({
    data: {
      content: "Great tips Bob! Zod validation prevents so many runtime bugs.",
      authorId: charlie.id,
      postId: post3.id,
    },
  });

  // Comment under soft deleted post
  await prisma.comment.create({
    data: {
      content: "Note: This comment remains fully visible even though the post above was soft deleted!",
      authorId: alice.id,
      postId: post4.id,
    },
  });

  console.log("✅ Comments created");
  console.log("🌱 Database seeding complete!");
}

main()
  .catch((e) => {
    console.error("❌ Seeding failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
