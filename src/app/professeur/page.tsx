import { BookOpen, FileText, Users } from "lucide-react";
import { getTeacherPosts } from "@/lib/actions/teacher-actions";
import { TeacherPostForm } from "@/components/teacher-post-form";
import { TeacherPostsList } from "@/components/teacher-posts-list";
import { Card, CardContent } from "@/components/ui/card";

export default async function ProfesseurPage() {
  const posts = await getTeacherPosts();

  const devoirs = posts.filter((p) => p.type === "devoir");
  const cours = posts.filter((p) => p.type === "cours");
  const totalEleves = posts.reduce((sum, p) => sum + p._count.pronoteItems, 0);

  return (
    <main className="min-h-screen bg-background px-6 py-8 text-foreground">
      <div className="mx-auto max-w-6xl space-y-8">

        {/* En-tête */}
        <header className="space-y-2 border-b border-border pb-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-3xl font-semibold tracking-tight">Espace Professeur</h1>
              <p className="text-sm text-muted-foreground">
                Publiez cours et devoirs — ils apparaissent automatiquement dans l&apos;espace Pronote de vos élèves.
              </p>
            </div>
          </div>
        </header>

        {/* Stats */}
        <div className="grid gap-4 sm:grid-cols-3">
          <Card>
            <CardContent className="flex items-center gap-4 p-5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-muted">
                <FileText className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                <p className="text-2xl font-semibold">{cours.length}</p>
                <p className="text-sm text-muted-foreground">Cours publiés</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="flex items-center gap-4 p-5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-muted">
                <BookOpen className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                <p className="text-2xl font-semibold">{devoirs.length}</p>
                <p className="text-sm text-muted-foreground">Devoirs publiés</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="flex items-center gap-4 p-5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-muted">
                <Users className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                <p className="text-2xl font-semibold">{totalEleves}</p>
                <p className="text-sm text-muted-foreground">Synchronisations élèves</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Layout 2 colonnes */}
        <div className="grid gap-8 lg:grid-cols-[420px_1fr]">
          {/* Formulaire */}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Nouveau contenu</h2>
            <TeacherPostForm />
          </div>

          {/* Liste */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Contenus publiés</h2>
              <span className="text-sm text-muted-foreground">{posts.length} au total</span>
            </div>
            <TeacherPostsList posts={posts} />
          </div>
        </div>

        {/* Info synchronisation */}
        <div className="rounded-lg border border-border bg-muted/40 p-5">
          <p className="text-sm font-medium">Comment fonctionne la synchronisation ?</p>
          <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
            <li>• Quand vous publiez un contenu, il apparaît instantanément dans l&apos;espace <strong>Pronote</strong> de tous les élèves de la classe qui ont connecté leur compte.</li>
            <li>• Les élèves peuvent ensuite générer une <strong>fiche IA</strong> ou des <strong>flashcards</strong> directement depuis ce contenu.</li>
            <li>• Le bouton <strong>Resync</strong> permet de repousser un contenu vers les élèves qui se connectent tardivement.</li>
            <li>• <strong>Supprimer</strong> un contenu le retire de l&apos;espace Pronote de tous les élèves.</li>
          </ul>
        </div>
      </div>
    </main>
  );
}
