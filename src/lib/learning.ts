import { prisma } from "@/lib/db";
import { deckWhereForUser } from "@/lib/user-scope";

export async function getDueSummary(userId: string | null) {
  const filter = deckWhereForUser(userId);
  const now = new Date();

  const [deckCount, dueCount, newCount] = await Promise.all([
    prisma.deck.count({ where: filter }),
    prisma.card.count({ where: { deck: filter, nextReviewDate: { lte: now } } }),
    prisma.card.count({ where: { deck: filter, repetition: 0, interval: 0 } }),
  ]);

  return { dueCount, newCount, deckCount };
}

export async function getWeeklyProgress(userId: string, weeklyGoal?: number) {
  const goal =
    weeklyGoal ??
    (await prisma.user.findUnique({ where: { id: userId }, select: { weeklyGoal: true } }))?.weeklyGoal ??
    30;

  const start = new Date();
  start.setDate(start.getDate() - start.getDay() + 1);
  start.setHours(0, 0, 0, 0);

  const reviewsThisWeek = await prisma.reviewLog.count({
    where: {
      reviewedAt: { gte: start },
      card: { deck: { userId } },
    },
  });

  return { goal, reviewsThisWeek, percent: Math.min(100, Math.round((reviewsThisWeek / goal) * 100)) };
}
