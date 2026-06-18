"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { calculateSRS, type Rating } from "@/lib/srs";
import { checkAndAwardBadges } from "@/lib/actions/badge-actions";
import { getUserOrNull } from "@/lib/user-scope";

export type ReviewFilter = "due" | "difficult" | "all";

export async function getCardsForReview(deckId: string, filter: ReviewFilter = "due") {
  const now = new Date();

  if (filter === "all") {
    return prisma.card.findMany({
      where: { deckId },
      orderBy: { createdAt: "asc" },
    });
  }

  if (filter === "difficult") {
    return prisma.card.findMany({
      where: {
        deckId,
        OR: [
          { easeFactor: { lt: 2.0 } },
          { repetition: { lt: 2 } },
        ],
      },
      orderBy: { easeFactor: "asc" },
    });
  }

  return prisma.card.findMany({
    where: { deckId, nextReviewDate: { lte: now } },
    orderBy: { nextReviewDate: "asc" },
  });
}

export async function createCard(deckId: string, formData: FormData) {
  const front = formData.get("front") as string;
  const back = formData.get("back") as string;
  const hint = (formData.get("hint") as string)?.trim() || null;

  if (!front?.trim() || !back?.trim()) {
    throw new Error("Les deux faces de la carte sont obligatoires");
  }

  await prisma.card.create({
    data: {
      front: front.trim(),
      back: back.trim(),
      hint,
      deckId,
    },
  });

  revalidatePath(`/decks/${deckId}`);
  revalidatePath("/decks");
  revalidatePath("/statistics");
}

export async function updateCard(cardId: string, deckId: string, formData: FormData) {
  const front = formData.get("front") as string;
  const back = formData.get("back") as string;
  const hint = (formData.get("hint") as string)?.trim() || null;

  if (!front?.trim() || !back?.trim()) {
    throw new Error("Les deux faces de la carte sont obligatoires");
  }

  await prisma.card.update({
    where: { id: cardId },
    data: { front: front.trim(), back: back.trim(), hint },
  });

  revalidatePath(`/decks/${deckId}`);
  revalidatePath("/decks");
  revalidatePath("/statistics");
}

export async function deleteCard(cardId: string, deckId: string) {
  await prisma.card.delete({ where: { id: cardId } });
  revalidatePath(`/decks/${deckId}`);
  revalidatePath("/decks");
  revalidatePath("/statistics");
}

export async function reviewCard(cardId: string, rating: Rating) {
  const card = await prisma.card.findUnique({ where: { id: cardId } });
  if (!card) throw new Error("Carte introuvable");

  const updated = calculateSRS(
    {
      interval: card.interval,
      repetition: card.repetition,
      easeFactor: card.easeFactor,
      nextReviewDate: card.nextReviewDate,
    },
    rating
  );

  await prisma.$transaction([
    prisma.card.update({
      where: { id: cardId },
      data: {
        interval: updated.interval,
        repetition: updated.repetition,
        easeFactor: updated.easeFactor,
        nextReviewDate: updated.nextReviewDate,
      },
    }),
    prisma.reviewLog.create({ data: { cardId, rating } }),
  ]);

  const user = await getUserOrNull();
  if (user) await checkAndAwardBadges(user.id);

  revalidatePath(`/decks/${card.deckId}`);
  revalidatePath(`/decks/${card.deckId}/review`);
  revalidatePath("/decks");
  revalidatePath("/statistics");
  revalidatePath("/profile");

  return updated;
}

export async function createCardsFromPreview(
  deckId: string,
  cards: { front: string; back: string; hint?: string }[]
) {
  if (cards.length === 0) throw new Error("Aucune carte à créer");

  await prisma.card.createMany({
    data: cards.map((c) => ({
      front: c.front.slice(0, 8000),
      back: c.back.slice(0, 8000),
      hint: c.hint?.slice(0, 500) || null,
      deckId,
    })),
  });

  revalidatePath(`/decks/${deckId}`);
  revalidatePath("/decks");
}
