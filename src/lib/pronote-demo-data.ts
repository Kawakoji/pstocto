export const PRONOTE_ENT_OPTIONS = [
  { id: "lycee-demo", label: "Lycée Octo Learn — ENT démo" },
  { id: "ac-nancy", label: "Académie de Nancy-Metz" },
  { id: "ac-paris", label: "Académie de Paris" },
] as const;

export type PronoteDemoItem = {
  type: "devoir" | "cours";
  subject: string;
  title: string;
  content: string;
  dueDate?: Date;
  teacher?: string;
};

export function getPronoteDemoItems(studentName: string): PronoteDemoItem[] {
  const firstName = studentName.split(" ")[0] || studentName;

  return [
    {
      type: "devoir",
      subject: "SVT",
      title: "DM — Bilan de la photosynthèse",
      teacher: "Mme Dubois",
      dueDate: daysFromNow(2),
      content: `Devoir pour ${firstName} — Chapitre 3\n\nRédiger une fiche synthèse (1 page) sur la photosynthèse :\n- rôle de la chlorophylle et localisation dans la cellule\n- bilan global de la réaction\n- distinction phase claire / phase sombre\n- 2 exemples d'erreurs fréquentes en DS`,
    },
    {
      type: "devoir",
      subject: "Mathématiques",
      title: "Exercices — Suites numériques n°4 à 8",
      teacher: "M. Martin",
      dueDate: daysFromNow(4),
      content: `À rendre sur Pronote :\n\nSuite (u_n) définie par u_0 = 2 et u_{n+1} = 0,5 u_n + 3.\n1) Calculer u_1, u_2, u_3\n2) Conjecturer le sens de variation\n3) Déterminer le point fixe et l'exprimer en fonction de n`,
    },
    {
      type: "devoir",
      subject: "Français",
      title: "Commentaire — Extraire de Zola",
      teacher: "Mme Leroy",
      dueDate: daysFromNow(6),
      content: `Préparer un plan détaillé de commentaire composé.\nTexte : extrait de Germinal (description de la mine).\nAxes possibles : champ lexical, personnification, effets sur le lecteur.`,
    },
    {
      type: "cours",
      subject: "SVT",
      title: "Cours — Nutrition des plantes (ch.3)",
      teacher: "Mme Dubois",
      content: `Notions vues en classe :\n- Autotrophie vs hétérotrophie\n- Photosynthèse : 6 CO2 + 6 H2O → C6H12O6 + 6 O2\n- Lieu : chloroplastes (thylakoïdes + stroma)\n- Facteurs limitants : lumière, CO2, température`,
    },
    {
      type: "cours",
      subject: "Physique-Chimie",
      title: "Cours — Mouvement et interactions",
      teacher: "M. Bernard",
      content: `Résumé du cours :\n- Référentiel, trajectoire, vitesse moyenne\n- 2e loi de Newton : Σ F = m a\n- Poids P = m g ; réaction du support`,
    },
    {
      type: "cours",
      subject: "Histoire-Géo",
      title: "Cours — Société et environnement depuis 1945",
      teacher: "Mme Petit",
      content: `Thèmes :\n- Démographie et urbanisation\n- Mondialisation et inégalités\n- Développement durable et enjeux climatiques`,
    },
  ];
}

function daysFromNow(days: number) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(23, 59, 0, 0);
  return d;
}
