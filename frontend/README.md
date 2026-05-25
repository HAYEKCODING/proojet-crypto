# 🎨 Frontend — Crypto E-Learning (Angular 18)

## Stack
**Angular 18** · Standalone Components · Signals · SCSS · JWT

---

## Démarrage local

```bash
# Installer les dépendances
npm install

# Démarrer le serveur de développement
npm start
# → http://localhost:4200

# Build production
npm run build:prod
# → dist/crypto-elearning/browser/
```

---

## Structure des dossiers

```
src/app/
├── core/
│   ├── guards/
│   │   └── auth.guard.ts          authGuard · adminGuard · guestGuard
│   ├── interceptors/
│   │   └── jwt.interceptor.ts     Injection automatique du Bearer token + refresh
│   ├── services/
│   │   ├── auth.service.ts        Login · Register · Logout · Signals
│   │   └── api.service.ts         Tous les appels HTTP
│   └── models/
│       └── index.ts               Interfaces TypeScript (User, Course, Enrollment...)
│
├── shared/
│   └── components/
│       ├── navbar/                Navbar fixe responsive avec menu utilisateur
│       ├── footer/                Footer avec liens et disclaimer
│       └── course-card/           Carte de formation réutilisable
│
├── features/
│   ├── public/
│   │   ├── home/                  Hero · Stats · Formateur · Formations phares
│   │   ├── course-list/           Catalogue paginé avec filtres
│   │   ├── course-detail/         Détail + Curriculum + Sidebar achat
│   │   └── contact/               Formulaire + FAQ
│   │
│   ├── auth/
│   │   ├── login/                 Formulaire connexion + refresh auto
│   │   └── register/              Inscription + force du mot de passe
│   │
│   ├── student/
│   │   ├── dashboard/             Stats · Continuer · Toutes les formations
│   │   ├── my-courses/            Liste des formations achetées
│   │   ├── lesson-view/           Lecteur vidéo + sidebar curriculum + progress
│   │   └── profile/               Modifier profil
│   │
│   └── admin/
│       ├── dashboard/             Stats · Table formations · Publier/Supprimer
│       ├── course-form/           Créer/Modifier formation + modules + leçons
│       ├── user-list/             Liste et gestion des utilisateurs
│       └── upload-manager/        Upload vidéo (drag&drop) + PDF
│
├── app.routes.ts                  Lazy loading · Guards par route
├── app.config.ts                  Providers (router, http, animations)
└── app.component.ts               Shell : navbar + router-outlet + footer
```

---

## Design System — Noir / Or

| Token CSS             | Valeur                      | Usage                      |
|-----------------------|-----------------------------|----------------------------|
| `--gold`              | `#C9A84C`                   | Accents, prix, CTA         |
| `--gold-light`        | `#E8C97A`                   | Hover états                |
| `--obsidian`          | `#0A0A0A`                   | Background principal       |
| `--surface`           | `#141414`                   | Cards                      |
| `--border`            | `rgba(201,168,76,0.15)`     | Bordures subtiles          |
| `--font-display`      | Cormorant Garamond          | Titres, prix               |
| `--font-body`         | DM Sans                     | Corps de texte             |
| `--font-mono`         | DM Mono                     | Labels, badges, code       |

---

## Sécurité vidéos côté frontend

```
1. La leçon ne contient JAMAIS l'URL de la vidéo
2. Appel GET /api/courses/lessons/{id}/video → Signed URL temporaire
3. La vidéo est chargée via l'URL signée (expire en 30 min)
4. controlsList="nodownload" empêche le téléchargement natif
5. disablePictureInPicture désactive le Picture-in-Picture
6. -webkit-user-select: none bloque la sélection/clic droit
```

---

## Variables d'environnement

```typescript
// src/environments/environment.prod.ts
export const environment = {
  production: true,
  apiUrl: 'https://VOTRE-BACKEND.render.com/api',
  stripePublicKey: 'pk_live_...'
};
```

---

## Déploiement Vercel

```bash
# Installer Vercel CLI
npm i -g vercel

# Build et déploiement
npm run build:prod
vercel --prod

# Le fichier vercel.json gère les redirects SPA
```

## Déploiement Netlify

```bash
# Via drag & drop : glissez dist/crypto-elearning/browser/ sur netlify.com
# Ou via CLI :
npm install -g netlify-cli
netlify deploy --prod --dir=dist/crypto-elearning/browser
```

---

## Routes disponibles

| Route                           | Composant               | Accès    |
|---------------------------------|-------------------------|----------|
| `/`                             | HomeComponent           | Public   |
| `/formations`                   | CourseListComponent     | Public   |
| `/formations/:id`               | CourseDetailComponent   | Public   |
| `/contact`                      | ContactComponent        | Public   |
| `/login`                        | LoginComponent          | Guest    |
| `/register`                     | RegisterComponent       | Guest    |
| `/student`                      | StudentDashboardComponent | Auth   |
| `/student/mes-formations`       | MyCoursesComponent      | Auth     |
| `/student/lecon/:lessonId`      | LessonViewComponent     | Auth     |
| `/student/profil`               | ProfileComponent        | Auth     |
| `/admin`                        | AdminDashboardComponent | Admin    |
| `/admin/formations/creer`       | CourseFormComponent     | Admin    |
| `/admin/formations/:id/modifier`| CourseFormComponent     | Admin    |
| `/admin/utilisateurs`           | UserListComponent       | Admin    |
| `/admin/upload/:lessonId`       | UploadManagerComponent  | Admin    |

---

## Compte admin par défaut (après démarrage backend)

```
Email    : admin@cryptoelearning.com
Password : Admin1234!
```
⚠️ À changer immédiatement via la variable `ADMIN_PASSWORD` en production.
