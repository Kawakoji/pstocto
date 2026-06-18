from pathlib import Path

t = "d" + "iv"

content = f'''"use client";

import {{ useEffect, useState, useTransition }} from "react";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import {{ BookOpenCheck, Check, Download, Pencil, Trash2, X }} from "lucide-react";
import {{ ConvertSheetButton }} from "@/components/convert-sheet-button";
import {{
  deleteRevisionSheetAction,
  updateRevisionSheetAction,
}} from "@/lib/actions/revision-sheet-actions";
import {{ Button }} from "@/components/ui/button";
import {{ Input }} from "@/components/ui/input";
import {{ Textarea }} from "@/components/ui/textarea";
import {{ Label }} from "@/components/ui/label";
import {{ useRouter }} from "next/navigation";

export type RevisionSheetData = {{
  id: string;
  title: string;
  topic: string;
  content: string;
  subject: string | null;
  level: string | null;
  chapter: string | null;
  createdAt: Date;
}};

type Props = {{
  sheet: RevisionSheetData;
  readingMinutes: number;
  headingCount: number;
}};

export function RevisionSheetCard({{ sheet, readingMinutes, headingCount }}: Props) {{
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [pending, startTransition] = useTransition();
  const [title, setTitle] = useState(sheet.title);
  const [topic, setTopic] = useState(sheet.topic);
  const [content, setContent] = useState(sheet.content);
  const [subject, setSubject] = useState(sheet.subject || "");
  const [level, setLevel] = useState(sheet.level || "");
  const [chapter, setChapter] = useState(sheet.chapter || "");

  useEffect(() => {{
    setTitle(sheet.title);
    setTopic(sheet.topic);
    setContent(sheet.content);
    setSubject(sheet.subject || "");
    setLevel(sheet.level || "");
    setChapter(sheet.chapter || "");
  }}, [sheet]);

  const cancel = () => {{
    setTitle(sheet.title);
    setTopic(sheet.topic);
    setContent(sheet.content);
    setSubject(sheet.subject || "");
    setLevel(sheet.level || "");
    setChapter(sheet.chapter || "");
    setEditing(false);
  }};

  const save = () => {{
    const fd = new FormData();
    fd.set("title", title);
    fd.set("topic", topic);
    fd.set("content", content);
    fd.set("subject", subject);
    fd.set("level", level);
    fd.set("chapter", chapter);
    startTransition(async () => {{
      await updateRevisionSheetAction(sheet.id, fd);
      setEditing(false);
      router.refresh();
    }});
  }};

  const remove = () => {{
    if (!confirm("Supprimer cette fiche ?")) return;
    startTransition(() => deleteRevisionSheetAction(sheet.id));
  }};

  return (
    <article className="overflow-hidden rounded-[2rem] border border-foreground/10 bg-[linear-gradient(145deg,rgba(255,255,255,0.08),rgba(255,255,255,0.02))] shadow-[0_30px_120px_rgba(0,0,0,0.42)]">
      <{t} className="relative border-b border-foreground/10 bg-[radial-gradient(circle_at_top_left,rgba(252,211,77,0.18),transparent_34%),radial-gradient(circle_at_top_right,rgba(168,85,247,0.2),transparent_30%)] p-7">
        <{t} className="flex flex-wrap items-start justify-between gap-5">
          <{t} className="max-w-3xl flex-1">
            <{t} className="mb-4 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-amber-200/20 bg-amber-200/10 px-3 py-1 text-xs font-medium text-amber-100">
                <BookOpenCheck className="h-3.5 w-3.5" />
                Fiche de révision
              </span>
              <span className="rounded-full border border-foreground/10 bg-white/[0.04] px-3 py-1 text-xs text-hero-sub">
                {{readingMinutes}} min de lecture
              </span>
              <span className="rounded-full border border-foreground/10 bg-white/[0.04] px-3 py-1 text-xs text-hero-sub">
                {{headingCount}} sections
              </span>
            </{t}>
            {{editing ? (
              <{t} className="space-y-3">
                <{t} className="grid gap-2">
                  <Label htmlFor={{`title-${{sheet.id}}`}}>Titre</Label>
                  <Input id={{`title-${{sheet.id}}`}} value={{title}} onChange={{(e) => setTitle(e.target.value)}} />
                </{t}>
                <{t} className="grid gap-2">
                  <Label htmlFor={{`topic-${{sheet.id}}`}}>Sujet</Label>
                  <Input id={{`topic-${{sheet.id}}`}} value={{topic}} onChange={{(e) => setTopic(e.target.value)}} />
                </{t}>
                <{t} className="grid gap-2 sm:grid-cols-3">
                  <{t} className="grid gap-2">
                    <Label>Matière</Label>
                    <Input value={{subject}} onChange={{(e) => setSubject(e.target.value)}} />
                  </{t}>
                  <{t} className="grid gap-2">
                    <Label>Niveau</Label>
                    <Input value={{level}} onChange={{(e) => setLevel(e.target.value)}} />
                  </{t}>
                  <{t} className="grid gap-2">
                    <Label>Chapitre</Label>
                    <Input value={{chapter}} onChange={{(e) => setChapter(e.target.value)}} />
                  </{t}>
                </{t}>
              </{t}>
            ) : (
              <>
                <h3 className="font-general-sans text-4xl font-normal tracking-[-0.035em] text-foreground md:text-5xl">
                  {{sheet.title}}
                </h3>
                <p className="mt-3 text-sm text-muted-foreground">
                  Créée le {{sheet.createdAt.toLocaleDateString("fr-FR")}} • Sujet : {{sheet.topic}}
                </p>
              </>
            )}}
          </{t}>
          <{t} className="flex flex-wrap gap-2">
            {{editing ? (
              <>
                <Button size="sm" onClick={{save}} disabled={{pending}}>
                  <Check className="mr-1 h-4 w-4" />
                  {{pending ? "Enregistrement..." : "Enregistrer"}}
                </Button>
                <Button size="sm" variant="outline" onClick={{cancel}} disabled={{pending}}>
                  <X className="mr-1 h-4 w-4" />
                  Annuler
                </Button>
              </>
            ) : (
              <>
                <Button size="sm" variant="outline" onClick={{() => setEditing(true)}}>
                  <Pencil className="mr-1 h-4 w-4" />
                  Modifier la fiche
                </Button>
                <Button size="sm" variant="outline" onClick={{remove}} disabled={{pending}} className="text-destructive">
                  <Trash2 className="mr-1 h-4 w-4" />
                  Supprimer
                </Button>
                <Button asChild variant="outline" size="sm">
                  <Link href={{`/fiche/${{sheet.id}}/pdf`}} target="_blank">
                    <Download className="h-4 w-4" />
                    PDF
                  </Link>
                </Button>
                <ConvertSheetButton sheetId={{sheet.id}} />
              </>
            )}}
          </{t}>
        </{t}>
      </{t}>

      <{t} className="grid gap-0 lg:grid-cols-[1fr_240px]">
        <{t} className="bg-[rgba(8,5,18,0.74)] p-6 md:p-9">
          {{editing ? (
            <{t} className="grid gap-2">
              <Label htmlFor={{`content-${{sheet.id}}`}}>Contenu (Markdown)</Label>
              <Textarea
                id={{`content-${{sheet.id}}`}}
                value={{content}}
                onChange={{(e) => setContent(e.target.value)}}
                rows={{22}}
                className="min-h-[420px] font-mono text-sm leading-6"
                placeholder="Corrige le texte généré par l'IA..."
              />
              <p className="text-xs text-muted-foreground">
                Tu peux utiliser # titres, **gras**, listes, etc. Les corrections seront visibles après enregistrement.
              </p>
            </{t}>
          ) : (
            <{t} className="revision-sheet-prose">
              <ReactMarkdown>{{content}}</ReactMarkdown>
            </{t}>
          )}}
        </{t}>
        <aside className="border-t border-foreground/10 bg-white/[0.025] p-6 lg:border-l lg:border-t-0">
          <p className="text-sm font-semibold text-foreground">Astuce correction</p>
          <p className="mt-2 text-xs leading-5 text-hero-sub">
            Si l&apos;IA s&apos;est trompée, clique sur « Modifier la fiche » pour corriger le titre et tout le texte avant de créer tes flashcards.
          </p>
        </aside>
      </{t}>
    </article>
  );
}}
'''

Path(r"c:\Users\adamh\Desktop\pst\src\components\revision-sheet-card.tsx").write_text(content, encoding="utf-8")
print("ok")
