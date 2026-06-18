"use client";

import { useActionState } from "react";
import { Sparkles } from "lucide-react";
import {
  createRevisionSheetAction,
  type RevisionSheetFormState,
} from "@/lib/actions/revision-sheet-actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const initialState: RevisionSheetFormState = {};

export function RevisionSheetForm({
  defaultTopic = "",
  defaultSource = "",
}: {
  defaultTopic?: string;
  defaultSource?: string;
}) {
  const [state, formAction, pending] = useActionState(createRevisionSheetAction, initialState);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Créer une fiche avec l&apos;IA</CardTitle>
        <CardDescription>
          Donne un sujet, un cours ou des notes : Octo Learn génère une fiche de révision exportable en PDF.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="space-y-4">
          <div className="grid gap-2">
            <Label htmlFor="topic">Sujet</Label>
            <Input
              id="topic"
              name="topic"
              placeholder="Ex: Photosynthèse, suites numériques, droit constitutionnel..."
              defaultValue={defaultTopic}
              required
            />
          </div>

          <div className="grid gap-2 sm:grid-cols-3">
            <div className="grid gap-2">
              <Label htmlFor="subject">Matière</Label>
              <Input id="subject" name="subject" placeholder="SVT" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="level">Niveau</Label>
              <Input id="level" name="level" placeholder="Seconde" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="chapter">Chapitre</Label>
              <Input id="chapter" name="chapter" placeholder="Ch. 3" />
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="sourceText">Cours ou notes (optionnel)</Label>
            <Textarea
              id="sourceText"
              name="sourceText"
              rows={7}
              placeholder="Colle ton cours, ton résumé ou les notions importantes ici..."
              defaultValue={defaultSource}
            />
          </div>

          {state.error && (
            <p className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
              {state.error}
            </p>
          )}

          <Button type="submit" disabled={pending}>
            <Sparkles className="h-4 w-4" />
            {pending ? "Génération..." : "Créer la fiche"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
