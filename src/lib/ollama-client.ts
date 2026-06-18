const DEFAULT_BASE = "http://127.0.0.1:11434";
const DEFAULT_MODEL = "llama3.2";

export function getOllamaConfig() {
  const base = (process.env.OLLAMA_BASE_URL || DEFAULT_BASE).replace(/\/$/, "");
  const model = process.env.OLLAMA_MODEL || DEFAULT_MODEL;
  return { base, model };
}

export type ChatMessage = { role: "system" | "user" | "assistant"; content: string };

export async function ollamaChat(
  messages: ChatMessage[],
  options?: { format?: object }
): Promise<string> {
  const { base, model } = getOllamaConfig();
  const res = await fetch(`${base}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model,
      messages,
      stream: false,
      ...(options?.format ? { format: options.format } : {}),
    }),
    signal: AbortSignal.timeout(120_000),
  });

  if (!res.ok) {
    const text = await res.text();
    if (res.status === 404) {
      try {
        const j = JSON.parse(text) as { error?: string };
        if (/not found/i.test(j.error || "")) {
          throw new Error(
            [
              `Ollama: the model "${model}" is not installed on your machine.`,
              `Download it: ollama pull ${model}`,
              `Or check what is already available: ollama list`,
              `Then create or edit .env.local at the project root:`,
              `OLLAMA_MODEL=exact_model_name`,
            ].join("\n")
          );
        }
      } catch (e) {
        if (e instanceof Error && e.message.startsWith("Ollama: the model")) throw e;
      }
    }
    throw new Error(`Ollama (${res.status}) : ${text.slice(0, 500)}`);
  }

  const data = (await res.json()) as { message?: { content?: string } };
  const content = data.message?.content;
  if (!content || typeof content !== "string") {
    throw new Error("Empty or unexpected Ollama response");
  }
  return content;
}
