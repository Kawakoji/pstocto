"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { GuidedTour } from "@/components/guided-tour";

const HomeBackgroundVideo = dynamic(
  () => import("@/components/home-background-video").then((mod) => mod.HomeBackgroundVideo),
  {
    ssr: false,
    loading: () => <div className="absolute inset-0 bg-black" aria-hidden />,
  }
);

type HomeHeroProps = {
  profileName: string | null;
  dueCount: number;
  weeklyProgress: number;
  weeklyGoal: number;
};

export function HomeHero({ dueCount, weeklyProgress, weeklyGoal }: HomeHeroProps) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-black">
      <HomeBackgroundVideo />

      <section className="relative z-10 flex min-h-screen flex-col pt-[73px] md:pt-[81px]">
        <div className="flex flex-1 flex-col items-center justify-center px-8 pb-36 pt-8 text-center">
          <h1 className="font-general-sans text-[clamp(2.5rem,10vw,6rem)] font-semibold leading-tight tracking-tight text-white">
            Octo Learn
          </h1>

          {dueCount > 0 && (
            <div className="mt-6 rounded-lg border border-white/20 bg-black/30 px-6 py-3 text-sm text-white backdrop-blur-sm">
              <strong>{dueCount}</strong> carte{dueCount > 1 ? "s" : ""} à revoir aujourd&apos;hui
            </div>
          )}

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button asChild variant="heroSecondary" className="rounded-full px-6 py-6">
              <Link href="/decks">Créer des OCTO Cards</Link>
            </Button>
            <Button asChild variant="outline" className="rounded-full px-6 py-6">
              <Link href="/fiche">Générer une fiche</Link>
            </Button>
            <Button asChild variant="outline" className="rounded-full px-6 py-6">
              <Link href="/decks?demo=1">Voir la démo</Link>
            </Button>
          </div>
          <p className="mt-4 text-xs text-hero-sub">Objectif hebdo : {weeklyProgress}% ({weeklyGoal} cartes)</p>
        </div>

        <div className="absolute bottom-0 left-0 right-0 flex flex-col items-stretch justify-between gap-6 px-8 pb-10 md:flex-row md:items-end">
          <p className="max-w-lg text-left text-base font-bold leading-relaxed text-white md:text-lg">
            Tes révisions sont éparpillées entre Pronote, cahiers et PDF ? Octo Learn les centralise en fiches,
            cartes et suivi intelligent.
          </p>
          <p className="max-w-md text-left text-base font-bold leading-relaxed text-white md:text-right md:text-lg">
            Pronote → fiche IA → OCTO Cards → révision SRS → statistiques
          </p>
        </div>
      </section>
      <GuidedTour />
    </div>
  );
}
