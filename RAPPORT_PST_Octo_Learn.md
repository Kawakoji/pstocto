# RAPPORT ÉCRIT FINAL — PST 2A (FIN S3)

**Projet : OCTO LEARN**  
**Équipe 24H — Classe 24**  
**Année universitaire 2025-2026**

---

## 1. PAGE DE GARDE

| | |
|---|---|
| **Titre du projet** | **OCTO LEARN** — Écosystème éducatif souverain : plateforme de révision intelligente (fiches IA, flashcards, Pronote, répétition espacée) |
| **Élève** | **HAMADI Adam** |
| **Équipe** | 24H |
| **Classe** | 24 |
| **Mentor** | **DAOUDI Abdelrhani** |
| **Établissement** | ESIEA |
| **Période** | Septembre 2025 – Mai 2026 |
| **Rapport** | Rapport final PST 2A — Fin de semestre 3 (S3) |
| **Document précédent** | *Equipe 24H_Classe24_Rapport fin S3_PST2A_2025-2026* (rapport intermédiaire, décembre 2025) |

*[Logo ESIEA]*

---

## 2. RÉSUMÉ

**Objectif principal.** Finaliser **Octo Learn**, application web destinée aux lycéens, en reliant les modules pédagogiques annoncés au premier semestre : transformation des contenus scolaires en fiches et flashcards, révision par répétition espacée (SM-2), suivi de progression, et intégration d’une couche IA locale respectueuse des données.

**Méthodologie.** Poursuite de la démarche itérative engagée en S3 (squelette → muscles → cerveau) : consolidation du prototype Next.js, intégration du moteur IA (Ollama avec repli démo), développement du module Pronote simulé, tests de bout en bout pour la soutenance, documentation et rapport final.

**Résultats clés.** Application **opérationnelle en démonstration** (`http://localhost:3000`) : chaîne complète *Pronote (démo) → fiche IA → édition → conversion flashcards → révision SRS → statistiques/badges* ; exports PDF, CSV et Anki ; modes QCM et examen ; édition manuelle des sorties IA ; PWA et parcours guidé ; compte démo `demo@octolearn.fr`.

**Conclusions.** Le second semestre a permis de **connecter les modules** que le rapport S3 décrivait comme « prêts à recevoir » l’IA. Le périmètre a été ajusté (architecture monolithique Next.js + SQLite pour la soutenance, plutôt que micro-services PostgreSQL/Docker en production) afin de livrer un produit démontrable et stable. Les perspectives portent sur le fine-tuning LoRA, l’API Pronote réelle et le déploiement institutionnel.

---

## 3. TABLE DES MATIÈRES

1. Page de garde  
2. Résumé  
3. Table des matières  
4. Introduction  
5. État de l’art  
6. Méthodologie  
7. Développement et implémentation  
8. Résultats et argumentation  
9. Conclusion  
10. Références  
11. Annexes  
12. Remerciements  

---

## 4. INTRODUCTION

### 4.1 Contexte et motivation

Le paysage éducatif français est marqué par une **fragmentation des outils** : ENT Pronote pour l’administration et les devoirs, documents PDF ou cahiers pour les cours, applications tierces (Quizlet, Anki) pour mémoriser. Les sciences cognitives montrent pourtant que le **rappel actif** et la **répétition espacée** sont bien plus efficaces que la relecture passive — mais créer manuellement des flashcards demande un temps que les élèves n’ont pas.

Parallèlement, l’**IA générative** offre une automatisation inédite, freinée par les coûts d’API cloud et les questions de **souveraineté des données** (RGPD, mineurs).

**Octo Learn** vise à répondre à cette double problématique : un écosystème de révision **souverain**, capable de transformer les supports de cours en outils interactifs optimisés pour la mémorisation, sans dépendre des géants du cloud.

### 4.2 Lien avec le rapport S3 (premier semestre)

Le rapport intermédiaire (équipe 24H, 2025-2026) documentait :

- la **conduite de projet** (approche agile, Gantt en 4 phases, 280 h estimées) ;
- une **architecture cible** en trois piliers (Frontend, Core API PostgreSQL, Worker IA) ;
- un **pipeline IA** (PDF → OCR → modèle fine-tuné Mistral/LoRA → JSON question/réponse) ;
- un **MCD** incluant Users, Schools, Classes, Decks, Cards avec champs SM-2 ;
- la livraison du **socle de gestion** type Pronote, avec la « tuyauterie » prête pour les modules IA.

