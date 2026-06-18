"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";

export type TeacherPostInput = {
  type: "cours" | "devoir";
  subject: string;
  title: string;
  content: string;
  teacherName: string;
  className: string;
  dueDate?: string | null;
};

export async function createTeacherPost(input: TeacherPostInput) {
  if (!input.title?.trim()) throw new Error("Le titre est obligatoire.");
  if (!input.subject?.trim()) throw new Error("La matière est obligatoire.");
  if (!input.content?.trim()) throw new Error("Le contenu est obligatoire.");
  if (!input.teacherName?.trim()) throw new Error("Le nom du professeur est obligatoire.");
  if (!input.className?.trim()) throw new Error("La classe est obligatoire.");

  const post = await prisma.teacherPost.create({
    data: {
      type: input.type,
      subject: input.subject.trim(),
      title: input.title.trim(),
      content: input.content.trim(),
      teacherName: input.teacherName.trim(),
      className: input.className.trim(),
      dueDate: input.dueDate ? new Date(input.dueDate) : null,
    },
  });

  // Synchroniser avec tous les élèves de cette classe
  await syncTeacherPostToStudents(post.id);

  revalidatePath("/professeur");
  revalidatePath("/pronote");
  return post;
}

export async function deleteTeacherPost(id: string) {
  await prisma.teacherPost.delete({ where: { id } });
  revalidatePath("/professeur");
  revalidatePath("/pronote");
}

export async function getTeacherPosts(filters?: { className?: string; type?: string }) {
  return prisma.teacherPost.findMany({
    where: {
      ...(filters?.className ? { className: filters.className } : {}),
      ...(filters?.type ? { type: filters.type } : {}),
    },
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { pronoteItems: true } } },
  });
}

export async function getTeacherClasses() {
  const posts = await prisma.teacherPost.findMany({ select: { className: true }, distinct: ["className"] });
  return [...new Set(posts.map((p) => p.className))].sort();
}

/** Pousse un TeacherPost dans les PronoteItem des élèves de la classe. */
async function syncTeacherPostToStudents(postId: string) {
  const post = await prisma.teacherPost.findUnique({ where: { id: postId } });
  if (!post) return;

  // Trouver les élèves de cette classe (champ className sur User)
  const students = await prisma.user.findMany({
    where: { className: post.className, pronoteConnectedAt: { not: null } },
    select: { id: true },
  });

  if (students.length === 0) return;

  await prisma.pronoteItem.createMany({
    data: students.map((s) => ({
      userId: s.id,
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

/** Resync manuel d'un post vers tous les élèves de la classe. */
export async function resyncTeacherPostAction(postId: string) {
  // Supprimer les items existants liés à ce post
  await prisma.pronoteItem.deleteMany({ where: { teacherPostId: postId } });
  await syncTeacherPostToStudents(postId);
  revalidatePath("/professeur");
  revalidatePath("/pronote");
}
