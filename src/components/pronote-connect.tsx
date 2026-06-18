"use client";

import { useTransition } from "react";
import { GraduationCap, Link2, Lock, School, User } from "lucide-react";
import { connectPronoteAction } from "@/lib/actions/pronote-actions";
import { PRONOTE_ENT_OPTIONS } from "@/lib/pronote-demo-data";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function PronoteConnect({ studentName }: { studentName: string }) {
  const [pending, startTransition] = useTransition();

  return (
    <Card>
      <CardHeader>
        <div className="mb-2 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary text-sm font-semibold text-primary-foreground">
            P
          </div>
          <div>
            <CardTitle className="text-xl">Connexion Pronote</CardTitle>
            <CardDescription>
              Bonjour {studentName} — connecte ton ENT pour importer devoirs et cours.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            const formData = new FormData(e.currentTarget);
            startTransition(() => connectPronoteAction(formData));
          }}
        >
          <div className="grid gap-2">
            <Label htmlFor="ent" className="flex items-center gap-2">
              <School className="h-4 w-4 text-muted-foreground" />
              Établissement (ENT)
            </Label>
            <select
              id="ent"
              name="ent"
              required
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              defaultValue="lycee-demo"
            >
              {PRONOTE_ENT_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.label}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="identifiant" className="flex items-center gap-2">
              <User className="h-4 w-4 text-muted-foreground" />
              Identifiant Pronote
            </Label>
            <Input
              id="identifiant"
              name="identifiant"
              placeholder="prenom.nom"
              defaultValue={studentName.toLowerCase().replace(/\s+/g, ".")}
              required
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="className" className="flex items-center gap-2">
              <GraduationCap className="h-4 w-4 text-muted-foreground" />
              Ma classe
            </Label>
            <select
              id="className"
              name="className"
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
            >
              <option value="">Choisir ma classe…</option>
              {["2nde A","2nde B","1ère S","1ère L","1ère ES","Terminale S","Terminale L","Terminale ES","Autre"].map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="password" className="flex items-center gap-2">
              <Lock className="h-4 w-4 text-muted-foreground" />
              Mot de passe
            </Label>
            <Input id="password" name="password" type="password" placeholder="••••••••" required />
          </div>
          <Button type="submit" className="w-full" disabled={pending}>
            <Link2 className="mr-2 h-4 w-4" />
            {pending ? "Connexion..." : "Se connecter à Pronote"}
          </Button>
        </form>
        <p className="mt-4 text-xs text-muted-foreground">
          Mode démonstration : synchronise des devoirs et cours exemples (aucun accès réel à Pronote).
        </p>
      </CardContent>
    </Card>
  );
}
