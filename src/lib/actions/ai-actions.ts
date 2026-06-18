"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { generateDeckWithCardsFromAI, generateCardsOnlyFromAI } from "@/lib/demo-ai";
import { getUserOrNull } from "@/lib/user-scope";

export async function createDeckWithAI(input: {
  topic: string;
  sourceText?: string;
  maxCards: number;
  subject?: string;
  level?: string;
  chapter?: string;
}) {
  if (!input.topic?.trim()) {
    throw new Error("Indique un sujet pour l'IA");
  }

  const user = await getUserOrNull();
  const { deckName, description, cards } = await generateDeckWithCardsFromAI({
    topic: input.topic.trim(),
    sourceText: input.sourceText?.trim() || undefined,
    maxCards: input.maxCards,
  });

  await prisma.$transaction(async (tx) => {
    const deck = await tx.deck.create({
      data: {
        name: deckName.slice(0, 120),
        description,
        userId: user?.id ?? null,
        subject: input.subject || null,
        level: input.level || null,
        chapter: input.chapter || null,
      },
    });
    await tx.card.createMany({
      data: cards.map((c) => ({
        front: c.front.slice(0, 8000),
        back: c.back.slice(0, 8000),
        deckId: deck.id,
      })),
    });
  });

  revalidatePath("/");
  revalidatePath("/decks");
  revalidatePath("/statistics");
}

export async function addCardsWithAI(input: {
  deckId: string;
  topic: string;
  sourceText?: string;
  maxCards: number;
  deckNameHint?: string;
}) {
  if (!input.topic?.trim()) {
    throw new Error("Indique un prompt pour générer des cartes");
  }

  const deck = await prisma.deck.findUnique({ where: { id: input.deckId } });
  if (!deck) throw new Error("Deck introuvable");

  const cards = await generateCardsOnlyFromAI({
    topic: input.topic.trim(),
    sourceText: input.sourceText?.trim() || undefined,
    maxCards: input.maxCards,
    deckNameHint: input.deckNameHint ?? deck.name,
  });

  await prisma.card.createMany({
    data: cards.map((c) => ({
      front: c.front.slice(0, 8000),
      back: c.back.slice(0, 8000),
      deckId: input.deckId,
    })),
  });

  revalidatePath(`/decks/${input.deckId}`);
  revalidatePath("/decks");
  revalidatePath("/statistics");
}
