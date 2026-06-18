"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

const STEPS = [
  {
    title: "Bienvenue sur Octo Learn",
    body: "Centralise tes révisions : fiches, flashcards et suivi de progression.",
  },
  {
    title: "Depuis Pronote",
    body: "Importe un devoir ou colle ton cours, puis génère une fiche structurée.",
  },
  {
    title: "Fiche → OCTO Cards",
    body: "Transforme ta fiche en cartes, révise avec la répétition espacée.",
  },
];

export function GuidedTour() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    const done = localStorage.getItem("octo-tour-done");
    if (!done) setOpen(true);
  }, []);

  if (!open) return null;

  const current = STEPS[step];
  const isLast = step === STEPS.length - 1;

  const close = () => {
    localStorage.setItem("octo-tour-done", "1");
    setOpen(false);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/60 p-6 sm:items-center">
      <div className="w-full max-w-md rounded-3xl border border-foreground/10 bg-card p-6 shadow-2xl">
        <p className="text-xs font-medium text-hero-sub">
          Étape {step + 1} / {STEPS.length}
        </p>
        <h3 className="mt-2 text-xl font-semibold">{current.title}</h3>
        <p className="mt-2 text-sm text-muted-foreground">{current.body}</p>
        <div className="mt-6 flex gap-2">
          <Button variant="outline" className="flex-1" onClick={close}>
            Passer
          </Button>
          <Button
            className="flex-1"
            onClick={() => {
              if (isLast) close();
              else setStep((s) => s + 1);
            }}
          >
            {isLast ? "C'est parti" : "Suivant"}
          </Button>
        </div>
      </div>
    </div>
  );
}
