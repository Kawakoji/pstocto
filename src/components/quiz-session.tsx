"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { DEMO_QCM } from "@/lib/demo-data";
import { cn } from "@/lib/utils";

type QuizCard = { id: string; front: string; back: string };

function buildQuestions(cards: QuizCard[]) {
  return cards.slice(0, 8).map((card, index) => {
    const template = DEMO_QCM[index % DEMO_QCM.length];
    const wrong = cards
      .filter((c) => c.id !== card.id)
      .map((c) => c.back)
      .slice(0, 3);
    const options = [card.back, ...wrong].slice(0, 4);
    while (options.length < 4) options.push(`Option ${options.length + 1}`);
    const shuffled = [...options].sort(() => Math.random() - 0.5);
    return {
      id: card.id,
      question: card.front,
      options: shuffled,
      correctIndex: shuffled.indexOf(card.back),
    };
  });
}

export function QuizSession({ cards, deckId }: { cards: QuizCard[]; deckId: string }) {
  const questions = useMemo(() => buildQuestions(cards), [cards]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);

  const total = questions.length;
  const current = questions[index];

  if (total === 0) {
    return <p className="text-muted-foreground">Pas assez de cartes pour un QCM.</p>;
  }

  if (finished) {
    const score = Math.round((correctCount / total) * 100);
    return (
      <div className="flex flex-col items-center space-y-6 py-16 text-center">
        <div className="text-7xl">{score >= 80 ? "🎯" : "📝"}</div>
        <h2 className="text-2xl font-bold">QCM terminé</h2>
        <p className="text-muted-foreground">
          {correctCount}/{total} bonnes réponses ({score}%)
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

  const submit = () => {
    if (selected === null || !current) return;
    if (selected === current.correctIndex) setCorrectCount((c) => c + 1);
    if (index + 1 >= total) setFinished(true);
    else {
      setIndex((i) => i + 1);
      setSelected(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between text-sm text-muted-foreground">
        <span>QCM — question {index + 1}/{total}</span>
        <span>{correctCount} correctes</span>
      </div>
      <Progress value={((index + (selected !== null ? 1 : 0)) / total) * 100} />
      <Card>
        <CardContent className="space-y-4 p-6">
          <p className="text-lg font-medium">{current.question}</p>
          <div className="grid gap-2">
            {current.options.map((option, optionIndex) => (
              <button
                key={optionIndex}
                type="button"
                className={cn(
                  "rounded-xl border border-foreground/10 px-4 py-3 text-left text-sm transition hover:border-primary/50",
                  selected === optionIndex && "border-primary bg-primary/10"
                )}
                onClick={() => setSelected(optionIndex)}
              >
                {option}
              </button>
            ))}
          </div>
          <Button className="w-full" disabled={selected === null} onClick={submit}>
            Valider
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
