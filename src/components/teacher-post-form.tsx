"use client";

import { useState, useTransition } from "react";
import { BookOpen, FileText, Plus, Send } from "lucide-react";
import { createTeacherPost, type TeacherPostInput } from "@/lib/actions/teacher-actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const SUBJECTS = [
  "Mathématiques", "Français", "Histoire-Géographie", "SVT", "Physique-Chimie",
  "Anglais", "Espagnol", "Philosophie", "SES", "NSI", "EPS", "Arts plastiques", "Autre",
];

const CLASSES = [
  "2nde A", "2nde B", "1ère S", "1ère L", "1ère ES",
  "Terminale S", "Terminale L", "Terminale ES", "Autre",
];

export function TeacherPostForm({ onSuccess }: { onSuccess?: () => void }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [type, setType] = useState<"cours" | "devoir">("cours");

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSuccess(false);
    const fd = new FormData(e.currentTarget);

    const input: TeacherPostInput = {
      type,
      subject: String(fd.get("subject") || "").trim(),
      title: String(fd.get("title") || "").trim(),
      content: String(fd.get("content") || "").trim(),
      teacherName: String(fd.get("teacherName") || "").trim(),
      className: String(fd.get("className") || "").trim(),
      dueDate: type === "devoir" ? (String(fd.get("dueDate") || "") || null) : null,
    };

    startTransition(async () => {
      try {
        await createTeacherPost(input);
        setSuccess(true);
        (e.target as HTMLFormElement).reset();
        onSuccess?.();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Une erreur est survenue.");
      }
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Plus className="h-5 w-5" />
          Publier un contenu
        </CardTitle>
        <CardDescription>
          Le contenu sera synchronisé dans l&apos;espace Pronote de tous les élèves de la classe sélectionnée
          qui ont connecté leur compte.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Type */}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setType("cours")}
              className={`flex flex-1 items-center justify-center gap-2 rounded-lg border px-4 py-3 text-sm font-medium transition-colors ${
                type === "cours"
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background hover:bg-muted"
              }`}
            >
              <BookOpen className="h-4 w-4" />
              Cours
            </button>
            <button
              type="button"
              onClick={() => setType("devoir")}
              className={`flex flex-1 items-center justify-center gap-2 rounded-lg border px-4 py-3 text-sm font-medium transition-colors ${
                type === "devoir"
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background hover:bg-muted"
              }`}
            >
              <FileText className="h-4 w-4" />
              Devoir
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="teacherName">Votre nom</Label>
              <Input id="teacherName" name="teacherName" placeholder="M. Martin" required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="className">Classe</Label>
              <select
                id="className"
                name="className"
                required
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              >
                <option value="">Choisir une classe…</option>
                {CLASSES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="subject">Matière</Label>
              <select
                id="subject"
                name="subject"
                required
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              >
                <option value="">Choisir une matière…</option>
                {SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            {type === "devoir" && (
              <div className="grid gap-2">
                <Label htmlFor="dueDate">Date limite</Label>
                <Input id="dueDate" name="dueDate" type="date" />
              </div>
            )}
          </div>

          <div className="grid gap-2">
            <Label htmlFor="title">Titre</Label>
            <Input
              id="title"
              name="title"
              placeholder={type === "cours" ? "Cours — Suites numériques (ch.4)" : "DM n°3 — Suites numériques"}
              required
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="content">
              {type === "cours" ? "Contenu du cours" : "Énoncé du devoir"}
            </Label>
            <Textarea
              id="content"
              name="content"
              rows={7}
              placeholder={
                type === "cours"
                  ? "Résumé du cours, notions clés, formules importantes…"
                  : "Exercices à faire, consignes, ressources…"
              }
              required
            />
          </div>

          {error && (
            <p className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
              {error}
            </p>
          )}
          {success && (
            <p className="rounded-md border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-600 dark:text-emerald-400">
              ✓ Contenu publié et synchronisé avec les élèves de la classe.
            </p>
          )}

          <Button type="submit" disabled={pending} className="w-full">
            <Send className="mr-2 h-4 w-4" />
            {pending ? "Publication en cours…" : "Publier et synchroniser"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