**Ce rapport final** présente la **phase d’intégration et de recette** (phase 4 du planning initial) : branchement effectif des fonctionnalités élève (fiches, flashcards, SRS, stats) et démonstration bout en bout.

### 4.3 Problématique

**Comment finaliser un prototype web cohérent, démontrable en soutenance PST, qui relie les usages scolaires (Pronote), la génération IA de supports et la répétition espacée, tout en permettant la correction des erreurs de l’IA et le respect des principes de confidentialité ?**

### 4.4 Objectifs du projet (fin S3)

| Objectif | État à la fin S3 |
|----------|------------------|
| O1 — Socle de gestion / hub | Atteint (rapport S3) + module Pronote **simulé** pour la démo |
| O2 — Génération IA de fiches et cartes | Atteint via **Ollama** (+ données de repli si indisponible) |
| O3 — Flashcards et SRS (SM-2) | Atteint : révision, échéances, logs |
| O4 — Suivi et motivation | Atteint : stats, objectif hebdo, badges, graphique 7 jours |
| O5 — Qualité et confiance (human-in-the-loop) | Atteint : édition fiches et cartes, preview avant conversion |
| O6 — Soutenance | Atteint : compte démo, page À propos, parcours guidé, build OK |

### 4.5 Structure du rapport

Les chapitres 5 à 9 détaillent l’état de l’art, la méthodologie (dont le Gantt), l’implémentation réelle, les résultats comparés aux objectifs, et la conclusion. Les annexes et la partie individualisée complètent le dossier exigé par la grille ESIEA 2026.

---

## 5. ÉTAT DE L’ART

### 5.1 Solutions existantes

- **Pronote** : référence ENT en France ; pas de flashcards ni SRS intégrés ; pas d’API publique pour projets étudiants.
- **Anki / Quizlet** : excellents pour la mémorisation ; déconnectés de Pronote et sans génération de fiches complètes depuis l’ENT.
- **IA cloud** (ChatGPT, etc.) : puissantes mais hors cadre RGPD scolaire sans hébergement maîtrisé.

### 5.2 Concepts mobilisés

| Concept | Application dans Octo Learn |
|---------|----------------------------|
| Courbe de l’oubli (Ebbinghaus) | Révision aux moments opportuns (SM-2) |
| Rappel actif (Dunlosky et al., 2013) | Format question / réponse des cartes |
| Répétition espacée (SuperMemo SM-2) | Champs `interval`, `repetition`, `easeFactor`, `nextReviewDate` |
| Gamification (Duolingo, Quizlet) | Badges, streak, objectif hebdomadaire |
| IA locale / souveraine | Ollama sur machine de démo |
| Clean Architecture (R. C. Martin) | Séparation actions serveur / composants UI / services métier |

### 5.3 Positionnement

Octo Learn combine **centralisation du parcours élève**, **IA locale** et **contrôle humain** sur les contenus générés — différentiateur par rapport à une simple « surcouche ChatGPT ».

---

## 6. MÉTHODOLOGIE

### 6.1 Démarche et structuration

Comme en S3, j’ai maintenu une approche **itérativ par briques fonctionnelles** (et non « tout d’un coup ») :

1. **Squelette** — Authentification, Prisma, schéma de données, layout  
2. **Muscles** — Fiches, decks, cartes, pages métier  
3. **Cerveau** — IA (Ollama), Pronote simulé, conversion fiche → cartes  
4. **Recette** — SRS avancé, stats, QCM/examen, édition IA, PWA, polish soutenance  

Avant chaque lot, recherche documentaire (Next.js, Prisma, Ollama, SM-2) pour valider la faisabilité sur **matériel personnel** (contrainte déjà identifiée en S3).

### 6.2 Organisation du projet

**Contexte équipe :** le PST est porté en **autonomie** par **HAMADI Adam** (équipe 24H). Le mentor **DAOUDI Abdelrhani** assure le suivi (comptes rendus en annexe — à joindre signés).

**Outils (identiques au S3, enrichis en S2) :**

