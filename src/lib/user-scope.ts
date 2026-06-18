import "server-only";

import { getCurrentUser } from "@/lib/auth";

export async function getUserOrNull() {
  return getCurrentUser();
}

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("Connexion requise");
  }
  return user;
}

export function deckWhereForUser(userId: string | null) {
  if (!userId) return { userId: null };
  return { OR: [{ userId }, { userId: null }] };
}

export function sheetWhereForUser(userId: string | null) {
  if (!userId) return { userId: null };
  return { OR: [{ userId }, { userId: null }] };
}
