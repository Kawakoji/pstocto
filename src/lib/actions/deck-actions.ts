"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { getUserOrNull, deckWhereForUser } from "@/lib/user-scope";

function parseMeta(formData: FormData) {
  return {
    subject: (formData.get("subject") as string)?.trim() || null,
    level: (formData.get("level") as string)?.trim() || null,
    chapter: (formData.get("chapter") as string)?.trim() || null,
  };
}

export async function getDecks() {
  const user = await getUserOrNull();
  const deckFilter = deckWhereForUser(user?.id ?? null);
  const now = new Date();

  const decks = await prisma.deck.findMany({
    where: deckFilter,
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      name: true,
      description: true,
      subject: true,
      level: true,
      chapter: true,
      userId: true,
      createdAt: true,
      updatedAt: true,
      _count: { select: { cards: true } },
    },
  });

  if (decks.length === 0) return [];

  const deckIds = decks.map((deck) => deck.id);
  const [dueCounts, newCounts] = await Promise.all([
    prisma.card.groupBy({
      by: ["deckId"],
      where: { deckId: { in: deckIds }, nextReviewDate: { lte: now } },
      _count: true,
    }),
    prisma.card.groupBy({
      by: ["deckId"],
      where: { deckId: { in: deckIds }, repetition: 0, interval: 0 },
      _count: true,
    }),
  ]);

  const dueMap = new Map(dueCounts.map((row) => [row.deckId, row._count]));
  const newMap = new Map(newCounts.map((row) => [row.deckId, row._count]));

  return decks.map((deck) => ({
    id: deck.id,
    name: deck.name,
    description: deck.description,
    subject: deck.subject,
    level: deck.level,
    chapter: deck.chapter,
    userId: deck.userId,
    createdAt: deck.createdAt,
    updatedAt: deck.updatedAt,
    cards: [],
    totalCards: deck._count.cards,
    dueCount: dueMap.get(deck.id) ?? 0,
    newCount: newMap.get(deck.id) ?? 0,
  }));
}

export async function getDeck(id: string) {
  const user = await getUserOrNull();
  const deck = await prisma.deck.findUnique({
    where: { id },
    include: { cards: { orderBy: { createdAt: "desc" } } },
  });
  if (!deck) return null;
  if (user && deck.userId && deck.userId !== user.id) return null;
  return deck;
}

export async function createDeck(formData: FormData) {
  const user = await getUserOrNull();
  const name = formData.get("name") as string;
  const description = formData.get("description") as string | null;
  const meta = parseMeta(formData);

  if (!name || name.trim().length === 0) {
    throw new Error("Le nom du deck est obligatoire");
  }

  await prisma.deck.create({
    data: {
      name: name.trim(),
      description: description?.trim() || null,
      userId: user?.id ?? null,
      ...meta,
    },
  });

  revalidatePath("/");
  revalidatePath("/decks");
  revalidatePath("/statistics");
}

export async function updateDeck(id: string, formData: FormData) {
  const name = formData.get("name") as string;
  const description = formData.get("description") as string | null;
  const meta = parseMeta(formData);

  if (!name || name.trim().length === 0) {
    throw new Error("Le nom du deck est obligatoire");
  }

  await prisma.deck.update({
    where: { id },
    data: {
      name: name.trim(),
      description: description?.trim() || null,
      ...meta,
    },
  });

  revalidatePath("/");
  revalidatePath("/decks");
  revalidatePath(`/decks/${id}`);
  revalidatePath("/statistics");
}

export async function deleteDeck(id: string) {
  await prisma.deck.delete({ where: { id } });
  revalidatePath("/");
  revalidatePath("/decks");
  revalidatePath("/statistics");
}
