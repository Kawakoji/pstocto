"use client";

import Link from "next/link";
import { Layers } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ConvertSheetButton({ sheetId }: { sheetId: string }) {
  return (
    <Button asChild>
      <Link href={`/fiche/${sheetId}/convert`}>
        <Layers className="h-4 w-4" />
        Transformer en flashcards
      </Link>
    </Button>
  );
}
