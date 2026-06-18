import Link from "next/link";
import { redirect } from "next/navigation";
import { BarChart3, CalendarCheck, Flame, Mail, User } from "lucide-react";
import { logoutAction } from "@/lib/actions/auth-actions";
import { getCurrentUser } from "@/lib/auth";
import { getLearningStats } from "@/lib/stats";
import { ProfilePreferences } from "@/components/profile-preferences";
import { WeeklyGoalForm } from "@/components/weekly-goal-form";
import { getUserBadges } from "@/lib/actions/badge-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default async function ProfilePage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  const [stats, badges] = await Promise.all([getLearningStats(user.id), getUserBadges(user.id)]);
  const displayName = user.name || user.email.split("@")[0];

  return (
    <main className="min-h-screen bg-background px-6 py-8 text-foreground">
      <div className="mx-auto max-w-6xl space-y-8">
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-general-sans mt-4 text-5xl font-normal tracking-[-0.04em]">
              {displayName}
            </h1>
            <p className="mt-2 text-muted-foreground">
              Ton espace profil, tes statistiques et tes préférences Octo Learn.
            </p>
          </div>
          <form action={logoutAction}>
            <Button type="submit" variant="outline">
              Se déconnecter
            </Button>
          </form>
        </header>

        <section className="grid gap-4 lg:grid-cols-[360px_1fr]">
          <Card>
            <CardHeader>
              <CardTitle>Informations du profil</CardTitle>
              <CardDescription>Les informations de ton compte connecté.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <InfoLine icon={User} label="Nom" value={user.name || "Non renseigné"} />
              <InfoLine icon={Mail} label="Email" value={user.email} />
              <InfoLine
                icon={CalendarCheck}
                label="Compte créé"
                value={user.createdAt.toLocaleDateString("fr-FR")}
              />
            </CardContent>
          </Card>

          <section className="grid gap-4 md:grid-cols-3">
            <ProfileStat icon={Flame} label="Streak actuel" value={`${stats.currentStreak} jours`} />
            <ProfileStat icon={BarChart3} label="Reviews totales" value={stats.totalReviews} />
            <ProfileStat icon={CalendarCheck} label="Reviews aujourd’hui" value={stats.reviewsToday} />
            <ProfileStat icon={BarChart3} label="Decks" value={stats.decks.length} />
            <ProfileStat icon={BarChart3} label="Cartes" value={stats.totalCards} />
            <ProfileStat icon={BarChart3} label="Taux de réussite" value={`${stats.successRate}%`} />
          </section>
        </section>

        <Card>
          <CardHeader>
            <CardTitle>Objectif hebdomadaire</CardTitle>
            <CardDescription>
              {stats.reviewsThisWeek}/{stats.weeklyGoal} cartes cette semaine ({stats.weeklyProgressPercent}%)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <WeeklyGoalForm initialGoal={stats.weeklyGoal} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Badges</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {badges.map((b) => (
              <Badge key={b.id} variant={b.earned ? "default" : "outline"} title={b.description}>
                {b.label}
              </Badge>
            ))}
          </CardContent>
        </Card>

        <ProfilePreferences />
      </div>
    </main>
  );
}

function InfoLine({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-foreground/10 bg-white/[0.03] p-4">
      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
        <Icon className="h-4 w-4" />
      </div>
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="font-medium">{value}</p>
      </div>
    </div>
  );
}

function ProfileStat({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number | string;
}) {
  return (
    <Card>
      <CardContent className="p-5">
        <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
          <Icon className="h-4 w-4" />
        </div>
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="mt-2 text-3xl font-semibold">{value}</p>
      </CardContent>
    </Card>
  );
}
