"use client";

import { useState, useRef } from "react";
import { createCard } from "@/lib/actions/card-actions";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus } from "lucide-react";

export function AddCardForm({ deckId }: { deckId: string }) {
  const [loading, setLoading] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    try {
      await createCard(deckId, formData);
      formRef.current?.reset();
    } catch {
      alert("Error while creating the card");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Plus className="h-5 w-5" />
          Ajouter une carte
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form ref={formRef} action={handleSubmit} className="grid gap-4 sm:grid-cols-2">
          <div className="grid gap-2">
            <Label htmlFor="front">Front (question)</Label>
            <Textarea
              id="front"
              name="front"
              placeholder="Ex: What is the capital of France?"
              rows={3}
              required
            />
            <p className="text-xs text-muted-foreground">Supports basic Markdown</p>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="back">Back (answer)</Label>
            <Textarea
              id="back"
              name="back"
              placeholder="Ex: Paris"
              rows={3}
              required
            />
            <p className="text-xs text-muted-foreground">Supports basic Markdown</p>
          </div>
          <div className="grid gap-2 sm:col-span-2">
            <Label htmlFor="hint">Indice (optionnel)</Label>
            <Input id="hint" name="hint" placeholder="Un petit rappel..." />
          </div>
          <div className="sm:col-span-2">
            <Button type="submit" disabled={loading}>
              {loading ? "Ajout..." : "Ajouter la carte"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
