import PDFDocument from "pdfkit/js/pdfkit.standalone";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";

export const runtime = "nodejs";

import { sanitizeStudyText } from "@/lib/sanitize-study-text";

function markdownToPlainText(markdown: string) {
  return sanitizeStudyText(markdown)
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/\*(.*?)\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[(.*?)\]\((.*?)\)/g, "$1")
    .trim();
}

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const sheet = await prisma.revisionSheet.findUnique({ where: { id } });

  if (!sheet) {
    notFound();
  }

  const chunks: Buffer[] = [];
  const doc = new PDFDocument({ margin: 48, size: "A4" });

  doc.on("data", (chunk: Buffer) => chunks.push(chunk));
  const done = new Promise<Buffer>((resolve) => {
    doc.on("end", () => resolve(Buffer.concat(chunks)));
  });

  doc.fontSize(24).text(sheet.title, { align: "left" });
  doc.moveDown(0.5);
  doc.fontSize(10).fillColor("#666").text(`Sujet: ${sheet.topic}`);
  doc.text(`Créée le ${sheet.createdAt.toLocaleDateString("fr-FR")}`);
  doc.moveDown(1);
  doc.fillColor("#111").fontSize(12).text(markdownToPlainText(sheet.content), {
    align: "left",
    lineGap: 5,
  });
  doc.end();

  const pdf = await done;
  const body = new Uint8Array(pdf);

  return new Response(body, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${sheet.title.replace(/[^a-z0-9-]+/gi, "_")}.pdf"`,
    },
  });
}
