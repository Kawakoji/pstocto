"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { StudyMarkdown } from "@/components/study-markdown";
import { ArrowLeft, Timer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

type ExamCard = { id: string; front: string; back: string };

export function ExamSession({ cards, deckId }: { cards: ExamCard[]; deckId: string }) {
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [correct, setCorrect] = useState(0);
  const [finished, setFinished] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(90);

  const total = cards.length;
  const current = cards[index];

  useEffect(() => {
    if (finished) return;
    const timer = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          setFinished(true);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [finished]);

  if (total === 0) {
    return <p className="text-muted-foreground">Aucune carte pour le mode examen.</p>;
  }

  if (finished || !current) {
    const score = total > 0 ? Math.round((correct / total) * 100) : 0;
    return <ExamResult score={score} correct={correct} total={total} deckId={deckId} />;
  }

  const advance = (wasCorrect: boolean) => {
    if (wasCorrect) setCorrect((c) => c + 1);
    if (index + 1 >= total) setFinished(true);
    else {
      setIndex((i) => i + 1);
      setRevealed(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span className="flex items-center gap-2">
          <Timer className="h-4 w-4" />
          {secondsLeft}s restantes
        </span>
        <span>Question {index + 1} / {total}</span>
      </div>
      <Progress value={((index + (revealed ? 1 : 0)) / total) * 100} />
      <Card className="min-h-[280px] cursor-pointer" onClick={() => !revealed && setRevealed(true)}>
        <CardContent className="flex min-h-[280px] flex-col items-center justify-center p-8 text-center">
          {!revealed ? (
            <>
              <p className="mb-2 text-xs uppercase tracking-wide text-muted-foreground">Question</p>
              <div className="prose max-w-none text-xl dark:prose-invert">
                <StudyMarkdown content={current.front} />
              </div>
            </>
          ) : (
            <>
              <p className="mb-2 text-xs uppercase tracking-wide text-muted-foreground">Réponse</p>
              <div className="prose max-w-none text-xl dark:prose-invert">
                <StudyMarkdown content={current.back} />
              </div>
            </>
          )}
        </CardContent>
      </Card>
      {revealed && (
        <div className="grid grid-cols-2 gap-3">
          <Button variant="outline" onClick={() => advance(false)}>Incorrect</Button>
          <Button onClick={() => advance(true)}>Correct</Button>
        </div>
      )}
      <p className="text-center text-xs text-muted-foreground">Mode examen : pas de retour arrière, chrono 90 s.</p>
    </div>
  );
}


function ExamResult({
  score,
  correct,
  total,
  deckId,
}: {
  score: number;
  correct: number;
  total: number;
  deckId: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center space-y-6 py-16 text-center">
      <div className="text-7xl">{score >= 80 ? "🏆" : score >= 50 ? "📚" : "💪"}</div>
      <h2 className="text-2xl font-bold">Mode examen terminé</h2>
      <p className="text-muted-foreground">
        Score : <strong>{score}%</strong> ({correct}/{total} bonnes réponses)
      </p>
      <Button variant="outline" asChild>
        <Link href={`/decks/${deckId}`}>
          <ArrowLeft className="mr-1 h-4 w-4" />
          Retour au deck
        </Link>
      </Button>
    </div>
  );
}
