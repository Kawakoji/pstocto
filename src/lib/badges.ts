export const BADGE_DEFINITIONS = [
  { id: "first_review", label: "Première révision", description: "Tu as révisé ta première carte." },
  { id: "streak_3", label: "Série de 3 jours", description: "3 jours consécutifs de révision." },
  { id: "streak_7", label: "Série de 7 jours", description: "Une semaine sans interruption." },
  { id: "cards_50", label: "50 cartes maîtrisées", description: "50 cartes avec répétition ≥ 3." },
  { id: "weekly_goal", label: "Objectif hebdo", description: "Tu as atteint ton objectif de la semaine." },
  { id: "first_sheet", label: "Première fiche", description: "Ta première fiche de révision." },
  { id: "exam_ace", label: "As du mode examen", description: "Score ≥ 80 % en mode examen." },
] as const;

export type BadgeId = (typeof BADGE_DEFINITIONS)[number]["id"];
