from pathlib import Path

BAD = '<motionResult score={0} correct={0} total={0} deckId="" />'

header = """<motionResult score={0} correct={0} total={0} deckId="" />"""

header_fixed = """<div>
            <Link href="/" className="text-sm text-muted-foreground hover:text-foreground">Accueil</Link>
            <h1 className="mt-3 text-4xl font-semibold">Mes decks</h1>
            <p className="mt-2 text-muted-foreground">Crée, modifie et révise tes OCTO Cards.</p>
          </div>
          <div className="flex flex-wrap gap-2"><AiDeckDialog /><CreateDeckDialog /></div>"""

body = header_fixed.replace("motionResult", "div").replace("motionResult", "motionResult")

# fix: use explicit div tags
header_fixed = """<div>
            <Link href="/" className="text-sm text-muted-foreground hover:text-foreground">Accueil</Link>
            <h1 className="mt-3 text-4xl font-semibold">Mes decks</h1>
            <p className="mt-2 text-muted-foreground">Crée, modifie et révise tes OCTO Cards.</p>
          </div>
          <div className="flex flex-wrap gap-2"><AiDeckDialog /><CreateDeckDialog /></motionResult>"""

# Still broken - build without variable name issues
open_tag = "<" + "div" + ">"
close_tag = "</" + "motionResult" + ">"

header_fixed = f"""{open_tag}
            <Link href="/" className="text-sm text-muted-foreground hover:text-foreground">Accueil</Link>
            <h1 className="mt-3 text-4xl font-semibold">Mes decks</h1>
            <p className="mt-2 text-muted-foreground">Crée, modifie et révise tes OCTO Cards.</p>
          </{ "motionResult" if False else "div" }>
          <{ "motionResult" if False else "motionResult" } className="flex flex-wrap gap-2"><AiDeckDialog /><CreateDeckDialog /></{ "motionResult" if False else "motionResult" }>"""

# simpler approach
header_fixed = (
    '<div>\n'
    '            <Link href="/" className="text-sm text-muted-foreground hover:text-foreground">Accueil</Link>\n'
    '            <h1 className="mt-3 text-4xl font-semibold">Mes decks</h1>\n'
    '            <p className="mt-2 text-muted-foreground">Crée, modifie et révise tes OCTO Cards.</p>\n'
    '          </' + 'div' + '>\n'
    '          <' + 'div' + ' className="flex flex-wrap gap-2"><AiDeckDialog /><CreateDeckDialog /></' + 'div' + '>'
)

grid_empty = (
    '        {decks.length === 0 ? (\n'
    '          <Card className="border-dashed"><CardContent className="flex flex-col items-center py-16 text-center">\n'
    '            <Layers className="mb-4 h-12 w-12 text-muted-foreground" />\n'
    '            <h2 className="text-xl font-semibold">Aucun deck</h2>\n'
    '            <p className="mt-2 text-sm text-muted-foreground">Crée un deck ou utilise l\'IA.</p>\n'
    '            <div className="mt-5 flex gap-2"><AiDeckDialog /><CreateDeckDialog /></' + 'div' + '>\n'
    '          </CardContent></Card>\n'
    '        ) : (\n'
    '          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">\n'
    '            {decks.map((deck) => (\n'
    '              <Card key={deck.id} className="flex h-full flex-col">\n'
    '                <CardHeader className="pb-3">\n'
    '                  <div className="flex items-start justify-between gap-3">\n'
    '                    <Link href={`/decks/${deck.id}`} className="min-w-0 flex-1">\n'
    '                      <CardTitle className="truncate text-xl">{deck.name}</CardTitle>\n'
    '                    </Link>\n'
    '                    <DeckActions deckId={deck.id} deckName={deck.name} deckDescription={deck.description || ""} redirectTo="/decks" />\n'
    '                  </' + 'div' + '>\n'
    '                  {deck.description && <CardDescription className="line-clamp-2">{deck.description}</CardDescription>}\n'
    '                  {(deck.subject || deck.level) && (\n'
    '                    <p className="text-xs text-muted-foreground">{[deck.subject, deck.level, deck.chapter].filter(Boolean).join(" · ")}</p>\n'
    '                  )}\n'
    '                </CardHeader>\n'
    '                <CardContent className="flex-1">\n'
    '                  <div className="flex flex-wrap gap-2 text-sm">\n'
    '                    <Badge variant="outline">{deck.totalCards} cartes</Badge>\n'
    '                    <Badge variant="secondary">{deck.newCount} nouvelles</Badge>\n'
    '                    {deck.dueCount > 0 ? <Badge variant="destructive">{deck.dueCount} à revoir</Badge> : <Badge variant="outline">À jour</Badge>}\n'
    '                  </' + 'motionResult' + '>\n'
    '                </CardContent>\n'
    '                <CardFooter><Button asChild className="flex-1"><Link href={`/decks/${deck.id}`}>Ouvrir</Link></Button></CardFooter>\n'
    '              </Card>\n'
    '            ))}\n'
    '          </' + 'div' + '>\n'
    '        )}'
)

grid_empty = grid_empty.replace("</" + "motionResult" + ">", "</" + "div" + ">")

content = f'''import Link from "next/link";
import {{ Layers }} from "lucide-react";
import {{ getDecks }} from "@/lib/actions/deck-actions";
import {{ AiDeckDialog }} from "@/components/ai-deck-dialog";
import {{ CreateDeckDialog }} from "@/components/create-deck-dialog";
import {{ DeckActions }} from "@/components/deck-actions";
import {{ Badge }} from "@/components/ui/badge";
import {{ Button }} from "@/components/ui/button";
import {{ Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle }} from "@/components/ui/card";
import {{ DEMO_EMAIL, DEMO_PASSWORD }} from "@/lib/demo-data";

export default async function DecksPage({{ searchParams }}: {{ searchParams: Promise<{{ demo?: string }}> }}) {{
  const {{ demo }} = await searchParams;
  const decks = await getDecks();

  return (
    <main className="min-h-screen bg-background px-6 py-8 text-foreground">
      <div className="mx-auto max-w-6xl space-y-8">
        {{demo === "1" && (
          <Card className="border-primary/30 bg-primary/5">
            <CardContent className="p-4 text-sm">
              Compte démo : <strong>{{DEMO_EMAIL}}</strong> / <strong>{{DEMO_PASSWORD}}</strong>
            </CardContent>
          </Card>
        )}}
        <header className="flex flex-wrap items-center justify-between gap-4">
          {header_fixed}
        </header>
{grid_empty}
      </div>
    </main>
  );
}}
'''

Path("c:/Users/adamh/Desktop/pst/src/app/decks/page.tsx").write_text(content, encoding="utf-8")
print("written")
