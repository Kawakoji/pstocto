import { notFound } from "next/navigation";
import Link from "next/link";
import { getDeck } from "@/lib/actions/deck-actions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, BookOpen } from "lucide-react";
import { AddCardForm } from "@/components/add-card-form";
import { CardItem } from "@/components/card-item";
import { DeckActions } from "@/components/deck-actions";
import { AiCardsDialog } from "@/components/ai-cards-dialog";
import { DeckReviewLinks } from "@/components/deck-review-links";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function DeckDetailPage({ params }: Props) {
  const { id } = await params;
  const deck = await getDeck(id);

  if (!deck) notFound();

  const now = new Date();
  const dueCount = deck.cards.filter((c) => new Date(c.nextReviewDate) <= now).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/decks">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold tracking-tight">{deck.name}</h1>
            {dueCount > 0 && <Badge variant="destructive">{dueCount} à revoir</Badge>}
            {(deck.subject || deck.level) && (
              <p className="mt-1 text-sm text-muted-foreground">
                {[deck.subject, deck.level, deck.chapter].filter(Boolean).join(" · ")}
              </p>
            )}
          </div>
          {deck.description && (
            <p className="text-muted-foreground mt-1">{deck.description}</p>
          )}
        </div>
        <div className="flex gap-2">
          {dueCount > 0 && (
            <Button asChild>
              <Link href={`/decks/${deck.id}/review`}>
                <BookOpen className="h-4 w-4 mr-1" />
                Review ({dueCount})
              </Link>
            </Button>
          )}
          <DeckActions
            deckId={deck.id}
            deckName={deck.name}
            deckDescription={deck.description || ""}
            redirectTo="/decks"
          />
        </div>
      </div>

      <DeckReviewLinks deckId={deck.id} dueCount={dueCount} totalCards={deck.cards.length} />
      <div className="flex flex-wrap gap-2">
        <Button asChild variant="outline" size="sm">
          <Link href={`/decks/${deck.id}/export?format=csv`}>Export CSV</Link>
        </Button>
        <Button asChild variant="outline" size="sm">
          <Link href={`/decks/${deck.id}/export?format=anki`}>Export Anki</Link>
        </Button>
      </div>
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <AiCardsDialog deckId={deck.id} deckName={deck.name} />
        </div>
        <AddCardForm deckId={deck.id} />
      </div>

      <div className="space-y-3">
        <h2 className="text-xl font-semibold">
          Cartes ({deck.cards.length}) — clique sur Modifier pour corriger l&apos;IA
        </h2>
        {deck.cards.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <p className="text-muted-foreground text-sm">
                No cards in this deck yet. Add one above!
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-3">
            {deck.cards.map((card) => (
              <CardItem key={card.id} card={card} deckId={deck.id} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
