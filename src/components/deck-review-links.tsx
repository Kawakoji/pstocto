import Link from "next/link";
import { BookOpen, Brain, ClipboardList, GraduationCap, Target } from "lucide-react";
import { Button } from "@/components/ui/button";

export function DeckReviewLinks({
  deckId,
  dueCount,
  totalCards,
}: {
  deckId: string;
  dueCount: number;
  totalCards: number;
}) {
  if (totalCards === 0) return null;

  return (
    <div className="flex flex-wrap gap-2">
      {dueCount > 0 && (
        <Button asChild size="sm">
          <Link href={`/decks/${deckId}/review?mode=due`}>
            <BookOpen className="mr-1 h-4 w-4" />
            À revoir ({dueCount})
          </Link>
        </Button>
      )}
      <Button asChild size="sm" variant="outline">
        <Link href={`/decks/${deckId}/review?mode=all`}>
          <Brain className="mr-1 h-4 w-4" />
          Toutes les cartes
        </Link>
      </Button>
    </div>
  );
}
