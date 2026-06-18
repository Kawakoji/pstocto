import { prisma } from "@/lib/db";
import { deckWhereForUser } from "@/lib/user-scope";

function toLocalDateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
    date.getDate()
  ).padStart(2, "0")}`;
}

function addDays(date: Date, days: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function getCurrentStreak(reviewDates: Date[]) {
  const reviewedDays = new Set(reviewDates.map(toLocalDateKey));
  const today = new Date();
  let cursor = reviewedDays.has(toLocalDateKey(today)) ? today : addDays(today, -1);
  let streak = 0;

  while (reviewedDays.has(toLocalDateKey(cursor))) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }

  return streak;
}

function getLongestStreak(reviewDates: Date[]) {
  const sortedDays = Array.from(new Set(reviewDates.map(toLocalDateKey))).sort();
  let longest = 0;
  let current = 0;
  let previous: Date | null = null;

  for (const day of sortedDays) {
    const date = new Date(`${day}T00:00:00`);
    const isConsecutive = previous
      ? toLocalDateKey(addDays(previous, 1)) === toLocalDateKey(date)
      : false;

    current = isConsecutive ? current + 1 : 1;
    longest = Math.max(longest, current);
    previous = date;
  }

  return longest;
}

function getWeekStart() {
  const start = new Date();
  start.setDate(start.getDate() - start.getDay() + 1);
  start.setHours(0, 0, 0, 0);
  return start;
}

function getTodayStart() {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  return start;
}

export type DeckStatSummary = {
  id: string;
  name: string;
  totalCards: number;
  dueCount: number;
};

export async function getLearningStats(userId?: string | null) {
  const deckFilter = deckWhereForUser(userId ?? null);
  const now = new Date();
  const weekStart = getWeekStart();
  const todayStart = getTodayStart();
  const chartStart = addDays(now, -6);
  chartStart.setHours(0, 0, 0, 0);
  const streakLookback = addDays(now, -365);
  streakLookback.setHours(0, 0, 0, 0);

  const logFilter = { card: { deck: deckFilter } };

  const [
    decks,
    user,
    totalCards,
    dueCards,
    newCards,
    masteredCards,
    reviewedCards,
    reviewsToday,
    reviewsThisWeek,
    totalReviews,
    successfulReviews,
    recentReviewDates,
    chartReviewDates,
    dueByDeck,
  ] = await Promise.all([
    prisma.deck.findMany({
      where: deckFilter,
      select: { id: true, name: true, _count: { select: { cards: true } } },
      orderBy: { updatedAt: "desc" },
    }),
    userId
      ? prisma.user.findUnique({ where: { id: userId }, select: { weeklyGoal: true } })
      : Promise.resolve(null),
    prisma.card.count({ where: { deck: deckFilter } }),
    prisma.card.count({ where: { deck: deckFilter, nextReviewDate: { lte: now } } }),
    prisma.card.count({ where: { deck: deckFilter, repetition: 0, interval: 0 } }),
    prisma.card.count({ where: { deck: deckFilter, repetition: { gte: 3 } } }),
    prisma.card.count({ where: { deck: deckFilter, reviewLogs: { some: {} } } }),
    prisma.reviewLog.count({ where: { ...logFilter, reviewedAt: { gte: todayStart } } }),
    prisma.reviewLog.count({ where: { ...logFilter, reviewedAt: { gte: weekStart } } }),
    prisma.reviewLog.count({ where: logFilter }),
    prisma.reviewLog.count({
      where: { ...logFilter, rating: { in: ["good", "easy"] } },
    }),
    prisma.reviewLog.findMany({
      where: { ...logFilter, reviewedAt: { gte: streakLookback } },
      select: { reviewedAt: true },
    }),
    prisma.reviewLog.findMany({
      where: { ...logFilter, reviewedAt: { gte: chartStart } },
      select: { reviewedAt: true },
    }),
    prisma.card.groupBy({
      by: ["deckId"],
      where: { deck: deckFilter, nextReviewDate: { lte: now } },
      _count: true,
    }),
  ]);

  const weeklyGoal = user?.weeklyGoal ?? 30;
  const successRate =
    totalReviews > 0 ? Math.round((successfulReviews / totalReviews) * 100) : 0;
  const averageCardsPerDeck =
    decks.length > 0 ? Math.round((totalCards / decks.length) * 10) / 10 : 0;
  const streakDates = recentReviewDates.map((log) => log.reviewedAt);
  const currentStreak = getCurrentStreak(streakDates);
  const longestStreak = getLongestStreak(streakDates);

  const dueMap = new Map(dueByDeck.map((row) => [row.deckId, row._count]));
  const deckSummaries: DeckStatSummary[] = decks.map((deck) => ({
    id: deck.id,
    name: deck.name,
    totalCards: deck._count.cards,
    dueCount: dueMap.get(deck.id) ?? 0,
  }));

  const reviewsByDay: Record<string, number> = {};
  for (let i = 6; i >= 0; i--) {
    reviewsByDay[toLocalDateKey(addDays(now, -i))] = 0;
  }
  for (const log of chartReviewDates) {
    const key = toLocalDateKey(log.reviewedAt);
    if (key in reviewsByDay) reviewsByDay[key] += 1;
  }

  return {
    decks: deckSummaries,
    totalReviews,
    now,
    totalCards,
    dueCards,
    newCards,
    masteredCards,
    reviewedCards,
    reviewsToday,
    reviewsThisWeek,
    weeklyGoal,
    weeklyProgressPercent: Math.min(100, Math.round((reviewsThisWeek / weeklyGoal) * 100)),
    successRate,
    averageCardsPerDeck,
    currentStreak,
    longestStreak,
    reviewsByDay: Object.entries(reviewsByDay).map(([date, count]) => ({ date, count })),
  };
}
