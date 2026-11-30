# Plan de Développement et Gestion de Projet : Frontend Angular (`gsb-front`)

Ce document détaille le planning, l'architecture et la méthodologie suivis pour le développement de l'interface web [gsb-front](https://github.com/remyHamed/gsb-front) en **Angular 22** (Standalone Components, TypeScript strict, Vitest), connectée à l'API Symfony [gsb](https://gsb-api-pyov.onrender.com).

> **Périmètre** : ce planning couvre la mise en place du socle technique (Docker multi-stage, CI, sécurité JWT), le layout persistant (`Shell`), ainsi que l'implémentation complète des écrans métier : gestion de l'équipe (`Employee`, `skills`, `weeklyHours`, disponibilités), gestion des semaines (`Week`), création des créneaux (`Shift`) et pilotage du planning (assignation manuelle avec contrôle d'éligibilité et génération/réinitialisation automatique).

## 0. Tableau de Bord & Progression Globale (TODO)

| Phase | Périmètre | Statut | Progression | Prochaine action concrète |
| :--- | :--- | :--- | :--- | :--- |
| **Phase 0** | **Fondation & DevOps** (Angular 22, SSH, CI Vitest, Docker multi-stage) | Terminé | `4 / 4` (100 %) | — |
| **Phase 1** | **Architecture & Sécurité** (`core/`, modèles TS, `AuthService`, JWT) | En cours | `1 / 6` (17 %) | Créer les dossiers `core/layouts/features/shared` et les modèles TS |
| **Phase 2** | **Layout & Navigation** (`MainLayout` sidebar, `/login`, composants partagés) | À faire | `0 / 3` (0 %) | Démarrer après validation CI de la Phase 1 |
| **Phase 3** | **Module Équipe & Compétences** (`/employees`, `skills`, `weeklyHours`, dispos) | À faire | `0 / 5` (0 %) | — |
| **Phase 4** | **Module Semaines & Créneaux** (`Week` ISO-8601, grille `/planning`, `Shift`) | À faire | `0 / 4` (0 %) | — |
| **Phase 5** | **Assignation & Génération Auto** (`eligible-employees`, heures temps réel, auto-gen) | À faire | `0 / 4` (0 %) | — |
| **Phase 6** | **Déploiement & Finitions** (CORS backend, Render prod, README) | À faire | `0 / 3` (0 %) | — |

### Prochaines actions immédiates (Sprint courant — Phase 1 TDD)
- [ ] **P1.1** Créer l'arborescence (`core/`, `layouts/`, `features/`, `shared/`) et les modèles TypeScript (`auth.model.ts`, `employee.model.ts`, `planning.model.ts`).
- [ ] **P1.2** Configurer `provideHttpClient(withFetch(), withInterceptors([...]))` dans `src/app/app.config.ts`.
- [ ] **P1.3 [TDD]** Écrire `auth.spec.ts` (Red) puis implémenter `AuthService` avec Angular Signals (`login`, `register`, `logout`, `currentUser`, `isAuthenticated`) (Green).
- [ ] **P1.4 [TDD]** Écrire `jwt.interceptor.spec.ts` (Red) puis implémenter `jwtInterceptor` (injection `Bearer` + redirection sur `401`) (Green).
- [ ] **P1.5 [TDD]** Écrire `auth.guard.spec.ts` (Red) puis implémenter `authGuard` (Green).

---

## 1. Diagramme de Gantt (Planning prévisionnel)

```mermaid
gantt
    title Développement Frontend : Angular 22 & Docker
    dateFormat  YYYY-MM-DD
    axisFormat  %d/%m

    section 0. Fondation & DevOps
    Initialisation Angular 22 & Git SSH      :done, f0_1, 2026-11-27, 1d
    Environnements (dev/prod) & CI Vitest    :done, f0_2, 2026-11-27, 1d
    Docker multi-stage (Node dev / Nginx)    :done, f0_3, 2026-11-27, 1d

    section 1. Architecture & Sécurité (Core)
    Arborescence core/layouts/features/shared :active, f1_1, 2026-11-30, 1d
    Modèles TS (alignés contrats API)        :f1_2, after f1_1, 1d
    AuthService, JwtInterceptor & AuthGuard  :f1_3, after f1_2, 2d
    Gestion globale des erreurs HTTP (401/409/422) :f1_4, after f1_3, 1d

    section 2. Layout & Navigation (Shell)
    MainLayout (Sidebar fixe + Topbar)       :f2_1, after f1_4, 2d
    Page Connexion (/login) & Inscription    :f2_2, after f2_1, 2d
    Composants partagés (WeekSelector, Badges) :f2_3, after f2_2, 2d

    section 3. Module Équipe & Compétences
    Liste & filtres employés (actifs/tous)   :f3_1, after f2_3, 2d
    Création & édition employé (skills, quotas) :f3_2, after f3_1, 3d
    Gestion disponibilités (availableSlots, dates exclues) :f3_3, after f3_2, 2d
    Activation/Désactivation & suppression   :f3_4, after f3_3, 1d

    section 4. Module Semaines & Créneaux
    Sélecteur & création de Week (ISO-8601)  :f4_1, after f3_4, 2d
    Grille hebdomadaire 7 jours (/planning)  :f4_2, after f4_1, 3d
    CRUD Shift (modale/drawer + règles 2/j, 14/sem) :f4_3, after f4_2, 2d

    section 5. Assignation & Génération Auto
    Panneau d'assignation (GET eligible-employees) :f5_1, after f4_3, 2d
    Compteur d'heures temps réel par employé :f5_2, after f5_1, 2d
    Génération & reset auto du planning semaine :f5_3, after f5_2, 2d

    section 6. Déploiement & Finitions
    Configuration CORS backend & Déploiement Render :f6_1, after f5_3, 2d
    Tests E2E / couverture Vitest & README   :f6_2, after f6_1, 2d
```

---

## 2. Architecture Logicielle & Arborescence

Le projet adopte une architecture modulaire orientée domaines (`features/`) avec séparation stricte des responsabilités techniques (`core/`), de la mise en page (`layouts/`) et des composants réutilisables sans état métier (`shared/`).

```text
src/app/
├── core/                         # Singletons, sécurité, contrats et services HTTP
│   ├── auth/                     # AuthService (Signals), authGuard, jwtInterceptor
│   ├── interceptors/             # errorInterceptor (normalisation 401/409/422)
│   ├── models/                   # Interfaces TS strictes (auth, employee, planning)
│   └── services/                 # EmployeeApiService, WeekApiService, ShiftApiService
├── layouts/                      # Coquilles de navigation
│   └── main-layout/              # Sidebar fixe, Topbar utilisateur, <router-outlet />
├── features/                     # Écrans métier chargés en lazy-loading
│   ├── auth/                     # Pages /login et /register
│   ├── employees/                # CRUD équipe, compétences, quotas, disponibilités
│   └── planning/                 # Grille hebdomadaire, créneaux, assignation & auto-gen
└── shared/                       # Composants UI purs (WeekSelector, StatusBadge, Modal)
```

---

## 3. Contrats d'API & Modèles TypeScript (`core/models/`)

Tous les identifiants issus de l'API Symfony sont des **UUID (`string`)**, et les dates/créneaux respectent le format **ISO-8601**.

| Modèle (`src/app/core/models/`) | Endpoints API associés | Champs critiques & Contraintes métier |
| :--- | :--- | :--- |
| **`auth.model.ts`** | `POST /auth/login`<br>`POST /auth/register`<br>`GET /auth/me` | `LoginRequest`, `AuthResponse { token: string }`, `UserProfile { id: string, email: string, roles: string[] }` |
| **`employee.model.ts`** | `GET/POST /employees`<br>`PATCH/DELETE /employees/{id}` | `id: string`, `accountId: string` (UUID), `skills: string[]`, `weeklyHours: number`, `availableSlots`, `isActive: boolean` |
| **`planning.model.ts`** | `GET/POST /weeks`<br>`GET/POST/PATCH/DELETE /shifts`<br>`POST /weeks/{id}/generate` | `Week { id: string, startDate: string, endDate: string }`, `Shift { id: string, date: string, startTime: string, endTime: string, requiredSkill: string, employeeId: string \| null }` |

---

## 4. Méthodologie TDD, Qualité & CI/CD

Chaque service et composant critique suit un cycle strict **Red → Green → Refactor** exécuté avec **Vitest** :

1. **Red :** Écriture du test unitaire dans `*.spec.ts` (ex. `auth.spec.ts` avec `HttpTestingController`) décrivant le contrat attendu avant toute implémentation.
2. **Green :** Implémentation minimale dans le service (gestion d'état réactive via **Angular Signals** `signal()`, `computed()`) jusqu'à validation du test.
3. **Refactor :** Typage strict (`strict: true`, zéro `any`), extraction des helpers et vérification du linter.
4. **Pipeline CI (GitHub Actions) :** Exécution automatique de `npm run lint`, `npm test -- --watch=false` et `npm run build` à chaque `push` / Pull Request.

---

## 5. Matrice des Risques & Points de Vigilance

| Risque identifié | Impact | Mesure de mitigation |
| :--- | :--- | :--- |
| **Blocage CORS en production** (`gsb-front` → `gsb-api`) | Appels HTTP rejetés par le navigateur | Configuration explicite de `nelmio_cors` dans le backend Symfony avant la Phase 6 |
| **Désynchronisation des contrats DTO** | Erreurs de désérialisation ou `422 Unprocessable Entity` | Alignement systématique des interfaces TS sur la spec OpenAPI (`/api/doc`) et tests HTTP mockés |
| **Conflits d'assignation de shifts** (`409 Conflict`) | Double affectation ou dépassement d'heures | Interrogation préalable de `GET /shifts/{id}/eligible-employees` et affichage des compteurs temps réel |