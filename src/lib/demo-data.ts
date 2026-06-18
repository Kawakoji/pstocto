import type { GeneratedCard } from "@/lib/ai-flashcards";

export const DEMO_EMAIL = "demo@octolearn.fr";
export const DEMO_PASSWORD = "demo12345";

export const DEMO_REVISION_SHEET = {
  title: "La photosynthèse",
  topic: "Photosynthèse",
  content: `# La photosynthèse

## Idée clé
Les plantes transforment la lumière, l'eau et le CO₂ en glucose et en oxygène.

## Étapes
1. Phase claire (thylakoïdes)
2. Phase sombre (stroma)

## Formule
6 CO₂ + 6 H₂O + lumière → C₆H₁₂O₆ + 6 O₂

## Erreurs fréquentes
- Confondre respiration et photosynthèse
- Oublier le rôle de la chlorophylle

## Résumé
Processus essentiel pour la production de matière organique et l'oxygène atmosphérique.`,
};

export const DEMO_CARDS: GeneratedCard[] = [
  { front: "Quelle est la formule globale de la photosynthèse ?", back: "6 CO₂ + 6 H₂O + lumière → C₆H₁₂O₆ + 6 O₂" },
  { front: "Où se déroule la phase claire ?", back: "Dans les thylakoïdes des chloroplastes" },
  { front: "Quel gaz est libéré lors de la photosynthèse ?", back: "L'oxygène (O₂)" },
  { front: "Quel pigment capte la lumière ?", back: "La chlorophylle" },
  { front: "Quelle molécule est produite comme source d'énergie ?", back: "Le glucose (C₆H₁₂O₆)" },
];

export const DEMO_DECK = {
  name: "Photosynthèse — révision rapide",
  description: "Deck de démonstration Octo Learn",
  subject: "SVT",
  level: "Seconde",
  chapter: "Nutrition et organisation",
};

export const DEMO_QCM = [
  {
    question: "Où se déroule la phase claire ?",
    options: ["Mitochondrie", "Thylakoïde", "Noyau", "Paroi cellulaire"],
    correctIndex: 1,
  },
  {
    question: "Quel gaz est libéré ?",
    options: ["CO₂", "Azote", "O₂", "H₂"],
    correctIndex: 2,
  },
  {
    question: "Quel pigment capte la lumière ?",
    options: ["Hémoglobine", "Chlorophylle", "Collagène", "Amylase"],
    correctIndex: 1,
  },
];

export function isDemoMode() {
  return process.env.DEMO_MODE === "1" || process.env.NODE_ENV === "development";
}
