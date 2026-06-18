const fs = require("fs");
const path = "c:/Users/adamh/Desktop/pst/src/components/deck-review-links.tsx";
const content = `import Link from "next/link";
import { BookOpen, Brain, ClipboardList, GraduationCap, Target } from "lucide-react";
import { Button } from "@/components/ui/button";

export function DeckReviewLinks({
  deckId,
  dueCount,
  totalCards,
}: {
  deckId: string;
  dueCount: number;
  totalCards: number;
}) {
  if (totalCards === 0) return null;

  return (
    <div className="flex flex-wrap gap-2">
      {dueCount > 0 && (
        <Button asChild size="sm">
          <Link href={\`/decks/\${deckId}/review?mode=due\`}>
            <BookOpen className="mr-1 h-4 w-4" />
            À revoir ({dueCount})
          </Link>
        </Button>
      )}
      <Button asChild size="sm" variant="outline">
        <Link href={\`/decks/\${deckId}/review?mode=difficult\`}>
          <Target className="mr-1 h-4 w-4" />
          Difficiles
        </Link>
      </Button>
      <Button asChild size="sm" variant="outline">
        <Link href={\`/decks/\${deckId}/review?mode=all\`}>
          <Brain className="mr-1 h-4 w-4" />
          Toutes
        </Link>
      </Button>
      <Button asChild size="sm" variant="outline">
        <Link href={\`/decks/\${deckId}/review?mode=exam\`}>
          <GraduationCap className="mr-1 h-4 w-4" />
          Mode examen
        </Link>
      </Button>
      <Button asChild size="sm" variant="outline">
        <Link href={\`/decks/\${deckId}/review?mode=quiz\`}>
          <ClipboardList className="mr-1 h-4 w-4" />
          QCM
        </Link>
      </Button>
      <Button asChild size="sm" variant="outline">
        <Link href={\`/decks/\${deckId}/review?mode=typed\`}>
          Réponse tapée
        </Link>
      </Button>
    </div>
  );
}
`;
fs.writeFileSync(path, content);
console.log("ok");
