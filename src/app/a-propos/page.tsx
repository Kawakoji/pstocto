export default function AboutPage() {
  return (
    <main className="min-h-screen bg-background px-6 py-8 text-foreground">
      <div className="mx-auto max-w-3xl space-y-8">
        <h1 className="text-4xl font-semibold">À propos — PST Octo Learn</h1>
        <section className="space-y-4 text-muted-foreground leading-8">
          <p>
            <strong className="text-foreground">Problème :</strong> les lycéens jonglent entre Pronote, cahiers et PDF sans outil unifié pour mémoriser efficacement.
          </p>
          <p>
            <strong className="text-foreground">Solution :</strong> Octo Learn transforme les contenus scolaires en fiches structurées, flashcards et révisions SRS avec statistiques.
          </p>
          <p>
            <strong className="text-foreground">Technologies :</strong> Next.js 15, Prisma, SQLite, Ollama (IA locale), répétition espacée SM-2, export PDF.
          </p>
          <p>
            <strong className="text-foreground">RGPD :</strong> comptes locaux, données stockées sur le serveur du projet, pas de revente de données.
          </p>
        </section>
        <section className="rounded-lg border bg-card p-6">
          <h2 className="text-xl font-semibold text-foreground">Compte démo soutenance</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Email : <code>demo@octolearn.fr</code> — Mot de passe : <code>demo12345</code>
          </p>
        </section>
      </div>
    </main>
  );
}
