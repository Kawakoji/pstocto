"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowRight, Layers, FileText, School, TrendingUp } from "lucide-react";

const HomeBackgroundVideo = dynamic(
  () => import("@/components/home-background-video").then((mod) => mod.HomeBackgroundVideo),
  { ssr: false, loading: () => <div className="absolute inset-0 bg-black" aria-hidden /> }
);

type MobileHomeProps = {
  profileName: string | null;
  dueCount: number;
  weeklyProgress: number;
  weeklyGoal: number;
};

export function MobileHome({ profileName, dueCount, weeklyProgress, weeklyGoal }: MobileHomeProps) {
  const firstName = profileName?.split(" ")[0] ?? null;
  const progressPct = weeklyGoal > 0 ? Math.round((weeklyProgress / weeklyGoal) * 100) : 0;

  return (
    <div className="relative flex min-h-[calc(100dvh-4rem)] flex-col overflow-hidden bg-black px-5 pb-6 pt-12 text-white">
      {/* Vidéo de fond */}
      <HomeBackgroundVideo />
      {/* Overlay sombre pour lisibilité */}
      <div className="absolute inset-0 bg-black/50" aria-hidden />
      {/* Contenu au-dessus */}
      <div className="relative z-10 flex flex-1 flex-col">
      {/* Greeting */}
      <div className="mb-8">
        <p className="text-sm font-medium text-white/50">Bienvenue sur</p>
        <h1 className="mt-1 text-4xl font-bold tracking-tight">
          {firstName ? `Bonjour, ${firstName}` : "Octo Learn"}
        </h1>
        <p className="mt-1 text-sm text-white/50">Ton espace de révision intelligent</p>
      </div>

      {/* Today card */}
      <div className="mb-5 rounded-2xl bg-white/[0.07] p-5 ring-1 ring-white/10">
        <p className="text-xs font-semibold uppercase tracking-wider text-white/40">Aujourd&apos;hui</p>
        <div className="mt-3 flex items-end justify-between">
          <div>
            <p className="text-5xl font-bold">{dueCount}</p>
            <p className="mt-1 text-sm text-white/60">carte{dueCount > 1 ? "s" : ""} à réviser</p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold">{progressPct}%</p>
            <p className="mt-1 text-sm text-white/60">objectif ({weeklyGoal}/sem)</p>
          </div>
        </div>
        {/* Progress bar */}
        <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-primary transition-all duration-500"
            style={{ width: `${Math.min(progressPct, 100)}%` }}
          />
        </div>
      </div>

      {/* Quick actions */}
      <div className="space-y-3">
        <Link
          href="/decks"
          className="flex items-center justify-between rounded-2xl bg-primary px-5 py-4 font-semibold text-primary-foreground transition-opacity active:opacity-80"
        >
          <div className="flex items-center gap-3">
            <Layers className="h-5 w-5" />
            <span>Réviser maintenant</span>
          </div>
          <ArrowRight className="h-4 w-4 opacity-70" />
        </Link>

        <div className="grid grid-cols-2 gap-3">
          <Link
            href="/fiche"
            className="flex flex-col gap-2 rounded-2xl bg-white/[0.07] p-4 ring-1 ring-white/10 transition-opacity active:opacity-70"
          >
            <FileText className="h-5 w-5 text-white/70" />
            <span className="text-sm font-semibold">Mes fiches</span>
          </Link>

          <Link
            href="/pronote"
            className="flex flex-col gap-2 rounded-2xl bg-white/[0.07] p-4 ring-1 ring-white/10 transition-opacity active:opacity-70"
          >
            <School className="h-5 w-5 text-white/70" />
            <span className="text-sm font-semibold">Pronote</span>
          </Link>

          <Link
            href="/statistics"
            className="col-span-2 flex items-center justify-between rounded-2xl bg-white/[0.07] p-4 ring-1 ring-white/10 transition-opacity active:opacity-70"
          >
            <div className="flex items-center gap-3">
              <TrendingUp className="h-5 w-5 text-white/70" />
              <span className="text-sm font-semibold">Statistiques</span>
            </div>
            <ArrowRight className="h-4 w-4 text-white/30" />
          </Link>
        </div>
      </div>

        {/* Bottom tagline */}
        <p className="mt-auto pt-8 text-xs text-center text-white/25">
          Pronote → fiche IA → OCTO Cards → révision SRS
        </p>
      </div>
    </div>
  );
}
