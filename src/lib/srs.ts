export type Rating = "again" | "hard" | "good" | "easy";

interface CardSRS {
  interval: number;
  repetition: number;
  easeFactor: number;
  nextReviewDate: Date;
}

const QUALITY_MAP: Record<Rating, number> = {
  again: 0,
  hard: 3,
  good: 4,
  easy: 5,
};

export function calculateSRS(
  card: CardSRS,
  rating: Rating
): CardSRS {
  const quality = QUALITY_MAP[rating];
  let { interval, repetition, easeFactor } = card;

  if (quality < 3) {
    repetition = 0;
    interval = 0;
  } else {
    if (repetition === 0) {
      interval = 1;
    } else if (repetition === 1) {
      interval = 6;
    } else {
      interval = Math.round(interval * easeFactor);
    }
    repetition += 1;
  }

  easeFactor = easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
  if (easeFactor < 1.3) easeFactor = 1.3;

  const now = new Date();
  const nextReviewDate = new Date(now);

  if (quality < 3) {
    nextReviewDate.setMinutes(nextReviewDate.getMinutes() + 1);
  } else {
    nextReviewDate.setDate(nextReviewDate.getDate() + interval);
  }

  return {
    interval,
    repetition,
    easeFactor: Math.round(easeFactor * 100) / 100,
    nextReviewDate,
  };
}

export function getIntervalLabel(rating: Rating, card: CardSRS): string {
  const result = calculateSRS(card, rating);
  if (result.interval === 0) return "< 1 min";
  if (result.interval === 1) return "1 day";
  return `${result.interval} days`;
}
