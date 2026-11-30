# Plan de Développement et Gestion de Projet : Frontend Angular (`gsb-front`)

Ce document détaille le planning, l'architecture et la méthodologie suivis pour le développement de l'interface web [gsb-front](https://github.com/remyHamed/gsb-front) en **Angular 22** (Standalone Components, TypeScript strict, Vitest), connectée à l'API Symfony [gsb](https://gsb-api-pyov.onrender.com).

> **Périmètre** : ce planning couvre la mise en place du socle technique (Docker multi-stage, CI, sécurité JWT), le layout persistant (`Shell`), ainsi que l'implémentation complète des écrans métier : gestion de l'équipe (`Employee`, `skills`, `weeklyHours`, disponibilités), gestion des semaines (`Week`), création des créneaux (`Shift`) et pilotage du planning (assignation manuelle avec contrôle d'éligibilité et génération/réinitialisation automatique).

## 1. Diagramme de Gantt (Planning prévisionnel)

```mermaid
gantt
    title Développement Frontend : Angular 22 & Docker
    dateFormat YYYY-MM-DD
    axisFormat %d/%m
    todayMarker stroke-width:2px,stroke:#e74c3c

    section 0. Fondation & DevOps
    Initialisation Angular 22 & Git SSH                  :done, f0_1, 2026-11-27, 1d
    Environnements dev/prod & CI Vitest                  :done, f0_2, 2026-11-27, 1d
    Docker multi-stage (Node dev / Nginx)                :done, f0_3, 2026-11-27, 1d

    section 1. Architecture & Sécurité (Core)
    Arborescence core/layouts/features/shared            :active, f1_1, 2026-11-30, 1d
    Modèles TypeScript (alignés contrats API)            :f1_2, after f1_1, 1d
    AuthService, JwtInterceptor & AuthGuard              :f1_3, after f1_2, 2d
    Gestion globale des erreurs HTTP (401/409/422)       :f1_4, after f1_3, 1d

    section 2. Layout & Navigation (Shell)
    MainLayout (Sidebar fixe + Topbar)                   :f2_1, after f1_4, 2d
    Page Connexion (/login) & Inscription                :f2_2, after f2_1, 2d
    Composants partagés (WeekSelector, Badges)           :f2_3, after f2_2, 2d

    section 3. Module Équipe & Compétences
    Liste & filtres employés (actifs/tous)               :f3_1, after f2_3, 2d
    Création & édition employé (skills, quotas)          :f3_2, after f3_1, 3d
    Gestion disponibilités (availableSlots, exclusions) :f3_3, after f3_2, 2d
    Activation/Désactivation & suppression               :f3_4, after f3_3, 1d

    section 4. Module Semaines & Créneaux
    Sélecteur & création de Week (ISO-8601)              :f4_1, after f3_4, 2d
    Grille hebdomadaire 7 jours (/planning)              :f4_2, after f4_1, 3d
    CRUD Shift (modale/drawer + règles 2/j, 14/sem)      :f4_3, after f4_2, 2d

    section 5. Assignation & Génération Auto
    Panneau d'assignation (GET eligible-employees)       :f5_1, after f4_3, 2d
    Compteur d'heures temps réel par employé             :f5_2, after f5_1, 2d
    Génération & reset automatique du planning semaine  :f5_3, after f5_2, 2d

    section 6. Déploiement & Finitions
    Configuration CORS backend & Déploiement Render     :f6_1, after f5_3, 2d
    Tests E2E / couverture Vitest & README               :f6_2, after f6_1, 2d
```
