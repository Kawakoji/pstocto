"use client";

import { useState } from "react";
import { createDeckWithAI } from "@/lib/actions/ai-actions";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Sparkles } from "lucide-react";

const MAX_OPTIONS = [8, 12, 16, 20, 30];

export function AiDeckDialog() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [topic, setTopic] = useState("");
  const [sourceText, setSourceText] = useState("");
  const [maxCards, setMaxCards] = useState(12);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await createDeckWithAI({
        topic,
        sourceText: sourceText.trim() || undefined,
        maxCards,
      });
      setOpen(false);
      setTopic("");
      setSourceText("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error while generating");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button type="button" variant="secondary">
          <Sparkles className="h-4 w-4 shrink-0" />
          Create with AI
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>New AI deck</DialogTitle>
            <DialogDescription>
              Generate a flashcard deck from your topic and an optional source text.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            {error && (
              <p className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive whitespace-pre-wrap">
                {error}
              </p>
            )}
            <div className="grid gap-2">
              <Label htmlFor="ai-deck-topic">Topic or prompt *</Label>
              <Textarea
                id="ai-deck-topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="E.g. B1 English irregular verbs, European capitals, high-school physics formulas..."
                rows={3}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="ai-deck-source">Source text (optional)</Label>
              <Textarea
                id="ai-deck-source"
                value={sourceText}
                onChange={(e) => setSourceText(e.target.value)}
                placeholder="Paste a lesson, summary, or notes: AI will turn it into flashcards."
                rows={5}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="ai-deck-max">Target number of cards</Label>
              <select
                id="ai-deck-max"
                value={maxCards}
                onChange={(e) => setMaxCards(Number(e.target.value))}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                {MAX_OPTIONS.map((n) => (
                  <option key={n} value={n}>
                    {n} cards
                  </option>
                ))}
              </select>
            </div>
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading || !topic.trim()}>
              {loading ? "Generating..." : "Generate deck"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
