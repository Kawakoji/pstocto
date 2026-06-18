import { Suspense } from "react";
import { FileText, Sparkles } from "lucide-react";
import { RevisionSheetForm } from "@/components/revision-sheet-form";
import { RevisionSheetItem } from "@/components/revision-sheet-item";
import { getRevisionSheets } from "@/lib/actions/revision-sheet-actions";
import { Card, CardContent } from "@/components/ui/card";

function SheetCardSkeleton() {
  return (
    <div className="animate-pulse overflow-hidden rounded-[2rem] border border-foreground/10 bg-white/[0.03]">
      <div className="h-32 border-b border-foreground/10 bg-white/[0.04]" />
      <div className="h-64 bg-white/[0.02]" />
    </div>
  );
}

export default async function FichePage({
  searchParams,
}: {
  searchParams: Promise<{ topic?: string; source?: string }>;
}) {
  const { topic = "", source = "" } = await searchParams;
  const sheets = await getRevisionSheets();

  return (
    <main className="relative min-h-screen overflow-hidden bg-background px-6 py-8 text-foreground">
      <div
        className="pointer-events-none absolute left-1/2 top-0 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-purple-600/15 blur-[120px]"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute right-0 top-1/3 h-[360px] w-[360px] rounded-full bg-amber-300/8 blur-[100px]"
        aria-hidden
      />

      <div className="relative mx-auto max-w-6xl space-y-8">
        <header className="rounded-3xl border border-foreground/10 bg-white/[0.03] p-8 shadow-lg backdrop-blur-sm">
          <div className="grid gap-6 lg:grid-cols-[1fr_280px] lg:items-end">
            <div>
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-foreground/10 bg-white/[0.04] px-3 py-1 text-xs font-medium text-hero-sub">
                <Sparkles className="h-3.5 w-3.5 text-amber-200" />
                Fiches IA
              </div>
              <h1 className="font-general-sans text-5xl font-normal tracking-[-0.04em] md:text-7xl">
                Fiches qui donnent envie de{" "}
                <span className="bg-[linear-gradient(to_left,#6366f1,#a855f7,#fcd34d)] bg-clip-text text-transparent">
                  réviser
                </span>
              </h1>
              <p className="mt-5 max-w-2xl text-lg leading-8 text-hero-sub">
                Génère une fiche claire, belle et structurée, télécharge-la en PDF, puis transforme-la en flashcards.
              </p>
            </div>
            <div className="fiche-panel rounded-3xl p-5">
              <p className="text-sm font-medium text-foreground">Méthode Octo</p>
              <div className="mt-4 space-y-3 text-sm text-hero-sub">
                <p>1. Crée ta fiche</p>
                <p>2. Relis les points clés</p>
                <p>3. Convertis en flashcards</p>
              </div>
            </div>
          </div>
        </header>

        <RevisionSheetForm defaultTopic={topic} defaultSource={source} />

        <section className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-semibold">Mes fiches</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Tes supports prêts à relire, exporter et transformer en entraînement. Tu peux modifier le texte de
                chaque fiche si l&apos;IA s&apos;est trompée.
              </p>
            </div>
          </div>
          {sheets.length === 0 ? (
            <Card className="border-dashed border-foreground/15 bg-white/[0.02]">
              <CardContent className="flex flex-col items-center py-16 text-center">
                <div className="fiche-panel mb-5 flex h-16 w-16 items-center justify-center rounded-3xl">
                  <FileText className="h-7 w-7 text-amber-100" />
                </div>
                <h3 className="text-xl font-semibold">Aucune fiche pour le moment</h3>
                <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
                  Crée ta première fiche avec l&apos;IA : elle apparaîtra ici avec un rendu clair, lisible et prêt à
                  transformer en flashcards.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-8">
              {sheets.map((sheet) => (
                <Suspense key={sheet.id} fallback={<SheetCardSkeleton />}>
                  <RevisionSheetItem id={sheet.id} />
                </Suspense>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
