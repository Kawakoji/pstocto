const fs = require("fs");
const path = "c:/Users/adamh/Desktop/pst/src/app/decks/page.tsx";
const content = `import Link from "next/link";
import { Layers } from "lucide-react";
import { getDecks } from "@/lib/actions/deck-actions";
import { AiDeckDialog } from "@/components/ai-deck-dialog";
import { CreateDeckDialog } from "@/components/create-deck-dialog";
import { DeckActions } from "@/components/deck-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { DEMO_EMAIL, DEMO_PASSWORD } from "@/lib/demo-data";

export default async function DecksPage({
  searchParams,
}: {
  searchParams: Promise<{ demo?: string }>;
}) {
  const { demo } = await searchParams;
  const decks = await getDecks();

  return (
    <main className="min-h-screen bg-background px-6 py-8 text-foreground">
      <div className="mx-auto max-w-6xl space-y-8">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <motionResult score={0} correct={0} total={0} deckId="" />
        </header>
      </div>
    </main>
  );
}
`;
// This script is broken - write full content manually below
const full = `import Link from "next/link";
import { Layers } from "lucide-react";
import { getDecks } from "@/lib/actions/deck-actions";
import { AiDeckDialog } from "@/components/ai-deck-dialog";
import { CreateDeckDialog } from "@/components/create-deck-dialog";
import { DeckActions } from "@/components/deck-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { DEMO_EMAIL, DEMO_PASSWORD } from "@/lib/demo-data";

export default async function DecksPage({
  searchParams,
}: {
  searchParams: Promise<{ demo?: string }>;
}) {
  const { demo } = await searchParams;
  const decks = await getDecks();

  return (
    <main className="min-h-screen bg-background px-6 py-8 text-foreground">
      <div className="mx-auto max-w-6xl space-y-8">
        {demo === "1" && (
          <Card className="border-primary/30 bg-primary/5">
            <CardContent className="p-4 text-sm">
              Compte démo : <strong>{DEMO_EMAIL}</strong> / <strong>{DEMO_PASSWORD}</strong>
            </CardContent>
          </Card>
        )}
        <header className="flex flex-wrap items-center justify-between gap-4">
          <motionResult score={0} correct={0} total={0} deckId="" />
        </header>
      </div>
    </main>
  );
}
`;
fs.writeFileSync(path, full.replace(
  '<motionResult score={0} correct={0} total={0} deckId="" />',
  `<div>
            <Link href="/" className="text-sm text-muted-foreground hover:text-foreground">Accueil</Link>
            <h1 className="mt-3 text-4xl font-semibold">Mes decks</h1>
            <p className="mt-2 text-muted-foreground">Crée, modifie et révise tes OCTO Cards.</p>
          </div>
          <motionResult score={0} correct={0} total={0} deckId="" />`
).replace(
  '<motionResult score={0} correct={0} total={0} deckId="" />',
  `<div className="flex flex-wrap gap-2"><AiDeckDialog /><CreateDeckDialog /></motionResult>`
));