| Outil | Usage |
|-------|--------|
| **Git / GitHub** | Versionnement (`flashmaster` / Octo Learn) |
| **Trello** | Kanban (À faire / En cours / Terminé) |
| **Google Drive** | Assets, rapports, captures |
| **Cursor / VS Code** | Développement |
| **Prisma Studio** | Inspection base SQLite |

*Note :* le rapport S3 mentionnait des dépôts séparés (`octolearn-backend`, `octolearn-frontend`, `octolearn-ai`). En S2, le prototype de soutenance est consolidé dans un **monorepo Next.js** pour réduire la complexité de déploiement en démo.

### 6.3 Planification (diagramme de Gantt)

Planning initial (rapport S3) et réalisation :

| Phase | Période prévue | Contenu prévu | Réalisation fin S3 |
|-------|----------------|---------------|---------------------|
| **1** | Sept. – Oct. 2025 | Plateforme mère (back-office, classes) | Socle web et auth (S3) |
| **2** | Nov. – Déc. 2025 | Conception, MCD, design | MCD, mascotte, rapport intermédiaire |
| **3** | Jan. – Fév. 2026 | Module IA & flashcards | Ollama, fiches, decks, SRS |
| **4** | Mars – Mai 2026 | Intégration, tests, rapport | Pronote démo, stats, édition IA, exports, recette |

**Charge globale (inchangée) :** **280 heures** (estimation S3), réparties ainsi :

| Poste | Heures |
|-------|--------|
| Conception & design | 40 h |
| Développement plateforme (front + back intégrés) | 90 h |
| R&D IA (formation + intégration Ollama / prompts) | 100 h |
| Gestion de projet, réunions mentor, rédaction | 50 h |

*[Insérer ici le diagramme de Gantt mis à jour sous forme d’image — annexe]*

### 6.4 Justification des choix techniques (évolution S3 → S2)

| Choix S3 (cible) | Choix prototype final (S2) | Justification |
|------------------|----------------------------|---------------|
| PostgreSQL + API REST séparée | **SQLite + Prisma + Server Actions** | Déploiement démo en une commande, zéro infra |
| Worker IA dédié + LoRA Mistral | **Ollama** (inférence locale) + fallback démo | Délai et matériel : inférence immédiate sans entraînement 100 h supplémentaires |
| Micro-services Docker | **Monolithe Next.js 15** | Stabilité soutenance, un seul `npm run dev` |
| Validation professeur | **Édition élève** (fiches + cartes + preview) | Human-in-the-loop adapté au prototype |

L’architecture **modulaire logique** (actions, services, composants) est conservée pour permettre une migration future vers l’architecture Hub API du S3.

---

## 7. DÉVELOPPEMENT ET IMPLÉMENTATION

### 7.1 Architecture du prototype livré

```
[Navigateur]
    ↓
[Next.js 15 — App Router]
    ├── Pages (UI React 19)
    ├── Server Actions (auth, decks, fiches, Pronote, IA)
    └── Services (srs.ts, stats.ts, demo-ai.ts)
            ↓
    [Prisma ORM] → [SQLite]
            ↓
    [Ollama] (optionnel) — génération JSON fiches/cartes
```

**Modèles principaux :** `User`, `Deck`, `Card`, `RevisionSheet`, `ReviewLog`, `PronoteItem`, `UserBadge`.

### 7.2 Fonctionnalités livrées (semestre 2)

**Authentification** — Sessions cookie signées, mots de passe PBKDF2-SHA512.

**Module Pronote (simulation)** — Connexion ENT démo, synchronisation devoirs/cours fictifs, boutons « Fiche », « Fiche IA », « Flashcards ».

**Fiches de révision** — Génération IA (Markdown), export PDF, **modification complète** du texte et des métadonnées.

**OCTO Cards (flashcards)** — Création manuelle ou IA ; **prévisualisation éditable** avant création du deck ; modification/suppression par carte.

**Répétition espacée** — Algorithme **SM-2** ; modes révision, réponse tapée, indice.

**Entraînement** — Mode **QCM** et mode **examen** chronométré.

**Statistiques** — Série (streak), révisions jour/semaine, taux de réussite, graphique 7 jours, **objectif hebdomadaire**, **badges**.

**Exports** — PDF (fiches), CSV et Anki (decks).

