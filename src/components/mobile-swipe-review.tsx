"use client";

import { useState, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { reviewCard } from "@/lib/actions/card-actions";
import { type Rating } from "@/lib/srs";
import { StudyMarkdown } from "@/components/study-markdown";
import { ArrowLeft, RotateCcw, Lightbulb } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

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
  deckName: string;
}

const SWIPE_THRESHOLD = 80;

export function MobileSwipeReview({ cards, deckId, deckName }: Props) {
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [done, setDone] = useState(false);
  const [reviewed, setReviewed] = useState(0);

  // Drag state
  const [dragX, setDragX] = useState(0);
  const startXRef = useRef(0);
  const isDraggingRef = useRef(false);
  const [isAnimatingOut, setIsAnimatingOut] = useState<"left" | "right" | null>(null);

  const card = cards[index];
  const progress = Math.round((index / cards.length) * 100);

  const handleRate = useCallback(async (rating: Rating, direction: "left" | "right") => {
    if (!card) return;
    setIsAnimatingOut(direction);
    setTimeout(async () => {
      await reviewCard(card.id, rating);
      setReviewed((r) => r + 1);
      if (index + 1 >= cards.length) {
        setDone(true);
      } else {
        setIndex((i) => i + 1);
        setFlipped(false);
        setShowHint(false);
        setDragX(0);
        setIsAnimatingOut(null);
      }
    }, 280);
  }, [card, index, cards.length]);

  // Touch / pointer handlers
  const onPointerDown = (e: React.PointerEvent) => {
    if (!flipped) return;
    isDraggingRef.current = true;
    startXRef.current = e.clientX;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - startXRef.current;
    setDragX(dx);
  };

  const onPointerUp = () => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    if (dragX > SWIPE_THRESHOLD) {
      void handleRate("good", "right");
    } else if (dragX < -SWIPE_THRESHOLD) {
      void handleRate("again", "left");
    } else {
      setDragX(0);
    }
  };

  if (done) {
    return (
      <div className="flex min-h-[calc(100dvh-4rem)] flex-col items-center justify-center bg-black px-6 text-white">
        <div className="mb-6 text-7xl">🎉</div>
        <h2 className="text-3xl font-bold">Terminé !</h2>
        <p className="mt-2 text-white/60">{reviewed} carte{reviewed > 1 ? "s" : ""} révisée{reviewed > 1 ? "s" : ""}</p>
        <div className="mt-10 flex flex-col gap-3 w-full max-w-xs">
          <button
            onClick={() => { setIndex(0); setFlipped(false); setDone(false); setReviewed(0); }}
            className="flex items-center justify-center gap-2 rounded-2xl bg-primary py-4 font-semibold text-primary-foreground"
          >
            <RotateCcw className="h-4 w-4" />
            Recommencer
          </button>
          <Link
            href={`/decks/${deckId}`}
            className="flex items-center justify-center rounded-2xl bg-white/10 py-4 font-semibold"
          >
            Retour au deck
          </Link>
        </div>
      </div>
    );
  }

  if (!card) return null;

  const swipeOpacity = Math.min(Math.abs(dragX) / SWIPE_THRESHOLD, 1);
  const rotation = isAnimatingOut
    ? (isAnimatingOut === "right" ? 20 : -20)
    : dragX * 0.04;
  const translateX = isAnimatingOut
    ? (isAnimatingOut === "right" ? "120vw" : "-120vw")
    : `${dragX}px`;

  return (
    <div className="flex min-h-[calc(100dvh-4rem)] flex-col bg-black text-white">
      {/* Top bar */}
      <div className="flex items-center gap-3 px-5 pt-5 pb-3">
        <Link href={`/decks/${deckId}`} className="text-white/60">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div className="flex-1">
          <p className="text-xs text-white/40 truncate">{deckName}</p>
          <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-primary transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
        <span className="text-xs tabular-nums text-white/40">{index + 1}/{cards.length}</span>
      </div>

      {/* Swipe indicators */}
      <div className="relative flex flex-1 flex-col items-center justify-center px-5 pb-4">
        {/* LEFT indicator */}
        <div
          className="pointer-events-none absolute left-6 top-1/2 -translate-y-1/2 z-10 rounded-xl border-2 border-red-400 px-3 py-1 text-sm font-bold text-red-400 transition-opacity"
          style={{ opacity: dragX < 0 ? swipeOpacity : 0 }}
        >
          ENCORE
        </div>
        {/* RIGHT indicator */}
        <div
          className="pointer-events-none absolute right-6 top-1/2 -translate-y-1/2 z-10 rounded-xl border-2 border-emerald-400 px-3 py-1 text-sm font-bold text-emerald-400 transition-opacity"
          style={{ opacity: dragX > 0 ? swipeOpacity : 0 }}
        >
          BIEN
        </div>

        {/* Card */}
        <div
          className={cn(
            "relative w-full max-w-sm cursor-grab select-none active:cursor-grabbing",
            isAnimatingOut && "pointer-events-none"
          )}
          style={{
            transform: `translateX(${translateX}) rotate(${rotation}deg)`,
            transition: isAnimatingOut ? "transform 0.28s ease-in" : dragX === 0 && !isDraggingRef.current ? "transform 0.2s ease-out" : "none",
          }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          {/* Color overlays */}
          {dragX > 0 && (
            <div
              className="pointer-events-none absolute inset-0 z-10 rounded-3xl bg-emerald-500"
              style={{ opacity: swipeOpacity * 0.15 }}
            />
          )}
          {dragX < 0 && (
            <div
              className="pointer-events-none absolute inset-0 z-10 rounded-3xl bg-red-500"
              style={{ opacity: swipeOpacity * 0.15 }}
            />
          )}

          <div
            className="min-h-[55vh] rounded-3xl bg-white/[0.07] p-6 ring-1 ring-white/10"
            onClick={() => { if (!isDraggingRef.current && Math.abs(dragX) < 5) { setFlipped((f) => !f); setShowHint(false); } }}
          >
            {!flipped ? (
              <div className="flex min-h-[45vh] flex-col">
                <span className="mb-3 text-xs font-semibold uppercase tracking-wider text-white/30">Question</span>
                <div className="flex flex-1 items-center justify-center text-center text-xl font-semibold leading-snug">
                  <StudyMarkdown content={card.front} />
                </div>
                {card.hint && !showHint && (
                  <button
                    onClick={(e) => { e.stopPropagation(); setShowHint(true); }}
                    className="mt-4 flex items-center justify-center gap-1.5 text-xs text-white/40 active:text-white/70"
                  >
                    <Lightbulb className="h-3.5 w-3.5" />
                    Voir l&apos;indice
                  </button>
                )}
                {showHint && card.hint && (
                  <p className="mt-4 rounded-xl bg-white/5 px-4 py-3 text-center text-sm text-white/60 italic">
                    {card.hint}
                  </p>
                )}
                <p className="mt-5 text-center text-xs text-white/25">Appuie pour révéler la réponse</p>
              </div>
            ) : (
              <div className="flex min-h-[45vh] flex-col">
                <span className="mb-3 text-xs font-semibold uppercase tracking-wider text-emerald-400/60">Réponse</span>
                <div className="flex flex-1 items-start text-base leading-relaxed">
                  <StudyMarkdown content={card.back} />
                </div>
                <p className="mt-5 text-center text-xs text-white/25">Glisse à droite si tu savais → sinon à gauche</p>
              </div>
            )}
          </div>
        </div>

        {/* Buttons (fallback si pas de swipe) */}
        {flipped && !isAnimatingOut && (
          <div className="mt-5 grid w-full max-w-sm grid-cols-4 gap-2">
            {(
              [
                { rating: "again" as Rating, label: "Oublié", color: "bg-red-500/20 text-red-400 ring-red-500/30" },
                { rating: "hard" as Rating, label: "Dur", color: "bg-orange-500/20 text-orange-400 ring-orange-500/30" },
                { rating: "good" as Rating, label: "Bien", color: "bg-emerald-500/20 text-emerald-400 ring-emerald-500/30" },
                { rating: "easy" as Rating, label: "Facile", color: "bg-primary/20 text-primary ring-primary/30" },
              ] as const
            ).map(({ rating, label, color }) => (
              <button
                key={rating}
                onClick={() => void handleRate(rating, rating === "again" || rating === "hard" ? "left" : "right")}
                className={cn("rounded-xl py-3 text-xs font-semibold ring-1 transition-opacity active:opacity-70", color)}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
