import Link from "next/link";
import { Layers } from "lucide-react";
import { getDecks } from "@/lib/actions/deck-actions";
import { AiDeckDialog } from "@/components/ai-deck-dialog";
import { CreateDeckDialog } from "@/components/create-deck-dialog";
import { DeckActions } from "@/components/deck-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { DEMO_EMAIL, DEMO_PASSWORD } from "@/lib/demo-data";

export default async function DecksPage({ searchParams }: { searchParams: Promise<{ demo?: string }> }) {
  const { demo } = await searchParams;
  const decks = await getDecks();

  return (
    <main className="min-h-screen bg-background px-6 py-8 text-foreground">
      <div className="mx-auto max-w-6xl space-y-8">
        {demo === "1" && (
          <Card className="border-primary/30 bg-primary/5">
            <CardContent className="p-4 text-sm">
              Compte démo : <strong>{DEMO_EMAIL}</strong> / <strong>{DEMO_PASSWORD}</strong>
            </CardContent>
          </Card>
        )}
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-4xl font-semibold">Mes decks</h1>
            <p className="mt-2 text-muted-foreground">Crée, modifie et révise tes OCTO Cards.</p>
          </div>
          <div className="flex flex-wrap gap-2"><AiDeckDialog /><CreateDeckDialog /></div>
        </header>
        {decks.length === 0 ? (
          <Card className="border-dashed"><CardContent className="flex flex-col items-center py-16 text-center">
            <Layers className="mb-4 h-12 w-12 text-muted-foreground" />
            <h2 className="text-xl font-semibold">Aucun deck</h2>
            <p className="mt-2 text-sm text-muted-foreground">Crée un deck ou utilise l'IA.</p>
            <div className="mt-5 flex gap-2"><AiDeckDialog /><CreateDeckDialog /></div>
          </CardContent></Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {decks.map((deck) => (
              <Card key={deck.id} className="flex h-full flex-col">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-3">
                    <Link href={`/decks/${deck.id}`} className="min-w-0 flex-1">
                      <CardTitle className="truncate text-xl">{deck.name}</CardTitle>
                    </Link>
                    <DeckActions deckId={deck.id} deckName={deck.name} deckDescription={deck.description || ""} redirectTo="/decks" />
                  </div>
                  {deck.description && <CardDescription className="line-clamp-2">{deck.description}</CardDescription>}
                  {(deck.subject || deck.level) && (
                    <p className="text-xs text-muted-foreground">{[deck.subject, deck.level, deck.chapter].filter(Boolean).join(" · ")}</p>
                  )}
                </CardHeader>
                <CardContent className="flex-1">
                  <div className="flex flex-wrap gap-2 text-sm">
                    <Badge variant="outline">{deck.totalCards} cartes</Badge>
                    <Badge variant="secondary">{deck.newCount} nouvelles</Badge>
                    {deck.dueCount > 0 ? <Badge variant="destructive">{deck.dueCount} à revoir</Badge> : <Badge variant="outline">À jour</Badge>}
                  </div>
                </CardContent>
                <CardFooter><Button asChild className="flex-1"><Link href={`/decks/${deck.id}`}>Ouvrir</Link></Button></CardFooter>
              </Card>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