**UX / soutenance** — PWA, préférences visuelles, parcours guidé, page `/a-propos`, compte démo documenté.

### 7.3 Pipeline IA (réalisation vs. cible S3)

| Étape (S3) | Réalisation S2 |
|------------|----------------|
| PDF → OCR | Saisie / collage texte + contenu Pronote démo |
| Fine-tuning LoRA Mistral | **Prompt engineering** + Ollama (schéma JSON structuré) |
| Sortie JSON Q/R | Implémentée (`front` / `back` / `hint`) |
| Repli si échec | `demo-ai.ts` + jeux de données SVT en seed |

Le fine-tuning LoRA reste une **perspective** (faisabilité démontrée en R&D S3, non requis pour la soutenance du prototype).

### 7.4 Risques, difficultés et solutions

| Risque / difficulté | Impact | Solution |
|---------------------|--------|----------|
| **Surcharge solo (MVP)** | Retard fonctionnalités | Priorisation : flashcards + fiche + SRS avant agenda complet |
| **Coût / puissance IA** | Modèle 70B impossible en local | Ollama + modèles légers ; quantization (vision S3) ; fallback démo |
| **Hallucinations IA** | Contenu faux | **Édition manuelle** + preview avant publication |
| **Sécurité / RGPD** | Données élèves | Auth locale, SQLite projet, pas d’envoi cloud obligatoire ; texte cours seul vers Ollama local |
| **Pas d’API Pronote** | Pas d’import réel | Module **simulation** réaliste pour la démo |
| **Conflits serveur Next** | Page blanche | Un seul processus dev, purge cache `.next` |
| **Context switching** (front / IA) | Fatigue, erreurs | Lots thématiques par semaine ; structure de dossiers stricte |

### 7.5 Contribution individuelle — HAMADI Adam

**Rôle :** Chef de projet et développeur Full-Stack / IA (projet solo, équipe 24H).

**Domaines traités :**

- Développement web avancé (Next.js 15, React 19, TypeScript)  
- Base de données et ORM (Prisma, SQLite)  
- Intégration IA (Ollama, prompts JSON, couche de repli)  
- Algorithmes SRS (SM-2) et statistiques d’apprentissage  
- UX/UI (identité Octo Learn, parcours guidé, page d’accueil vidéo)  
- Module Pronote simulé et préparation soutenance  

**Difficultés rencontrées :**

- **Context switching** entre interface (CSS/React) et logique IA — géré par découpage hebdomadaire des tâches.  
- **Fiabilité IA** : erreurs de contenu — résolues par l’édition systématique et le mode démo.  
- **Écart architecture S3 / prototype S2** : arbitrage conscient en faveur d’un livrable démontrable.  

**Enseignements :**

- L’**architecture et le modèle de données** priment sur le volume de code : le MCD SM-2 pensé en S3 a facilité l’intégration SRS.  
- En IA appliquée, la majeure partie du travail est la **préparation des entrées** (prompts, fallbacks), pas seulement le modèle.  
- **Rigueur d’auto-gestion** et respect des jalons (Gantt, CR mentor) indispensables en projet solo.  

**Charge de travail associée :** **280 heures** (répartition identique au rapport S3 : 40 h conception, 90 h dev plateforme, 100 h R&D IA, 50 h gestion/rédaction).

---

## 8. RÉSULTATS ET ARGUMENTATION

### 8.1 Résultats obtenus

Le prototype **Octo Learn** répond au fil de démo suivant, validé manuellement :

1. Connexion `demo@octolearn.fr` / `demo12345`  
2. Accueil → navigation vers **Pronote**  
3. Génération d’une **fiche** depuis un devoir/cours  
4. **Modification** de la fiche → export **PDF**  
5. **Conversion** en flashcards avec édition de la preview  
6. **Révision SRS** (cartes dues mises à jour)  
7. Consultation **statistiques** et badges  
8. **Export** CSV / Anki  

Le build production (`npm run build`) compile sans erreur TypeScript.

### 8.2 Comparaison avec les objectifs et le rapport S3

| Engagement S3 | Bilan fin S3 |
|---------------|--------------|
| Hub prêt pour modules IA | **Modules connectés** dans le monorepo |
| Plateforme type Pronote | **Simulation Pronote** + parcours élève complet |
| Pipeline IA JSON | **Ollama + prompts** (LoRA en perspective) |
| SM-2 sur les cartes | **Implémenté et testé** |
| Human-in-the-loop | **Édition élève** (fiches + cartes) |

