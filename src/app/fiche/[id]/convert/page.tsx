import Link from "next/link";
import { notFound } from "next/navigation";
import { generateCardsPreviewAction } from "@/lib/actions/revision-sheet-actions";
import { getRevisionSheet } from "@/lib/actions/revision-sheet-actions";
import { SheetConvertPreview } from "@/components/sheet-convert-preview";
import { ConvertSheetButton } from "@/components/convert-sheet-button";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function ConvertSheetPage({ params }: Props) {
  const { id } = await params;
  const sheet = await getRevisionSheet(id);
  if (!sheet) notFound();

  const cards = await generateCardsPreviewAction(id);

  return (
    <main className="min-h-screen bg-background px-6 py-8 text-foreground">
      <div className="mx-auto max-w-3xl space-y-6">
        <Link href="/fiche" className="text-sm text-muted-foreground hover:text-foreground">
          Fiches
        </Link>
        <h1 className="text-3xl font-semibold">Aperçu avant conversion</h1>
        <p className="text-muted-foreground">
          Modifie les cartes générées depuis « {sheet.title} » avant de créer le deck.
        </p>
        <SheetConvertPreview sheetId={id} initialCards={cards} />
        <div className="border-t border-foreground/10 pt-4">
          <p className="mb-2 text-sm text-muted-foreground">Ou conversion directe sans édition :</p>
          <ConvertSheetButton sheetId={id} />
        </div>
      </div>
    </main>
  );
}
