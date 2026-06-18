import { ollamaChat } from "@/lib/ollama-client";
import { sanitizeStudyText } from "@/lib/sanitize-study-text";

export type GeneratedCard = { front: string; back: string };

const NO_LATEX_RULES = [
  "N'utilise JAMAIS de LaTeX : pas de $...$, \\(...\\), \\[...\\], \\frac, \\text, etc.",
  "Pour les maths et formules : Unicode (aₙ, x², π, →, ≤, ½) ou mots simples (a indice n, terme n-ième, suite arithmétique de raison d).",
  "Le contenu doit être immédiatement lisible par un lycéen sans interpréter du code mathématique.",
].join(" ");

const DECK_JSON_SCHEMA = {
  type: "object",
  properties: {
    deckName: { type: "string" },
    description: { type: "string" },
    cards: {
      type: "array",
      items: {
        type: "object",
        properties: {
          front: { type: "string" },
          back: { type: "string" },
        },
        required: ["front", "back"],
      },
    },
  },
  required: ["deckName", "cards"],
} as const;

const CARDS_ONLY_JSON_SCHEMA = {
  type: "object",
  properties: {
    cards: {
      type: "array",
      items: {
        type: "object",
        properties: {
          front: { type: "string" },
          back: { type: "string" },
        },
        required: ["front", "back"],
      },
    },
  },
  required: ["cards"],
} as const;

function parseJsonFromModel(content: string): unknown {
  const trimmed = content.trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    /* continue */
  }
  const fence = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fence) {
    try {
      return JSON.parse(fence[1].trim());
    } catch {
      /* continue */
    }
  }
  throw new Error("Unable to parse the model JSON response");
}

function normalizeCardsFixed(raw: unknown, max: number): GeneratedCard[] {
  if (!raw || typeof raw !== "object" || !("cards" in raw)) {
    throw new Error('Invalid format: expected a "cards" property');
  }
  const cards = (raw as { cards: unknown }).cards;
  if (!Array.isArray(cards) || cards.length === 0) {
    throw new Error("No cards were generated");
  }
  const out: GeneratedCard[] = [];
  for (const item of cards.slice(0, max)) {
    if (!item || typeof item !== "object") continue;
    const f = (item as { front?: unknown }).front;
    const b = (item as { back?: unknown }).back;
    const front = typeof f === "string" ? sanitizeStudyText(f.trim()) : "";
    const back = typeof b === "string" ? sanitizeStudyText(b.trim()) : "";
    if (!front || !back) continue;
    out.push({ front, back });
  }
  if (out.length === 0) throw new Error("No valid cards after filtering");
  return out;
}

async function chatWithOptionalSchema(
  messages: Parameters<typeof ollamaChat>[0],
  format: object
): Promise<string> {
  try {
    return await ollamaChat(messages, { format });
  } catch {
    return await ollamaChat(messages);
  }
}

export async function generateDeckWithCardsFromAI(params: {
  topic: string;
  sourceText?: string;
  maxCards: number;
}): Promise<{ deckName: string; description: string | null; cards: GeneratedCard[] }> {
  const max = Math.min(40, Math.max(3, params.maxCards));
  const source = params.sourceText?.trim();

  const user = [
    `Topic / prompt: ${params.topic.trim()}`,
    source ? `\nSource text or lesson to transform into cards (extract the key ideas):\n${source}` : "",
    `\nGenerate exactly between 3 and ${max} question/answer flashcard pairs.`,
    `Write in French unless the topic explicitly requires another language.`,
    NO_LATEX_RULES,
    `Respond ONLY with a valid JSON object following the requested schema, with no markdown.`,
  ].join("\n");

  const content = await chatWithOptionalSchema(
    [
      {
        role: "system",
        content:
          `You are an expert in pedagogy and flashcards. Respond only in structured JSON: deckName (string), description (short string or empty), cards (array of { front, back }). Use concise questions on the front and clear answers on the back. ${NO_LATEX_RULES}`,
      },
      { role: "user", content: user },
    ],
    DECK_JSON_SCHEMA as unknown as object
  );

  const parsed = parseJsonFromModel(content) as {
    deckName?: unknown;
    description?: unknown;
    cards?: unknown;
  };

  const deckName =
    typeof parsed.deckName === "string" && parsed.deckName.trim().length > 0
      ? parsed.deckName.trim()
      : params.topic.trim().slice(0, 80);

  const description =
    typeof parsed.description === "string" && parsed.description.trim().length > 0
      ? parsed.description.trim().slice(0, 500)
      : null;

  const cards = normalizeCardsFixed({ cards: parsed.cards }, max);

  return { deckName, description, cards };
}

export async function generateCardsOnlyFromAI(params: {
  topic: string;
  sourceText?: string;
  maxCards: number;
  deckNameHint?: string;
}): Promise<GeneratedCard[]> {
  const max = Math.min(40, Math.max(3, params.maxCards));
  const source = params.sourceText?.trim();
  const hint = params.deckNameHint ? `Deck context: ${params.deckNameHint}\n` : "";

  const user = [
    hint,
    `Prompt: ${params.topic.trim()}`,
    source ? `\nSource text:\n${source}` : "",
    `\nGenerate between 3 and ${max} flashcards (front / back). JSON only with a "cards" key.`,
    NO_LATEX_RULES,
  ].join("\n");

  const content = await chatWithOptionalSchema(
    [
      {
        role: "system",
        content: `You generate flashcards in French. Respond only with: {"cards":[{"front":"...","back":"..."},...]}. ${NO_LATEX_RULES}`,
      },
      { role: "user", content: user },
    ],
    CARDS_ONLY_JSON_SCHEMA as unknown as object
  );

  const parsed = parseJsonFromModel(content);
  return normalizeCardsFixed(parsed, max);
}

export async function generateRevisionSheetFromAI(params: {
  topic: string;
  sourceText?: string;
}): Promise<{ title: string; content: string }> {
  const source = params.sourceText?.trim();
  const prompt = [
    `Topic: ${params.topic.trim()}`,
    source ? `\nSource material:\n${source}` : "",
    "\nCreate a clear revision sheet in French.",
    "Use Markdown with: title, key concepts, definitions, formulas or methods if relevant, examples, common mistakes, and a short summary.",
    NO_LATEX_RULES,
    "Keep it structured and useful for studying.",
  ].join("\n");

  const content = await ollamaChat([
    {
      role: "system",
      content:
        `You create high-quality student revision sheets in French. Respond in Markdown only, without JSON and without code fences. ${NO_LATEX_RULES}`,
    },
    { role: "user", content: prompt },
  ]);

  const title = params.topic.trim().slice(0, 120);
  return { title, content: sanitizeStudyText(content.trim()) };
}
