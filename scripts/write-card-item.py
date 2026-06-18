from pathlib import Path

t = "d" + "iv"

content = f'''"use client";

import {{ useEffect, useState }} from "react";
import {{ useRouter }} from "next/navigation";
import type {{ Card as PrismaCard }} from "@prisma/client";
import {{ deleteCard, updateCard }} from "@/lib/actions/card-actions";
import {{ Card, CardContent }} from "@/components/ui/card";
import {{ Button }} from "@/components/ui/button";
import {{ Badge }} from "@/components/ui/badge";
import {{ Textarea }} from "@/components/ui/textarea";
import {{ Input }} from "@/components/ui/input";
import {{ Label }} from "@/components/ui/label";
import {{ Pencil, Trash2, Check, X }} from "lucide-react";

export function CardItem({{ card, deckId }}: {{ card: PrismaCard; deckId: string }}) {{
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [pending, setPending] = useState(false);
  const [front, setFront] = useState(card.front);
  const [back, setBack] = useState(card.back);
  const [hint, setHint] = useState(card.hint || "");

  useEffect(() => {{
    setFront(card.front);
    setBack(card.back);
    setHint(card.hint || "");
  }}, [card]);

  const isDue = new Date(card.nextReviewDate) <= new Date();
  const isNew = card.repetition === 0 && card.interval === 0;

  async function handleDelete() {{
    if (!confirm("Supprimer cette carte ?")) return;
    setDeleting(true);
    await deleteCard(card.id, deckId);
    router.refresh();
  }}

  async function handleSave() {{
    const fd = new FormData();
    fd.set("front", front);
    fd.set("back", back);
    fd.set("hint", hint);
    setPending(true);
    try {{
      await updateCard(card.id, deckId, fd);
      setEditing(false);
      router.refresh();
    }} finally {{
      setPending(false);
    }}
  }}

  function handleCancel() {{
    setFront(card.front);
    setBack(card.back);
    setHint(card.hint || "");
    setEditing(false);
  }}

  if (editing) {{
    return (
      <Card className="border-primary/40">
        <CardContent className="grid gap-4 pt-4">
          <p className="text-sm font-medium text-[#00f5ff]">Modification de la carte</p>
          <{t} className="grid gap-2">
            <Label htmlFor={{`front-${{card.id}}`}}>Question (recto)</Label>
            <Textarea
              id={{`front-${{card.id}}`}}
              value={{front}}
              onChange={{(e) => setFront(e.target.value)}}
              rows={{3}}
              className="text-sm"
            />
          </{t}>
          <{t} className="grid gap-2">
            <Label htmlFor={{`back-${{card.id}}`}}>Réponse (verso)</Label>
            <Textarea
              id={{`back-${{card.id}}`}}
              value={{back}}
              onChange={{(e) => setBack(e.target.value)}}
              rows={{4}}
              className="text-sm"
            />
          </{t}>
          <{t} className="grid gap-2">
            <Label htmlFor={{`hint-${{card.id}}`}}>Indice (optionnel)</Label>
            <Input
              id={{`hint-${{card.id}}`}}
              value={{hint}}
              onChange={{(e) => setHint(e.target.value)}}
              placeholder="Petit rappel si l'IA s'est trompée..."
            />
          </{t}>
          <{t} className="flex flex-wrap gap-2">
            <Button size="sm" onClick={{handleSave}} disabled={{pending}}>
              <Check className="mr-1 h-3 w-3" />
              {{pending ? "Enregistrement..." : "Enregistrer"}}
            </Button>
            <Button size="sm" variant="outline" onClick={{handleCancel}} disabled={{pending}}>
              <X className="mr-1 h-3 w-3" />
              Annuler
            </Button>
          </{t}>
        </CardContent>
      </Card>
    );
  }}

  return (
    <Card className="border-foreground/10">
      <CardContent className="flex flex-col gap-4 pt-4 sm:flex-row sm:items-start">
        <{t} className="min-w-0 flex-1 grid gap-3 sm:grid-cols-2">
          <{t}>
            <p className="text-xs font-medium text-muted-foreground mb-1">Question</p>
            <p className="text-sm whitespace-pre-wrap">{{card.front}}</p>
          </{t}>
          <{t}>
            <p className="text-xs font-medium text-muted-foreground mb-1">Réponse</p>
            <p className="text-sm whitespace-pre-wrap">{{card.back}}</p>
            {{card.hint ? (
              <p className="mt-2 text-xs text-amber-200/90">Indice : {{card.hint}}</p>
            ) : null}}
          </{t}>
        </{t}>
        <{t} className="flex shrink-0 flex-wrap items-center gap-2">
          {{isNew ? <Badge variant="secondary">Nouvelle</Badge> : null}}
          {{isDue && !isNew ? <Badge variant="destructive">À revoir</Badge> : null}}
          <Button size="sm" variant="outline" onClick={{() => setEditing(true)}}>
            <Pencil className="mr-1 h-3.5 w-3.5" />
            Modifier
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="text-destructive"
            onClick={{handleDelete}}
            disabled={{deleting}}
          >
            <Trash2 className="mr-1 h-3.5 w-3.5" />
            Supprimer
          </Button>
        </{t}>
      </CardContent>
    </Card>
  );
}}
'''

Path(r"c:\Users\adamh\Desktop\pst\src\components\card-item.tsx").write_text(content, encoding="utf-8")
print("ok")
