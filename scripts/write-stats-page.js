const fs = require("fs");
const path = "c:/Users/adamh/Desktop/pst/src/app/statistics/page.tsx";

const content = `import Link from "next/link";
import { BarChart3, CalendarCheck, Flame, Layers, Target } from "lucide-react";
import { getLearningStats } from "@/lib/stats";
import { getCurrentUser } from "@/lib/auth";
import { getUserBadges } from "@/lib/actions/badge-actions";
import { StatsChart } from "@/components/stats-chart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function StatisticsPage() {
  const user = await getCurrentUser();
  const statsData = await getLearningStats(user?.id ?? null);
  const badges = user ? await getUserBadges(user.id) : [];

  const {
    decks,
    reviewLogs,
    now,
    totalCards,
    dueCards,
    newCards,
    masteredCards,
    reviewedCards,
    reviewsToday,
    reviewsThisWeek,
    weeklyGoal,
    weeklyProgressPercent,
    successRate,
    averageCardsPerDeck,
    currentStreak,
    longestStreak,
    reviewsByDay,
  } = statsData;

  const stats = [
    { label: "Série actuelle", value: \`\${currentStreak} j\`, icon: Flame },
    { label: "Révisions aujourd'hui", value: reviewsToday.toString(), icon: CalendarCheck },
    { label: "Total révisions", value: reviewLogs.length.toString(), icon: BarChart3 },
    { label: "Taux de réussite", value: \`\${successRate}%\`, icon: Target },
  ];

  return (
    <main className="min-h-screen bg-background px-6 py-8 text-foreground">
      <div className="mx-auto max-w-6xl space-y-8">
        <header>
          <Link href="/" className="text-sm text-muted-foreground hover:text-foreground">Accueil</Link>
          <h1 className="mt-3 text-4xl font-semibold">Statistiques</h1>
          <p className="mt-2 max-w-2xl text-muted-foreground">
            Suis ta progression, ton objectif hebdo ({reviewsThisWeek}/{weeklyGoal} — {weeklyProgressPercent}%) et tes badges.
          </p>
        </header>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <Card key={stat.label}>
                <CardContent className="flex items-center justify-between gap-4 p-6">
                  <div>
                    <p className="text-sm text-muted-foreground">{stat.label}</p>
                    <p className="mt-2 text-3xl font-semibold">{stat.value}</p>
                  </div>
                  <div className="liquid-glass flex h-12 w-12 items-center justify-center rounded-2xl">
                    <Icon className="h-5 w-5" />
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </section>

        <Card>
          <CardHeader><CardTitle>Activité (7 jours)</CardTitle></CardHeader>
          <CardContent><StatsChart data={reviewsByDay} /></CardContent>
        </Card>

        {badges.length > 0 && (
          <Card>
            <CardHeader><CardTitle>Badges</CardTitle></CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              {badges.map((b) => (
                <Badge key={b.id} variant={b.earned ? "default" : "outline"} title={b.description}>
                  {b.label}{b.earned ? " ✓" : ""}
                </Badge>
              ))}
            </CardContent>
          </Card>
        )}

        <section className="grid gap-4 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader><CardTitle>Vue d'ensemble</CardTitle></CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <StatLine label="Decks" value={decks.length} />
              <StatLine label="Cartes totales" value={totalCards} />
              <StatLine label="À revoir" value={dueCards} />
              <StatLine label="Nouvelles" value={newCards} />
              <StatLine label="Maîtrisées" value={masteredCards} />
              <StatLine label="Révisées" value={reviewedCards} />
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Séries</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <StatLine label="Série actuelle" value={\`\${currentStreak} jours\`} />
              <StatLine label="Record" value={\`\${longestStreak} jours\`} />
              <StatLine label="Moyenne cartes/deck" value={averageCardsPerDeck} />
            </CardContent>
          </Card>
        </section>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Layers className="h-5 w-5" /> Par deck</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {decks.length === 0 ? (
              <p className="text-sm text-muted-foreground">Aucun deck.</p>
            ) : (
              decks.map((deck) => {
                const due = deck.cards.filter((c) => c.nextReviewDate <= now).length;
                return (
                  <Link key={deck.id} href={\`/decks/\${deck.id}\`} className="grid gap-2 rounded-xl border border-foreground/10 p-4 sm:grid-cols-3">
                    <span className="font-medium">{deck.name}</span>
                    <span className="text-sm text-muted-foreground">{deck.cards.length} cartes</span>
                    <span className="text-sm text-muted-foreground">{due} à revoir</span>
                  </Link>
                );
              })
            )}
          </CardContent>
        </Card>
      </motionResult>
    </main>
  );
}

function StatLine({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="rounded-xl border border-foreground/10 bg-white/[0.02] p-4">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-semibold">{value}</p>
    </div>
  );
}
`;

fs.writeFileSync(
  path,
  content
    .replace("      </motionResult>\n    </main>", "      </div>\n    </main>")
    .replace("<motionResult", "<!--")
);

console.log("stats written - check file");
