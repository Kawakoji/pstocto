import {
  DEMO_CARDS,
  DEMO_DECK,
  DEMO_REVISION_SHEET,
  isDemoMode,
} from "@/lib/demo-data";
import type { GeneratedCard } from "@/lib/ai-flashcards";
import {
  generateCardsOnlyFromAI as ollamaCards,
  generateDeckWithCardsFromAI as ollamaDeck,
  generateRevisionSheetFromAI as ollamaSheet,
} from "@/lib/ai-flashcards";

export async function generateDeckWithCardsFromAI(params: {
  topic: string;
  sourceText?: string;
  maxCards: number;
}) {
  if (isDemoMode()) {
    try {
      return await ollamaDeck(params);
    } catch {
      return {
        deckName: params.topic.slice(0, 80) || DEMO_DECK.name,
        description: DEMO_DECK.description,
        cards: DEMO_CARDS.slice(0, params.maxCards),
      };
    }
  }
  return ollamaDeck(params);
}

export async function generateCardsOnlyFromAI(params: {
  topic: string;
  sourceText?: string;
  maxCards: number;
  deckNameHint?: string;
}): Promise<GeneratedCard[]> {
  if (isDemoMode()) {
    try {
      return await ollamaCards(params);
    } catch {
      return DEMO_CARDS.slice(0, params.maxCards);
    }
  }
  return ollamaCards(params);
}

export async function generateRevisionSheetFromAI(params: {
  topic: string;
  sourceText?: string;
}) {
  if (isDemoMode()) {
    try {
      return await ollamaSheet(params);
    } catch {
      return {
        title: params.topic || DEMO_REVISION_SHEET.title,
        content: DEMO_REVISION_SHEET.content,
      };
    }
  }
  return ollamaSheet(params);
}
