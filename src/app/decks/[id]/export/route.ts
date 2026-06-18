import { NextResponse } from "next/server";
import { getDeck } from "@/lib/actions/deck-actions";

function escapeCsv(value: string) {
  return `"${value.replace(/"/g, '""')}"`;
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { searchParams } = new URL(request.url);
  const format = searchParams.get("format") || "csv";
  const deck = await getDeck(id);

  if (!deck) {
    return NextResponse.json({ error: "Deck introuvable" }, { status: 404 });
  }

  if (format === "anki") {
    const tsv = deck.cards.map((c) => `${c.front}\t${c.back}`).join("\n");
    return new NextResponse(tsv, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Content-Disposition": `attachment; filename="${deck.name.replace(/[^a-z0-9-_]+/gi, "_")}.txt"`,
      },
    });
  }

  const header = "front,back,hint\n";
  const rows = deck.cards
    .map((c) => [escapeCsv(c.front), escapeCsv(c.back), escapeCsv(c.hint || "")].join(","))
    .join("\n");

  return new NextResponse(header + rows, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${deck.name.replace(/[^a-z0-9-_]+/gi, "_")}.csv"`,
    },
  });
}
