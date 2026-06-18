"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { reviewCard } from "@/lib/actions/card-actions";
import { calculateSRS, type Rating } from "@/lib/srs";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { StudyMarkdown } from "@/components/study-markdown";
import Link from "next/link";
import { RotateCcw, ArrowLeft, Lightbulb } from "lucide-react";
import { Input } from "@/components/ui/input";

interface ReviewCard {
  id: string;
  front: string;
  back: string;
  hint?: string | null;
  interval: number;
  repetition: number;
  easeFactor: number;
  nextReviewDate: string;
}

interface Props {
  cards: ReviewCard[];
  deckId: string;
  mode?: "srs" | "typed";
}

const RATINGS: { rating: Rating; label: string; className: string }[] = [
  {
    rating: "again",
    label: "Oublié",
    className: "border-destructive/40 text-destructive hover:bg-destructive/10",
  },
  {
    rating: "hard",
    label: "Difficile",
    className: "border-orange-500/40 text-orange-600 hover:bg-orange-500/10 dark:text-orange-400",
  },
  {
    rating: "good",
    label: "Bien",
    className: "border-emerald-500/40 text-emerald-600 hover:bg-emerald-500/10 dark:text-emerald-400",
  },
  {
    rating: "easy",
    label: "Facile",
    className: "border-primary/40 text-primary hover:bg-primary/10",
  },
];

function getIntervalPreview(card: ReviewCard, rating: Rating): string {
  const result = calculateSRS(
    {
      interval: card.interval,
      repetition: card.repetition,
      easeFactor: card.easeFactor,
      nextReviewDate: new Date(card.nextReviewDate),
    },
    rating
  );
  if (result.interval === 0) return "< 1 min";
  if (result.interval === 1) return "1 jour";
  return `${result.interval} jours`;
}

export function ReviewSession({ cards: initialCards, deckId, mode = "srs" }: Props) {
  const router = useRouter();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [typedAnswer, setTypedAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [completed, setCompleted] = useState(0);
  const [finished, setFinished] = useState(false);

  const total = initialCards.length;
  const currentCard = initialCards[currentIndex];

  // Defensive: if for any reason the prop changes and `currentIndex` becomes out of bounds,
  // avoid rendering `currentCard.front/back` when `currentCard` is undefined.
  useEffect(() => {
    if (total === 0) return;
    if (currentIndex >= total) {
      setCurrentIndex(0);
      setRevealed(false);
    }
  }, [currentIndex, total]);

  const handleRating = useCallback(
    async (rating: Rating) => {
      if (!currentCard || loading) return;
      setLoading(true);

      try {
        await reviewCard(currentCard.id, rating);
        const nextCompleted = completed + 1;
        setCompleted(nextCompleted);

        if (currentIndex + 1 >= total) {
          setFinished(true);
        } else {
          setCurrentIndex((prev) => prev + 1);
          setRevealed(false);
          setShowHint(false);
          setTypedAnswer("");
        }
      } catch {
        alert("Erreur lors de l'enregistrement");
      } finally {
        setLoading(false);
      }
    },
    [currentCard, currentIndex, total, completed, loading]
  );

  if (total === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 space-y-3">
        <div className="text-6xl">🫥</div>
        <h2 className="text-xl font-bold">Aucune carte</h2>
        <p className="text-sm text-muted-foreground">Recharge la page de révision.</p>
        <Button onClick={() => router.refresh()}>Refresh</Button>
      </div>
    );
  }

  if (!currentCard) {
    // Rare, but keeps runtime safe.
    return (
      <div className="flex flex-col items-center justify-center py-16 space-y-3">
        <div className="text-6xl">…</div>
        <h2 className="text-xl font-bold">Loading</h2>
        <p className="text-sm text-muted-foreground">Preparing the card...</p>
      </div>
    );
  }

  if (finished) {
    return (
      <div className="flex flex-col items-center justify-center py-16 space-y-6">
        <div className="text-7xl">🏆</div>
        <h2 className="text-2xl font-bold">Session terminée !</h2>
        <p className="text-muted-foreground text-center">
          Tu as révisé <strong>{total}</strong> carte{total > 1 ? "s" : ""}.
        </p>
        <div className="flex gap-3">
          <Button variant="outline" asChild>
            <Link href={`/decks/${deckId}`}>
              <ArrowLeft className="h-4 w-4 mr-1" />
              Retour au deck
            </Link>
          </Button>
          <Button onClick={() => router.refresh()}>
            <RotateCcw className="h-4 w-4 mr-1" />
            Nouvelle session
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="flex justify-between text-sm text-muted-foreground">
          <span>Carte {currentIndex + 1} / {total}</span>
          <span>{completed} révisée{completed > 1 ? "s" : ""}</span>
        </div>
        <Progress value={(completed / total) * 100} />
      </div>

      <div className="perspective-1000">
        <Card
          className="min-h-[300px] flex cursor-pointer items-center justify-center transition-shadow hover:shadow-md"
          onClick={() => !revealed && setRevealed(true)}
        >
          <CardContent className="w-full p-8 text-center">
            {!revealed ? (
              <div className="space-y-4">
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Question
                </p>
                <div className="prose prose-lg max-w-none text-xl dark:prose-invert">
                  <StudyMarkdown content={currentCard.front} />
                </div>
                {currentCard.hint && !showHint && (
                  <Button type="button" variant="outline" size="sm" className="mt-4" onClick={(e) => { e.stopPropagation(); setShowHint(true); }}>
                    <Lightbulb className="mr-1 h-4 w-4" /> Indice
                  </Button>
                )}
                {showHint && currentCard.hint && (
                  <p className="mt-4 text-sm text-muted-foreground">{currentCard.hint}</p>
                )}
                {mode === "typed" && (
                  <Input
                    className="mt-4 max-w-md mx-auto"
                    placeholder="Tape ta réponse..."
                    value={typedAnswer}
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) => setTypedAnswer(e.target.value)}
                  />
                )}
                <p className="text-sm text-muted-foreground mt-8">
                  Clique pour révéler
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="space-y-2 border-b border-border pb-4">
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Question
                  </p>
                  <div className="prose max-w-none text-base text-muted-foreground dark:prose-invert">
                    <StudyMarkdown content={currentCard.front} />
                  </div>
                </div>
                <div className="space-y-2">
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Réponse
                  </p>
                  <div className="prose prose-lg max-w-none text-xl dark:prose-invert">
                    <StudyMarkdown content={currentCard.back} />
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {revealed && (
        <div className="space-y-3">
          <p className="text-center text-sm text-muted-foreground">
            {mode === "typed" && typedAnswer.trim() ? (typedAnswer.toLowerCase().includes(currentCard.back.toLowerCase().slice(0, 8)) ? "Bonne réponse probable — note ta confiance :" : "Compare avec la réponse — note ta confiance :") : "Comment as-tu trouvé cette carte ?"}
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {RATINGS.map(({ rating, label, className }) => (
              <Button
                key={rating}
                variant="outline"
                className={cn("h-auto flex-col gap-1 py-3", className)}
                onClick={() => handleRating(rating)}
                disabled={loading}
              >
                <span>{label}</span>
                <span className="text-xs opacity-80">{getIntervalPreview(currentCard, rating)}</span>
              </Button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
