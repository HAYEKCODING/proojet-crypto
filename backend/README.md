# 🚀 Backend — Crypto E-Learning

## Stack
- **Java 21** · **Spring Boot 3.3** · **PostgreSQL** · **JWT** · **Cloudflare R2**

---

## Variables d'environnement requises

```env
# Base de données
DATABASE_URL=jdbc:postgresql://HOST:5432/crypto_elearning
DATABASE_USERNAME=postgres
DATABASE_PASSWORD=motdepasse_securise

# JWT
JWT_SECRET=votre-secret-minimum-64-caracteres-pour-hs256-securite-maximale

# Stockage R2 / S3
R2_ENDPOINT=https://ACCOUNT_ID.r2.cloudflarestorage.com
R2_ACCESS_KEY=votre_access_key
R2_SECRET_KEY=votre_secret_key
R2_BUCKET_NAME=crypto-elearning

# Admin par défaut (premier démarrage)
ADMIN_EMAIL=admin@votresite.com
ADMIN_PASSWORD=MotDePasseForte123!

# CORS (URL de votre frontend)
CORS_ORIGINS=https://votre-frontend.vercel.app

# Mail (optionnel)
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=votre@gmail.com
MAIL_PASSWORD=app_password

# Stripe (optionnel — activer quand prêt)
# STRIPE_SECRET_KEY=sk_live_...
# STRIPE_WEBHOOK_SECRET=whsec_...
```

---

## Démarrage local

```bash
# 1. PostgreSQL local (Docker)
docker run -d \
  --name pg-crypto \
  -e POSTGRES_DB=crypto_elearning \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -p 5432:5432 \
  postgres:16-alpine

# 2. Lancer le backend
./mvnw spring-boot:run \
  -Dspring-boot.run.jvmArguments="-DDATABASE_URL=jdbc:postgresql://localhost:5432/crypto_elearning -DDATABASE_USERNAME=postgres -DDATABASE_PASSWORD=postgres -DJWT_SECRET=dev-secret-minimum-64-chars-aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
```

---

## Déploiement sur Render

1. Créer un **Web Service** sur [render.com](https://render.com)
2. Connecter votre dépôt GitHub
3. Build Command : `./mvnw clean package -DskipTests`
4. Start Command : `java -jar target/crypto-elearning-backend-1.0.0.jar`
5. Ajouter toutes les variables d'environnement ci-dessus
6. Créer une base PostgreSQL Render et copier l'URL dans `DATABASE_URL`

---

## Déploiement sur Railway

```bash
# Installer Railway CLI
npm install -g @railway/cli

# Login et déploiement
railway login
railway init
railway up

# Ajouter PostgreSQL
railway add --plugin postgresql

# Variables d'env
railway variables set JWT_SECRET=xxx R2_ACCESS_KEY=xxx ...
```

---

## Endpoints principaux

| Méthode | Endpoint | Accès |
|---------|----------|-------|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| POST | `/api/auth/refresh` | Public |
| GET | `/api/courses` | Public |
| GET | `/api/courses/{id}` | Public |
| GET | `/api/courses/lessons/{lessonId}/video` | STUDENT/ADMIN |
| POST | `/api/enrollments` | STUDENT/ADMIN |
| GET | `/api/enrollments/me` | STUDENT/ADMIN |
| PUT | `/api/progress/lessons/{id}` | STUDENT/ADMIN |
| GET | `/api/progress/courses/{id}` | STUDENT/ADMIN |
| POST | `/api/admin/courses` | ADMIN |
| PUT | `/api/admin/courses/{id}` | ADMIN |
| DELETE | `/api/admin/courses/{id}` | ADMIN |
| POST | `/api/admin/courses/{id}/modules` | ADMIN |
| POST | `/api/admin/modules/{id}/lessons` | ADMIN |
| POST | `/api/upload/video/{lessonId}` | ADMIN |
| POST | `/api/upload/document` | ADMIN |
| POST | `/api/upload/image/{courseId}` | ADMIN |
| GET | `/api/admin/users` | ADMIN |
| GET | `/api/admin/stats` | ADMIN |

---

## Sécurité vidéos — Architecture

```
ADMIN uploade → S3/R2 (bucket PRIVÉ)
                    ↓ clé stockée en DB (video_key)

STUDENT demande leçon → Backend vérifie inscription
                    ↓ génère Signed URL (15-30 min)
                    ↓ retourne l'URL temporaire
STUDENT visionne via URL temporaire (expire automatiquement)
```

**Règles critiques :**
- Le bucket R2/S3 est toujours **privé** (aucune URL publique)
- Les `video_key` ne sont jamais renvoyées au frontend
- Les Signed URLs expirent en **30 minutes**
- Vérification d'inscription avant chaque génération de Signed URL
- Rate limiting recommandé sur `/api/courses/lessons/*/video`

---

## Structure des packages

```
com.cryptoelearning/
├── config/          SecurityConfig, StorageConfig, DataInitializer
├── controller/      AuthController, CourseController, AdminController...
├── service/         AuthService, CourseService, StorageService...
├── repository/      UserRepository, CourseRepository...
├── entity/          User, Course, Module, Lesson, Enrollment...
├── dto/
│   ├── request/     AuthRequests, CourseRequests
│   └── response/    Responses (AuthResponse, CourseResponse...)
├── security/        JwtTokenProvider, JwtAuthFilter, UserDetailsServiceImpl
└── exception/       ApiException, GlobalExceptionHandler
```
