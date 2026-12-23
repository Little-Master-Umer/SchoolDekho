# System Architecture — SchoolDekho

SchoolDekho is architected as a **Modular Monolith** using the Next.js 14 App Router, TypeScript, Tailwind CSS, and Prisma ORM.

---

## 1. Architectural Philosophy & Layer Decoupling

A modular monolith was selected to maximize developer velocity, type safety, and transactional consistency while maintaining clean boundaries between the UI, business logic, validation, and data access layers.

```mermaid
flowchart TD
    subgraph UI_Layer ["Presentation Layer (app/* & components/*)"]
        LandingPage["app/page.tsx (Server Component)"]
        CatalogPage["app/schools/page.tsx (Server Component)"]
        CatalogClient["components/discovery/SchoolCatalog.tsx (Client Component)"]
        DossierPage["app/schools/[slug]/page.tsx (Server Component)"]
        RepPortal["app/school/application/page.tsx (Server Component)"]
        AdminQueue["app/admin/applications/page.tsx (Server Component)"]
        AdminDossier["app/admin/applications/[id]/page.tsx (Server Component)"]
    end

    subgraph Action_Layer ["Server Actions & Validation (app/actions/* & lib/validation/*)"]
        AppActions["app/actions/applicationActions.ts"]
        ZodSchemas["lib/validation/school.ts"]
    end

    subgraph Data_Layer ["Data Access Repositories (lib/repositories/*)"]
        SchoolRepo["lib/repositories/schoolRepository.ts"]
        AppRepo["lib/repositories/applicationRepository.ts"]
        AdminRepo["lib/repositories/adminRepository.ts"]
    end

    subgraph DB_Layer ["Database & ORM Layer"]
        PrismaClient["lib/prisma.ts (Singleton)"]
        SQLiteDB[("prisma/dev.db (SQLite)")]
    end

    LandingPage --> SchoolRepo
    CatalogPage --> SchoolRepo
    CatalogPage --> CatalogClient
    DossierPage --> SchoolRepo
    RepPortal --> AppRepo
    AdminQueue --> AdminRepo
    AdminDossier --> AdminRepo

    CatalogClient -.->|URL Filters| CatalogPage
    RepPortal -.->|Form Resubmit| AppActions
    AdminDossier -.->|Decision Dialog| AppActions

    AppActions --> ZodSchemas
    AppActions --> AppRepo
    AppActions --> AdminRepo

    SchoolRepo --> PrismaClient
    AppRepo --> PrismaClient
    AdminRepo --> PrismaClient

    PrismaClient --> SQLiteDB
```

---

## 2. Layer Responsibilities

### 1. Presentation Layer (`app/*`, `components/*`)
- **Server Components (Default)**: Next.js Server Components fetch data directly from typed repositories during SSR/ISR. They emit zero client-side JavaScript for data fetching and keep database queries on the server.
- **Client Components (`'use client'`)**: Restricted strictly to leaf interactions requiring browser state (e.g. mobile filter drawers, image lightbox, favorites toggle, multi-step form steps, modal dialogs).
- **Rule**: Client components never import `@prisma/client` or perform direct database queries.

### 2. Validation Layer (`lib/validation/school.ts`)
- Implements Zod schemas for discovery search parameters, multi-step application inputs, and administrative review decisions.
- Enforces strict constraints, such as mandatory non-empty justification reasons for rejections and correction requests.

### 3. Data Access Layer (`lib/repositories/*`)
- Centralizes all Prisma queries into typed service functions:
  - `schoolRepository.ts`: `getPublishedSchools()`, `searchPublishedSchools()`, `getPublishedSchoolBySlug()`, `getFeaturedSchools()`, `getDistinctCities()`.
  - `applicationRepository.ts`: `createSchoolApplication()`, `getApplicationForRepresentative()`, `resubmitApplicationWithCorrections()`.
  - `adminRepository.ts`: `getApplicationMetrics()`, `getApplicationsForReview()`, `getApplicationDossierById()`, `executeApplicationReviewDecision()`.
- Guarantees that public functions enforce `status === 'APPROVED'` at the database query level, preventing unverified schools from ever leaking into public payloads.

### 4. Database Layer (`prisma/*`, `lib/prisma.ts`)
- Manages connection lifecycle via a global singleton (`globalForPrisma`) preventing connection pool exhaustion in development hot reloading.
- Connects to `prisma/dev.db` via SQLite for zero-setup local execution, fully architected for seamless migration to PostgreSQL in production.
