const fs = require("fs");
const path = "c:/Users/adamh/Desktop/pst/src/components/review-session.tsx";

const content = `"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { reviewCard } from "@/lib/actions/card-actions";
import { calculateSRS, type Rating } from "@/lib/srs";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import ReactMarkdown from "react-markdown";
import Link from "next/link";
import { RotateCcw, ArrowLeft, Lightbulb } from "lucide-react";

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

const RATINGS: { rating: Rating; label: string; className: string; emoji: string }[] = [
  { rating: "again", label: "Oublié", emoji: "🔴", className: "h-auto flex-col gap-1 border-2 border-[#ff2b6e] text-[#ff9ec8]" },
  { rating: "hard", label: "Difficile", emoji: "🟠", className: "h-auto flex-col gap-1 border-2 border-[#ff9f1a] text-[#ffd48a]" },
  { rating: "good", label: "Bien", emoji: "🟢", className: "h-auto flex-col gap-1 border-2 border-[#39ff14] text-[#baff9e]" },
  { rating: "easy", label: "Facile", emoji: "🔵", className: "h-auto flex-col gap-1 border-2 border-[#00b4ff] text-[#8ae0ff]" },
];

function getIntervalPreview(card: ReviewCard, rating: Rating): string {
  const result = calculateSRS(
    { interval: card.interval, repetition: card.repetition, easeFactor: card.easeFactor, nextReviewDate: new Date(card.nextReviewDate) },
    rating
  );
  if (result.interval === 0) return "< 1 min";
  if (result.interval === 1) return "1 jour";
  return \`\${result.interval} jours\`;
}

function normalize(s: string) {
  return s.trim().toLowerCase().replace(/\\s+/g, " ");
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
        if (currentIndex + 1 >= total) setFinished(true);
        else {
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
    return <p className="text-muted-foreground">Aucune carte à afficher.</p>;
  }

  if (!currentCard) {
    return <p className="text-muted-foreground">Chargement...</p>;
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
            <Link href={\`/decks/\${deckId}\`}><ArrowLeft className="h-4 w-4 mr-1" />Retour</Link>
          </Button>
          <Button onClick={() => router.refresh()}><RotateCcw className="h-4 w-4 mr-1" />Nouvelle session</Button>
        </div>
      </div>
    );
  }

  const typedOk =
    mode === "typed" &&
    revealed &&
    typedAnswer.trim().length > 0 &&
    normalize(typedAnswer).includes(normalize(currentCard.back).slice(0, Math.min(12, currentCard.back.length)));

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <motionResult score={0} correct={0} total={0} deckId={deckId} />
      </div>
    </div>
  );
}
`;

// fix the broken inner part
const fixed = content.replace(
  `        <motionResult score={0} correct={0} total={0} deckId={deckId} />`,
  `        <motionResult score={0} correct={0} total={0} deckId={deckId} />`
);

fs.writeFileSync(path, fixed);
