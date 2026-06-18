import { notFound } from "next/navigation";
import Link from "next/link";
import { getDeck } from "@/lib/actions/deck-actions";
import { getCardsForReview, type ReviewFilter } from "@/lib/actions/card-actions";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { ReviewSession } from "@/components/review-session";
import { ExamSession } from "@/components/exam-session";
import { QuizSession } from "@/components/quiz-session";
import { MobileSwipeReview } from "@/components/mobile-swipe-review";

interface Props {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ mode?: string }>;
}

export default async function ReviewPage({ params, searchParams }: Props) {
  const { id } = await params;
  const { mode = "due" } = await searchParams;
  const deck = await getDeck(id);
  if (!deck) notFound();

  const filter = (["due", "difficult", "all"].includes(mode) ? mode : "due") as ReviewFilter;
  const cards =
    mode === "exam" || mode === "quiz"
      ? deck.cards
      : await getCardsForReview(id, filter);

  const mapped = cards.map((c) => ({
    id: c.id,
    front: c.front,
    back: c.back,
    hint: c.hint,
    interval: c.interval,
    repetition: c.repetition,
    easeFactor: c.easeFactor,
    nextReviewDate: c.nextReviewDate.toISOString(),
  }));

  if (mapped.length === 0 && mode !== "exam" && mode !== "quiz") {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-4">
        <div className="text-6xl">🎉</div>
        <h1 className="text-2xl font-bold">Rien à réviser</h1>
        <p className="text-muted-foreground">Aucune carte pour le mode « {mode} ».</p>
        <Button asChild>
          <Link href={`/decks/${id}`}>
            <ArrowLeft className="h-4 w-4 mr-1" />
            Retour au deck
          </Link>
        </Button>
      </div>
    );
  }

  const title =
    mode === "exam"
      ? "Mode examen"
      : mode === "quiz"
        ? "QCM"
        : mode === "typed"
          ? "Réponse tapée"
          : `Révision (${mode})`;

  const isSwipeMode = mode !== "exam" && mode !== "quiz";

  return (
    <>
      {/* Mobile swipe review */}
      {isSwipeMode && (
        <div className="lg:hidden">
          <MobileSwipeReview cards={mapped} deckId={id} deckName={deck.name} />
        </div>
      )}

      {/* Desktop / exam / quiz */}
      <div className={isSwipeMode ? "hidden lg:block" : ""}>
        <div className="max-w-2xl mx-auto space-y-6 px-4 py-8">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" asChild>
              <Link href={`/decks/${id}`}>
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </Button>
            <h1 className="text-xl font-bold">
              {title} : {deck.name}
            </h1>
          </div>

          {mode === "exam" ? (
            <ExamSession cards={mapped} deckId={id} />
          ) : mode === "quiz" ? (
            <QuizSession cards={mapped} deckId={id} />
          ) : (
            <ReviewSession cards={mapped} deckId={id} mode={mode === "typed" ? "typed" : "srs"} />
          )}
        </div>
      </div>
    </>
  );
}
