"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { sanitizeStudyText } from "@/lib/sanitize-study-text";
import { generateCardsOnlyFromAI, generateRevisionSheetFromAI } from "@/lib/demo-ai";
import { prisma } from "@/lib/db";
import { getUserOrNull, requireUser, sheetWhereForUser } from "@/lib/user-scope";
import { awardBadge } from "@/lib/actions/badge-actions";

export type RevisionSheetFormState = {
  error?: string;
};

function getValue(formData: FormData, key: string) {
  return String(formData.get(key) || "").trim();
}

function parseMeta(formData: FormData) {
  return {
    subject: getValue(formData, "subject") || null,
    level: getValue(formData, "level") || null,
    chapter: getValue(formData, "chapter") || null,
  };
}

export async function getRevisionSheets() {
  const user = await getUserOrNull();
  return prisma.revisionSheet.findMany({
    where: sheetWhereForUser(user?.id ?? null),
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      topic: true,
      subject: true,
      level: true,
      chapter: true,
      createdAt: true,
    },
  });
}

export async function getRevisionSheet(id: string) {
  return prisma.revisionSheet.findUnique({ where: { id } });
}

export async function updateRevisionSheetAction(
  sheetId: string,
  formData: FormData
) {
  const title = getValue(formData, "title");
  const topic = getValue(formData, "topic");
  const content = getValue(formData, "content");

  if (!title || !topic || !content) {
    throw new Error("Titre, sujet et contenu sont obligatoires.");
  }

  await prisma.revisionSheet.update({
    where: { id: sheetId },
    data: {
      title: title.slice(0, 200),
      topic: topic.slice(0, 200),
      content: sanitizeStudyText(content),
      subject: getValue(formData, "subject") || null,
      level: getValue(formData, "level") || null,
      chapter: getValue(formData, "chapter") || null,
    },
  });

  revalidatePath("/fiche");
  revalidatePath(`/fiche/${sheetId}/pdf`);
}

export async function deleteRevisionSheetAction(sheetId: string) {
  await prisma.revisionSheet.delete({ where: { id: sheetId } });
  revalidatePath("/fiche");
  redirect("/fiche");
}

export async function createRevisionSheetAction(
  _previousState: RevisionSheetFormState,
  formData: FormData
): Promise<RevisionSheetFormState> {
  const topic = getValue(formData, "topic");
  const sourceText = getValue(formData, "sourceText");
  const meta = parseMeta(formData);
  const user = await getUserOrNull();

  if (!topic) {
    return { error: "Ajoute un sujet pour créer une fiche." };
  }

  try {
    const sheet = await generateRevisionSheetFromAI({
      topic,
      sourceText: sourceText || undefined,
    });

    await prisma.revisionSheet.create({
      data: {
        title: sheet.title,
        topic,
        content: sheet.content,
        userId: user?.id ?? null,
        ...meta,
      },
    });

    if (user) await awardBadge(user.id, "first_sheet");
  } catch (error) {
    return {
      error:
        error instanceof Error
          ? error.message
          : "Impossible de générer la fiche pour le moment.",
    };
  }

  revalidatePath("/fiche");
  redirect("/fiche");
}

export async function generateCardsPreviewAction(sheetId: string) {
  const sheet = await prisma.revisionSheet.findUnique({ where: { id: sheetId } });
  if (!sheet) throw new Error("Fiche introuvable");

  const cards = await generateCardsOnlyFromAI({
    topic: `Transforme cette fiche en flashcards : ${sheet.title}`,
    sourceText: sheet.content,
    maxCards: 20,
    deckNameHint: sheet.title,
  });

  return cards;
}

export async function convertSheetWithCardsAction(
  sheetId: string,
  cards: { front: string; back: string; hint?: string }[]
) {
  const user = await requireUser();
  const sheet = await prisma.revisionSheet.findUnique({ where: { id: sheetId } });
  if (!sheet) throw new Error("Fiche introuvable");

  await prisma.$transaction(async (tx) => {
    const deck = await tx.deck.create({
      data: {
        name: sheet.title.slice(0, 120),
        description: `Flashcards générées depuis : ${sheet.title}`,
        subject: sheet.subject,
        level: sheet.level,
        chapter: sheet.chapter,
        userId: user.id,
      },
    });

    await tx.card.createMany({
      data: cards.map((card) => ({
        front: card.front.slice(0, 8000),
        back: card.back.slice(0, 8000),
        hint: card.hint?.slice(0, 500) || null,
        deckId: deck.id,
      })),
    });
  });

  revalidatePath("/decks");
  revalidatePath("/statistics");
  redirect("/decks");
}

export async function convertRevisionSheetToDeckAction(sheetId: string) {
  const cards = await generateCardsPreviewAction(sheetId);
  await convertSheetWithCardsAction(sheetId, cards);
}
