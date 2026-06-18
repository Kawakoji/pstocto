import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getPronotePageData } from "@/lib/actions/pronote-actions";
import { PronoteConnect } from "@/components/pronote-connect";
import { PronoteDashboard, type PronoteItemView } from "@/components/pronote-dashboard";

export default async function PronotePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/pronote");

  const { user: session, items: rawItems } = await getPronotePageData(user.id);
  const studentName = session.name || session.email.split("@")[0];
  const connected = Boolean(session.pronoteConnectedAt);

  const items: PronoteItemView[] = connected
    ? rawItems.map((item) => ({
        id: item.id,
        type: item.type,
        subject: item.subject,
        title: item.title,
        content: item.content,
        dueDate: item.dueDate,
        teacher: item.teacher,
        syncedAt: item.syncedAt,
      }))
    : [];

  return (
    <main className="min-h-screen bg-background px-6 py-8 text-foreground">
      <div className="mx-auto max-w-4xl space-y-8">
        <header>
          <h1 className="mt-3 font-general-sans text-4xl font-semibold tracking-tight">
            Mon espace Pronote
          </h1>
          <p className="mt-2 max-w-2xl text-muted-foreground">
            {connected
              ? `Bonjour ${studentName} — tes devoirs et cours importés sont prêts à transformer en fiches ou flashcards.`
              : "Connecte ton compte Pronote pour importer automatiquement tes devoirs et cours."}
          </p>
        </header>

        {connected && session.pronoteEnt && session.pronoteIdentifiant ? (
          <PronoteDashboard
            studentName={studentName}
            ent={session.pronoteEnt}
            identifiant={session.pronoteIdentifiant}
            items={items}
          />
        ) : (
          <PronoteConnect studentName={studentName} />
        )}
      </div>
    </main>
  );
}