### 8.3 Limites assumées

- Pas de connexion **réelle** à Pronote (Index Éducation).  
- Pas de fine-tuning **LoRA** en production dans ce livrable.  
- Déploiement **local** (pas de VPS/Docker en production pour la soutenance).  
- Back-office administrateur multi-établissements : hors périmètre MVP S2.  

### 8.4 Perspectives

- Reprise de l’architecture **Hub API** (PostgreSQL, services séparés) pour un pilote lycée.  
- **Fine-tuning LoRA** sur corpus de cours validés par enseignants.  
- **API ENT** ou import fichiers officiels.  
- Application mobile et **collaboration** en classe.  
- Évaluation utilisateur (test A/B rappel actif vs. relecture).  

---

## 9. CONCLUSION

Le PST **Octo Learn** a franchi l’étape annoncée en fin de premier semestre : passer d’un **socle technique prêt** à un **écosystème démontrable** où l’IA, les fiches, les flashcards, la répétition espacée et le suivi de progression forment un parcours unique pour l’élève.

Les objectifs pédagogiques (mémorisation efficace, souveraineté des données, correction des erreurs IA) et techniques (SRS, génération de contenu, démo stable) sont atteints dans le cadre d’un **MVP volontairement ciblé**, cohérent avec les contraintes d’un projet solo de 280 heures.

Ce travail pose des **fondations solides** pour une évolution vers l’architecture distribuée et le modèle fine-tuné décrits dans le rapport intermédiaire — sans remettre en cause la viabilité déjà prouvée du prototype actuel.

---

## 10. RÉFÉRENCES

**Pédagogie & cognition**

1. Ebbinghaus, H. (1885). *Über das Gedächtnis* — courbe de l’oubli.  
2. Dunlosky, J. et al. (2013). *Improving Students’ Learning with Effective Learning Techniques*.  
3. Wozniak, P. — Algorithme SM-2, SuperMemo. https://www.supermemo.com  

**Architecture & développement**

4. Martin, R. C. *Clean Architecture*.  
5. Documentation React — https://react.dev  
6. Documentation Next.js 15 — https://nextjs.org/docs  
7. Documentation Prisma — https://www.prisma.io/docs  

**Intelligence artificielle**

8. Vaswani, A. et al. (2017). *Attention Is All You Need*.  
9. Hu, E. J. et al. (2021). *LoRA: Low-Rank Adaptation of Large Language Models*.  
10. Hugging Face — https://huggingface.co/docs  
11. Ollama — https://ollama.com  

**Marché & réglementation**

12. Index Éducation — Pronote. https://www.index-education.com  
13. Règlement (UE) 2016/679 (RGPD).  

**Inspiration UX**

14. Duolingo, Quizlet — mécanismes de gamification (analyse comparative, rapport S3).

---

## 11. ANNEXES

- **Annexe A** — Captures d’écran (accueil, Pronote, fiche, deck, révision, statistiques)  
- **Annexe B** — Schéma Prisma / MCD (Cards avec attributs SM-2)  
- **Annexe C** — Guide d’installation : `npm install` → `npx prisma db push` → `npm run db:seed` → `npm run dev`  
- **Annexe D** — **Comptes rendus de réunion avec M. DAOUDI Abdelrhani** *(obligatoire — documents signés)*  
- **Annexe E** — Diagramme de Gantt 2025-2026  
- **Annexe F** — Extraits de code commentés (optionnel)  
- **Annexe G** — Rapport intermédiaire S3 (référence)  

---

## 12. REMERCIEMENTS

Je remercie **M. DAOUDI Abdelrhani**, mentor du projet, pour son accompagnement, ses retours lors des réunions de suivi et la validation des orientations techniques et pédagogiques.

Je remercie l’**ESIEA** et l’équipe pédagogique du **PST 2A — Classe 24** pour l’encadrement de ce projet sur l’année 2025-2026.

---

*Rapport rédigé par HAMADI Adam — Équipe 24H — à personnaliser avant remise : date exacte, captures, CR mentor signés, Gantt en image.*
