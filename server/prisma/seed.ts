import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // Clear old data
  await prisma.challengeParticipant.deleteMany();
  await prisma.challenge.deleteMany();
  await prisma.post.deleteMany();
  await prisma.thread.deleteMany();
  await prisma.plan.deleteMany();
  await prisma.workout.deleteMany();
  await prisma.user.deleteMany();

  // Create sample users
  const passwordHash = await bcrypt.hash("password123", 10);

  const alice = await prisma.user.create({
    data: {
      email: "alice@example.com",
      name: "Alice",
      password: passwordHash,
    },
  });

  const bob = await prisma.user.create({
    data: {
      email: "bob@example.com",
      name: "Bob",
      password: passwordHash,
    },
  });

  const charlie = await prisma.user.create({
    data: {
      email: "charlie@example.com",
      name: "Charlie",
      password: passwordHash,
    },
  });

  // Create sample plans
  await prisma.plan.createMany({
    data: [
      {
        title: "Full Body Strength",
        content: "A 4-week strength plan targeting all muscle groups.",
        userId: alice.id,
      },
      {
        title: "Cardio Burn",
        content: "Running and HIIT sessions for fat loss.",
        userId: bob.id,
      },
    ],
  });

  // Create sample workouts
  await prisma.workout.createMany({
    data: [
      {
        name: "Push Day",
        details: "Bench press, shoulder press, triceps dips",
        userId: alice.id,
      },
      {
        name: "Leg Day",
        details: "Squats, lunges, deadlifts",
        userId: charlie.id,
      },
    ],
  });

  // Create threads and posts (community)
  const thread1 = await prisma.thread.create({
    data: {
      title: "Best Post-Workout Meals?",
      userId: alice.id,
    },
  });

  const thread2 = await prisma.thread.create({
    data: {
      title: "Running Shoes Recommendations",
      userId: bob.id,
    },
  });

  await prisma.post.createMany({
    data: [
      {
        content: "I usually go with a protein shake and some oats.",
        threadId: thread1.id,
        userId: bob.id,
      },
      {
        content: "Chicken and rice works well for me!",
        threadId: thread1.id,
        userId: charlie.id,
      },
      {
        content: "Nike Pegasus is my go-to running shoe.",
        threadId: thread2.id,
        userId: alice.id,
      },
    ],
  });

  // Create challenges
  const challenge1 = await prisma.challenge.create({
    data: {
      title: "30-Day Push-up Challenge",
      description: "Do 50 push-ups daily for 30 days",
      createdById: alice.id,
    },
  });

  const challenge2 = await prisma.challenge.create({
    data: {
      title: "Running Streak",
      description: "Run 3km every day for 2 weeks",
      createdById: bob.id,
    },
  });

  // Users join and complete challenges
  await prisma.challengeParticipant.createMany({
    data: [
      {
        userId: alice.id,
        challengeId: challenge1.id,
        completed: true,
      },
      {
        userId: bob.id,
        challengeId: challenge1.id,
        completed: true,
      },
      {
        userId: bob.id,
        challengeId: challenge2.id,
        completed: false,
      },
      {
        userId: charlie.id,
        challengeId: challenge1.id,
        completed: true,
      },
      {
        userId: charlie.id,
        challengeId: challenge2.id,
        completed: true,
      },
    ],
  });

  console.log("✅ Seeding finished!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });