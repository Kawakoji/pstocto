"use client";

import { useState, useTransition } from "react";
import { convertSheetWithCardsAction } from "@/lib/actions/revision-sheet-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Trash2 } from "lucide-react";

type PreviewCard = { front: string; back: string; hint?: string };

export function SheetConvertPreview({
  sheetId,
  initialCards,
}: {
  sheetId: string;
  initialCards: PreviewCard[];
}) {
  const [cards, setCards] = useState(initialCards);
  const [pending, startTransition] = useTransition();

  const update = (index: number, field: keyof PreviewCard, value: string) => {
    setCards((list) =>
      list.map((card, i) => (i === index ? { ...card, [field]: value } : card))
    );
  };

  return (
    <div className="space-y-4">
      {cards.map((card, index) => (
        <Card key={index}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base">Carte {index + 1}</CardTitle>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setCards((list) => list.filter((_, i) => i !== index))}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            <Input
              value={card.front}
              onChange={(e) => update(index, "front", e.target.value)}
              placeholder="Question"
            />
            <Textarea
              value={card.back}
              onChange={(e) => update(index, "back", e.target.value)}
              placeholder="Réponse"
              rows={3}
            />
            <Input
              value={card.hint || ""}
              onChange={(e) => update(index, "hint", e.target.value)}
              placeholder="Indice (optionnel)"
            />
          </CardContent>
        </Card>
      ))}

      <Button
        type="button"
        variant="outline"
        onClick={() => setCards((list) => [...list, { front: "", back: "" }])}
      >
        <Plus className="mr-1 h-4 w-4" />
        Ajouter une carte
      </Button>

      <p className="text-sm text-muted-foreground">
        Vérifie et modifie chaque carte avant de créer le deck — utile si l&apos;IA a fait une erreur.
      </p>
      <Button
        disabled={pending || cards.length === 0}
        onClick={() =>
          startTransition(() => convertSheetWithCardsAction(sheetId, cards))
        }
      >
        {pending ? "Création..." : "Créer le deck avec ces cartes"}
      </Button>
    </div>
  );
}
