"use server";

import { prisma } from "@/lib/db";
import { BADGE_DEFINITIONS, type BadgeId } from "@/lib/badges";
import { getLearningStats } from "@/lib/stats";
import { requireUser } from "@/lib/user-scope";

export async function awardBadge(userId: string, badgeId: BadgeId) {
  await prisma.userBadge.upsert({
    where: { userId_badgeId: { userId, badgeId } },
    update: {},
    create: { userId, badgeId },
  });
}

export async function checkAndAwardBadges(userId: string) {
  const stats = await getLearningStats(userId);
  const earned = await prisma.userBadge.findMany({ where: { userId } });
  const earnedIds = new Set(earned.map((b) => b.badgeId));

  const maybeAward = async (id: BadgeId, condition: boolean) => {
    if (condition && !earnedIds.has(id)) await awardBadge(userId, id);
  };

  await maybeAward("first_review", stats.totalReviews >= 1);
  await maybeAward("streak_3", stats.currentStreak >= 3);
  await maybeAward("streak_7", stats.currentStreak >= 7);
  await maybeAward("cards_50", stats.masteredCards >= 50);
  await maybeAward("weekly_goal", stats.reviewsThisWeek >= stats.weeklyGoal);
}

export async function getUserBadges(userId: string) {
  const earned = await prisma.userBadge.findMany({
    where: { userId },
    orderBy: { earnedAt: "desc" },
  });
  const earnedSet = new Set(earned.map((b) => b.badgeId));

  return BADGE_DEFINITIONS.map((badge) => ({
    ...badge,
    earned: earnedSet.has(badge.id),
    earnedAt: earned.find((e) => e.badgeId === badge.id)?.earnedAt ?? null,
  }));
}

export async function updateWeeklyGoalAction(goal: number) {
  const user = await requireUser();
  const value = Math.min(200, Math.max(5, Math.round(goal)));
  await prisma.user.update({ where: { id: user.id }, data: { weeklyGoal: value } });
}
