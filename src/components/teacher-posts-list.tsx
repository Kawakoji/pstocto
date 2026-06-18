"use client";

import { useTransition } from "react";
import { RefreshCw, Trash2 } from "lucide-react";
import { deleteTeacherPost, resyncTeacherPostAction } from "@/lib/actions/teacher-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useRouter } from "next/navigation";

type PostSummary = {
  id: string;
  type: string;
  subject: string;
  title: string;
  content: string;
  teacherName: string;
  className: string;
  dueDate: Date | null;
  createdAt: Date;
  _count: { pronoteItems: number };
};

function formatDate(d: Date | null) {
  if (!d) return null;
  return new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" });
}

function TeacherPostCard({ post }: { post: PostSummary }) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  const handleDelete = () => {
    if (!confirm("Supprimer ce contenu ? Les élèves ne le verront plus sur leur page Pronote.")) return;
    startTransition(async () => {
      await deleteTeacherPost(post.id);
      router.refresh();
    });
  };

  const handleResync = () => {
    startTransition(async () => {
      await resyncTeacherPostAction(post.id);
      router.refresh();
    });
  };

  return (
    <Card className="border-foreground/10">
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap gap-2">
              <Badge variant={post.type === "devoir" ? "destructive" : "secondary"}>
                {post.type === "devoir" ? "Devoir" : "Cours"}
              </Badge>
              <Badge variant="outline">{post.className}</Badge>
              <Badge variant="outline">{post.subject}</Badge>
            </div>
            <CardTitle className="text-lg">{post.title}</CardTitle>
            <CardDescription>
              {post.teacherName}
              {post.dueDate ? ` · Pour le ${formatDate(post.dueDate)}` : ""}
              {" · "}
              <span className="text-primary">{post._count.pronoteItems} élève{post._count.pronoteItems > 1 ? "s" : ""} synchronisé{post._count.pronoteItems > 1 ? "s" : ""}</span>
            </CardDescription>
          </div>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" disabled={pending} onClick={handleResync}>
              <RefreshCw className="mr-1 h-3.5 w-3.5" />
              Resync
            </Button>
            <Button size="sm" variant="outline" disabled={pending} onClick={handleDelete} className="text-destructive">
              <Trash2 className="mr-1 h-3.5 w-3.5" />
              Supprimer
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <p className="line-clamp-2 text-sm text-muted-foreground whitespace-pre-line">{post.content}</p>
        <p className="mt-2 text-xs text-muted-foreground">
          Publié le {formatDate(post.createdAt)}
        </p>
      </CardContent>
    </Card>
  );
}

export function TeacherPostsList({ posts }: { posts: PostSummary[] }) {
  if (posts.length === 0) {
    return (
      <Card className="border-dashed">
        <CardContent className="py-16 text-center text-sm text-muted-foreground">
          Aucun contenu publié pour l&apos;instant. Utilisez le formulaire ci-dessus pour ajouter un cours ou un devoir.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {posts.map((post) => (
        <TeacherPostCard key={post.id} post={post} />
      ))}
    </div>
  );
}
