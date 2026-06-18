"use server";

import { redirect } from "next/navigation";
import {
  clearAuthCookie,
  hashPassword,
  normalizeEmail,
  setAuthCookie,
  verifyPassword,
} from "@/lib/auth";
import { prisma } from "@/lib/db";

export type AuthFormState = {
  error?: string;
};

function getFormValue(formData: FormData, key: string) {
  return String(formData.get(key) || "").trim();
}

export async function signUpAction(
  _previousState: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const name = getFormValue(formData, "name");
  const email = normalizeEmail(getFormValue(formData, "email"));
  const password = getFormValue(formData, "password");

  if (!email || !password) {
    return { error: "Email and password are required." };
  }

  if (password.length < 8) {
    return { error: "Password must be at least 8 characters." };
  }

  const existingUser = await prisma.user.findUnique({ where: { email } });

  if (existingUser) {
    return { error: "An account already exists with this email." };
  }

  const { hash, salt } = hashPassword(password);
  const user = await prisma.user.create({
    data: {
      email,
      name: name || null,
      passwordHash: hash,
      passwordSalt: salt,
    },
  });

  await setAuthCookie(user.id);
  redirect("/decks");
}

export async function signInAction(
  _previousState: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const email = normalizeEmail(getFormValue(formData, "email"));
  const password = getFormValue(formData, "password");

  if (!email || !password) {
    return { error: "Email and password are required." };
  }

  const user = await prisma.user.findUnique({ where: { email } });

  if (!user || !verifyPassword(password, user.passwordSalt, user.passwordHash)) {
    return { error: "Invalid email or password." };
  }

  await setAuthCookie(user.id);
  redirect("/decks");
}

export async function logoutAction() {
  await clearAuthCookie();
  redirect("/");
}
