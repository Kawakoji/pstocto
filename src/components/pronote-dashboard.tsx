"use client";

import { useState, useTransition } from "react";
import { BookOpen, FileText, Layers, LogOut, RefreshCw, Sparkles } from "lucide-react";
import {
  disconnectPronoteAction,
  generateFicheFromPronoteItemAction,
  generateFicheInstantFromPronoteItemAction,
  generateFlashcardsFromPronoteItemAction,
  resyncPronoteAction,
} from "@/lib/actions/pronote-actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export type PronoteItemView = {
  id: string;
  type: string;
  subject: string;
  title: string;
  content: string;
  dueDate: Date | null;
  teacher: string | null;
  syncedAt: Date;
};

function formatDue(date: Date | null) {
  if (!date) return null;
  return date.toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" });
}

function PronoteItemCard({ item }: { item: PronoteItemView }) {
  const [pending, startTransition] = useTransition();

  return (
    <Card className="border-foreground/10">
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <Badge variant={item.type === "devoir" ? "destructive" : "secondary"}>
              {item.type === "devoir" ? "Devoir" : "Cours"}
            </Badge>
            <CardTitle className="text-lg leading-snug">{item.title}</CardTitle>
            <CardDescription>
              {item.subject}{item.teacher ? ` · ${item.teacher}` : ""}
              {item.dueDate ? ` · Pour le ${formatDue(item.dueDate)}` : ""}
            </CardDescription>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="outline"
              disabled={pending}
              onClick={() => startTransition(() => generateFicheFromPronoteItemAction(item.id))}
            >
              <FileText className="mr-1 h-4 w-4" />
              Fiche
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={pending}
              onClick={() => startTransition(() => generateFicheInstantFromPronoteItemAction(item.id))}
            >
              <Sparkles className="mr-1 h-4 w-4" />
              Fiche IA
            </Button>
            <Button
              size="sm"
              disabled={pending}
              onClick={() => startTransition(() => generateFlashcardsFromPronoteItemAction(item.id))}
            >
              <Layers className="mr-1 h-4 w-4" />
              Flashcards
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <p className="line-clamp-3 text-sm text-muted-foreground whitespace-pre-line">{item.content}</p>
      </CardContent>
    </Card>
  );
}

export function PronoteDashboard({
  studentName,
  ent,
  identifiant,
  items,
}: {
  studentName: string;
  ent: string;
  identifiant: string;
  items: PronoteItemView[];
}) {
  const [tab, setTab] = useState<"devoir" | "cours">("devoir");
  const [syncPending, startSync] = useTransition();

  const devoirs = items.filter((i) => i.type === "devoir");
  const cours = items.filter((i) => i.type === "cours");
  const visible = tab === "devoir" ? devoirs : cours;

  return (
    <div className="space-y-6">
      <Card className="border-[#1e4b8f]/30 bg-[#0d2847]/40">
        <CardContent className="flex flex-wrap items-center justify-between gap-4 p-5">
          <div>
            <p className="text-sm text-[#60a5fa]">Compte Pronote connecté</p>
            <p className="text-lg font-semibold">{studentName}</p>
            <p className="text-sm text-muted-foreground">{ent} · {identifiant}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={syncPending}
              onClick={() => startSync(() => resyncPronoteAction())}
            >
              <RefreshCw className="mr-1 h-4 w-4" />
              Synchroniser
            </Button>
            <form action={disconnectPronoteAction}>
              <Button variant="outline" size="sm" type="submit">
                <LogOut className="mr-1 h-4 w-4" />
                Déconnecter
              </Button>
            </form>
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-2">
        <Button
          variant={tab === "devoir" ? "default" : "outline"}
          onClick={() => setTab("devoir")}
        >
          <BookOpen className="mr-1 h-4 w-4" />
          Devoirs ({devoirs.length})
        </Button>
        <Button
          variant={tab === "cours" ? "default" : "outline"}
          onClick={() => setTab("cours")}
        >
          <FileText className="mr-1 h-4 w-4" />
          Cours ({cours.length})
        </Button>
      </div>

      <div className="space-y-3">
        {visible.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="py-12 text-center text-sm text-muted-foreground">
              Aucun élément dans cette catégorie.
            </CardContent>
          </Card>
        ) : (
          visible.map((item) => <PronoteItemCard key={item.id} item={item} />)
        )}
      </div>
    </div>
  );
}
