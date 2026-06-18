const fs = require("fs");
const path = "c:/Users/adamh/Desktop/pst/src/components/home-hero.tsx";

const content = `"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { GuidedTour } from "@/components/guided-tour";

const videoUrl =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260328_065045_c44942da-53c6-4804-b734-f9e07fc22e08.mp4";
const fallbackPoster = "/logoocto.png";

const navItems = [
  { label: "Decks", href: "/decks" },
  { label: "Fiches", href: "/fiche" },
  { label: "Pronote", href: "/pronote" },
  { label: "Statistiques", href: "/statistics" },
  { label: "À propos", href: "/a-propos" },
];

const marqueeLogos = ["Pronote", "Octo Learn", "SRS", "IA locale", "PDF", "QCM", "Mode examen"];

type HomeHeroProps = {
  profileName: string | null;
  dueCount: number;
  weeklyProgress: number;
  weeklyGoal: number;
};

export function HomeHero({ profileName, dueCount, weeklyProgress, weeklyGoal }: HomeHeroProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    let animationFrame = 0;
    let replayTimeout: number | undefined;
    const fadeDuration = 0.5;

    const playVideo = () => {
      void video.play().catch(() => {
        video.style.opacity = "0.35";
      });
    };

    const updateOpacity = () => {
      const duration = video.duration;
      if (duration && Number.isFinite(duration)) {
        const remaining = duration - video.currentTime;
        let opacity = 1;
        if (video.currentTime < fadeDuration) opacity = video.currentTime / fadeDuration;
        else if (remaining < fadeDuration) opacity = Math.max(remaining / fadeDuration, 0);
        video.style.opacity = opacity.toString();
      }
      animationFrame = requestAnimationFrame(updateOpacity);
    };

    const replay = () => {
      cancelAnimationFrame(animationFrame);
      video.style.opacity = "0";
      replayTimeout = window.setTimeout(() => {
        video.currentTime = 0;
        playVideo();
        animationFrame = requestAnimationFrame(updateOpacity);
      }, 100);
    };

    video.style.opacity = "0";
    video.addEventListener("ended", replay);
    playVideo();
    animationFrame = requestAnimationFrame(updateOpacity);

    return () => {
      video.removeEventListener("ended", replay);
      cancelAnimationFrame(animationFrame);
      if (replayTimeout) window.clearTimeout(replayTimeout);
    };
  }, []);

  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      <video
        ref={videoRef}
        className="absolute inset-0 h-full w-full object-cover"
        muted
        playsInline
        preload="auto"
        poster={fallbackPoster}
        src={videoUrl}
      />

      <section className="relative z-10 flex min-h-screen flex-col">
        <nav className="w-full px-8 py-5">
          <div className="flex flex-row items-center justify-between">
            <img src="/logoocto.png" alt="Logo Octo Learn" className="h-14 w-auto object-contain" />
            <div className="hidden items-center gap-6 md:flex">
              {navItems.map((item) => (
                <Link key={item.label} href={item.href} className="text-sm font-medium text-foreground/90 hover:text-foreground">
                  {item.label}
                </Link>
              ))}
            </div>
            <Button asChild variant="heroSecondary" className="rounded-full px-4 py-2">
              <Link href={profileName ? "/profile" : "/login"}>{profileName || "Se connecter"}</Link>
            </Button>
          </div>
          <div className="mt-[3px] h-px w-full bg-gradient-to-r from-transparent via-foreground/20 to-transparent" />
        </nav>

        <div className="flex flex-1 flex-col items-center justify-center px-8 pb-32 pt-8 text-center">
          <p className="mb-4 max-w-xl text-sm text-hero-sub">
            Tes révisions sont éparpillées entre Pronote, cahiers et PDF ? Octo Learn les centralise en fiches, cartes et suivi intelligent.
          </p>
          <h1 className="font-general-sans text-[clamp(3rem,12vw,8rem)] font-normal leading-[1.02] tracking-[-0.024em] text-foreground">
            <span className="bg-[linear-gradient(to_left,#6366f1,#a855f7,#fcd34d)] bg-clip-text text-transparent">Octo</span> Learn
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-hero-sub">
            Pronote → fiche IA → OCTO Cards → révision SRS → statistiques
          </p>

          {dueCount > 0 && (
            <div className="liquid-glass mt-6 rounded-2xl px-6 py-3 text-sm">
              <strong>{dueCount}</strong> carte{dueCount > 1 ? "s" : ""} à revoir aujourd&apos;hui
            </div>
          )}

          <motionResult score={0} correct={0} total={0} deckId="" />
        </div>

        <div className="border-t border-foreground/10 bg-background/40 py-6 backdrop-blur">
          <div className="overflow-hidden">
            <div className="animate-logo-marquee flex w-max gap-12 whitespace-nowrap px-8 text-sm font-medium text-hero-sub">
              {[...marqueeLogos, ...marqueeLogos].map((logo, i) => (
                <span key={i}>{logo}</span>
              ))}
            </div>
          </div>
        </div>
      </section>
      <GuidedTour />
    </div>
  );
}
`;

fs.writeFileSync(path, content.replace(
  '          <motionResult score={0} correct={0} total={0} deckId="" />',
  `          <div className="mt-8 flex flex-wrap justify-center gap-3">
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
          <p className="mt-4 text-xs text-hero-sub">Objectif hebdo : {weeklyProgress}% ({weeklyGoal} cartes)</p>`
));
console.log("home-hero ok");
