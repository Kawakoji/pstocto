import { getRevisionSheet } from "@/lib/actions/revision-sheet-actions";
import { RevisionSheetCard } from "@/components/revision-sheet-card";

function getSheetMeta(content: string) {
  const wordCount = content.trim().split(/\s+/).filter(Boolean).length;
  const headingCount = content.split("\n").filter((line) => /^#{1,3}\s+/.test(line)).length;

  return {
    readingMinutes: Math.max(1, Math.ceil(wordCount / 180)),
    headingCount: Math.max(1, headingCount),
  };
}

export async function RevisionSheetItem({ id }: { id: string }) {
  const sheet = await getRevisionSheet(id);
  if (!sheet) return null;

  const meta = getSheetMeta(sheet.content);

  return (
    <RevisionSheetCard
      sheet={{
        id: sheet.id,
        title: sheet.title,
        topic: sheet.topic,
        content: sheet.content,
        subject: sheet.subject,
        level: sheet.level,
        chapter: sheet.chapter,
        createdAt: sheet.createdAt,
      }}
      readingMinutes={meta.readingMinutes}
      headingCount={meta.headingCount}
    />
  );
}
