"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/user-scope";
import { getPronoteDemoItems } from "@/lib/pronote-demo-data";
import { createDeckWithAI } from "@/lib/actions/ai-actions";
import { generateRevisionSheetFromAI } from "@/lib/demo-ai";

export async function getPronotePageData(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      pronoteConnectedAt: true,
      pronoteEnt: true,
      pronoteIdentifiant: true,
    },
  });

  if (!user) throw new Error("Utilisateur introuvable");

  const items = user.pronoteConnectedAt
    ? await prisma.pronoteItem.findMany({
        where: { userId },
        orderBy: [{ type: "asc" }, { dueDate: "asc" }, { syncedAt: "desc" }],
      })
    : [];

  return { user, items };
}

export async function getPronoteSession() {
  const user = await requireUser();
  const full = await prisma.user.findUnique({
    where: { id: user.id },
    select: {
      id: true,
      name: true,
      email: true,
      pronoteConnectedAt: true,
      pronoteEnt: true,
      pronoteIdentifiant: true,
    },
  });
  if (!full) throw new Error("Utilisateur introuvable");
  return full;
}

export async function getPronoteItems() {
  const user = await requireUser();
  return prisma.pronoteItem.findMany({
    where: { userId: user.id },
    orderBy: [{ type: "asc" }, { dueDate: "asc" }, { syncedAt: "desc" }],
  });
}

async function syncTeacherPostsForStudent(userId: string, className: string) {
  const posts = await prisma.teacherPost.findMany({ where: { className } });
  if (posts.length === 0) return;
  await prisma.pronoteItem.createMany({
    data: posts.map((post) => ({
      userId,
      type: post.type,
      subject: post.subject,
      title: post.title,
      content: post.content,
      dueDate: post.dueDate,
      teacher: post.teacherName,
      teacherPostId: post.id,
    })),
    skipDuplicates: true,
  });
}

async function syncDemoPronoteItems(userId: string, studentName: string) {
  const existing = await prisma.pronoteItem.count({ where: { userId } });
  if (existing > 0) return;

  const items = getPronoteDemoItems(studentName);
  await prisma.pronoteItem.createMany({
    data: items.map((item) => ({
      userId,
      type: item.type,
      subject: item.subject,
      title: item.title,
      content: item.content,
      dueDate: item.dueDate ?? null,
      teacher: item.teacher ?? null,
    })),
  });
}

export async function connectPronoteAction(formData: FormData) {
  const user = await requireUser();
  const ent = String(formData.get("ent") || "").trim();
  const identifiant = String(formData.get("identifiant") || "").trim();
  const password = String(formData.get("password") || "").trim();

  if (!ent || !identifiant || !password) {
    throw new Error("Renseigne l'ENT, ton identifiant et ton mot de passe Pronote.");
  }

  if (password.length < 3) {
    throw new Error("Mot de passe invalide.");
  }

  const fullUser = await prisma.user.findUnique({ where: { id: user.id } });
  const displayName = fullUser?.name || user.email.split("@")[0];

  const className = String(formData.get("className") || "").trim() || null;

  await prisma.user.update({
    where: { id: user.id },
    data: {
      pronoteConnectedAt: new Date(),
      pronoteEnt: ent,
      pronoteIdentifiant: identifiant,
      ...(className ? { className } : {}),
    },
  });

  await syncDemoPronoteItems(user.id, displayName);
  // Synchroniser les contenus professeur publiés pour cette classe
  if (className) await syncTeacherPostsForStudent(user.id, className);
  revalidatePath("/pronote");
}

export async function disconnectPronoteAction() {
  const user = await requireUser();
  await prisma.$transaction([
    prisma.user.update({
      where: { id: user.id },
      data: {
        pronoteConnectedAt: null,
        pronoteEnt: null,
        pronoteIdentifiant: null,
      },
    }),
    prisma.pronoteItem.deleteMany({ where: { userId: user.id } }),
  ]);
  revalidatePath("/pronote");
}

export async function resyncPronoteAction() {
  const user = await requireUser();
  const full = await prisma.user.findUnique({ where: { id: user.id } });
  if (!full?.pronoteConnectedAt) throw new Error("Connecte-toi d'abord à Pronote");

  await prisma.pronoteItem.deleteMany({ where: { userId: user.id } });
  await syncDemoPronoteItems(user.id, full.name || full.email.split("@")[0]);
  revalidatePath("/pronote");
}

export async function generateFicheFromPronoteItemAction(itemId: string) {
  const user = await requireUser();
  const item = await prisma.pronoteItem.findFirst({
    where: { id: itemId, userId: user.id },
  });
  if (!item) throw new Error("Élément Pronote introuvable");

  redirect(
    `/fiche?topic=${encodeURIComponent(item.title)}&source=${encodeURIComponent(item.content)}&subject=${encodeURIComponent(item.subject)}`
  );
}

export async function generateFlashcardsFromPronoteItemAction(itemId: string) {
  const user = await requireUser();
  const item = await prisma.pronoteItem.findFirst({
    where: { id: itemId, userId: user.id },
  });
  if (!item) throw new Error("Élément Pronote introuvable");

  await createDeckWithAI({
    topic: item.title,
    sourceText: item.content,
    maxCards: 12,
    subject: item.subject,
    level: "Lycée",
    chapter: item.type === "devoir" ? "Devoir Pronote" : "Cours Pronote",
  });

  revalidatePath("/decks");
  redirect("/decks");
}

export async function generateFicheInstantFromPronoteItemAction(itemId: string) {
  const user = await requireUser();
  const item = await prisma.pronoteItem.findFirst({
    where: { id: itemId, userId: user.id },
  });
  if (!item) throw new Error("Élément Pronote introuvable");

  const sheet = await generateRevisionSheetFromAI({
    topic: item.title,
    sourceText: item.content,
  });

  await prisma.revisionSheet.create({
    data: {
      title: sheet.title,
      topic: item.title,
      content: sheet.content,
      subject: item.subject,
      level: "Lycée",
      chapter: item.type === "devoir" ? "Pronote — devoir" : "Pronote — cours",
      userId: user.id,
    },
  });

  revalidatePath("/fiche");
  redirect("/fiche");
}
