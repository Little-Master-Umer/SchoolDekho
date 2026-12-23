# SchoolDekho — Engineering & AI Agent Operational Guidelines (AGENTS.md)

Welcome to **SchoolDekho**, a high-end school discovery and campus-visit marketplace designed for discerning parents. This document serves as the mandatory operational manual for all software engineers, pair programmers, and AI coding agents working on this codebase.

---

## 1. Product Purpose & Boundaries

SchoolDekho bridges parents in Pakistan seeking premier educational institutions (Cambridge O/A Levels, IB, Federal Board FBISE, Aga Khan Board AKU-EB, Matric/FSc) with accredited schools through high-touch photographic discovery, transparent PKR fee schedules, and campus tour scheduling.

### Three In-Scope Core Modules:
1. **Module A — Public Discovery (`/`, `/schools`)**: Photography-driven search, multi-faceted filtering (curriculum, fee brackets, grade levels, school types), and responsive cards. Only **APPROVED** schools may appear in public discovery.
2. **Module B — School Profile Dossier (`/schools/[slug]`)**: Airbnb-inspired 5-photo mosaic gallery, transparent itemized fee schedules, categorized facilities, curriculum highlights, and an interactive "Book a Campus Visit" concierge preview modal.
3. **Module C — School Registration & Verification Lifecycle (`/school/register`, `/school/application`, `/admin/applications`, `/admin/applications/[id]`)**: Multi-step institutional onboarding, private document upload metadata tracking, administrative review queue with auditable decision logs (Approve, Request Corrections, Reject, Suspend).

### Out-of-Scope (Explicitly Excluded):
- Real-time calendar synchronization / automated appointment booking engines (represented via concierge modal).
- School ERP/LMS features (student attendance, report card generation, LMS assignments).
- Payment gateway transactions for annual tuition.

---

## 2. Technology Stack & Architectural Boundaries

- **Framework**: Next.js 14 App Router (React 18, TypeScript strict mode).
- **Styling**: Tailwind CSS with custom design tokens (`forest`, `ivory`, `charcoal`, `brass`).
- **Icons & Motion**: Lucide React and Framer Motion (`framer-motion`).
- **ORM & Database**: Prisma ORM with SQLite (`prisma/dev.db`) for local development, cleanly prepared for PostgreSQL in production.
- **Form Handling & Validation**: React Hook Form with Zod schemas.

### Separation of Concerns (Modular Monolith)
Agents and developers must strictly preserve these boundaries:
```text
┌────────────────────────────────────────────────────────┐
│ UI Layer: Server Components & Client Components       │
│ (app/*, components/*)                                 │
└─────────────────────────┬──────────────────────────────┘
                          │ Calls Server Actions or Repositories
┌─────────────────────────▼──────────────────────────────┐
│ Validation & Auth Layer: Zod schemas & Demo Auth Context│
│ (lib/validation/*, lib/auth/*)                         │
└─────────────────────────┬──────────────────────────────┘
                          │ Strictly typed parameters
┌─────────────────────────▼──────────────────────────────┐
│ Data Access Layer: Centralized Repositories            │
│ (lib/repositories/*)                                   │
└─────────────────────────┬──────────────────────────────┘
                          │ Transactional queries
┌─────────────────────────▼──────────────────────────────┐
│ Database Layer: Prisma ORM Singleton                   │
│ (lib/prisma.ts -> prisma/schema.prisma)                │
└────────────────────────────────────────────────────────┘
```

> [!CRITICAL]
> **NEVER import `@prisma/client` directly into React Client Components (`'use client'`).**  
> Database operations must reside exclusively in `lib/repositories/*.ts` or Server Actions in `app/actions/*.ts`.

---

## 3. Coding & Naming Conventions

- **Files & Directories**:
  - React Components: PascalCase for components (`SchoolCard.tsx`), lowercase/kebab-case for page routes (`page.tsx`, `layout.tsx`).
  - Repositories & Services: camelCase (`schoolRepository.ts`, `applicationRepository.ts`).
  - Validation Schemas: camelCase ending in `Schema` (`SchoolSearchSchema`, `FullSchoolApplicationSchema`).
- **TypeScript**:
  - Always enforce explicit return types for repository methods.
  - Never use `any` unless mapping dynamic Prisma multi-clause `where` filters.
- **Design Tokens**:
  - Use `bg-ivory-100` for warm canvas, `text-charcoal-900` for primary typography, `bg-forest-900` for primary brand accents, and `text-brass-500` for golden highlights.
  - Avoid stark pure black `#000000` or standard purple/blue SaaS gradients.
  - Use `formatCurrencyPKR` and `formatExactPKR` from `@/lib/utils` for all monetary displays (`Rs.` / `PKR`).

---

## 4. Prisma & Database Interactions

- **Schema Location**: `prisma/schema.prisma`
- **Database File**: `prisma/dev.db`
- **Centralized Client**: Always import from `@/lib/prisma`.
- **Status Lifecycle Constants**:
  - `DRAFT`: Initial draft saved by school representative.
  - `SUBMITTED`: Formally submitted for verification.
  - `UNDER_REVIEW`: Assigned to platform verification officer.
  - `ACTION_REQUIRED`: Deficiencies noted; representative must update.
  - `APPROVED`: Verified and published to public search.
  - `REJECTED`: Disqualified with mandatory formal justification.
  - `SUSPENDED`: Temporarily unlisted by administrative action.
- **Migrations & Seeding**:
  - Generate client: `npx prisma generate`
  - Push schema: `npx prisma db push`
  - Seed database: `npm run db:seed` (or `npx tsx prisma/seed.ts`)

---

## 5. Input Validation & Server-Side Security

- **Server-Side Validation**:
  - All form submissions and review actions must parse through Zod schemas in `lib/validation/school.ts`.
  - Rejection and Action-Required review decisions **must** supply a specific non-empty `reason` string (minimum 5 characters).
- **Sensitive Documents**:
  - Verification documents (Affiliation certificates, Fire NOCs, balance sheets) contain institutional secrets.
  - Never expose raw document storage URLs or sensitive PDFs in public search API responses.
  - Documents are only retrievable via authorized administrative dossiers.

---

## 6. How to Run & Verify

```bash
# 1. Install dependencies
npm install

# 2. Synchronize Prisma SQLite database
npx prisma db push

# 3. Seed demo schools, parent user, school rep, and admin review queue
npm run db:seed

# 4. Start development server
npm run dev

# 5. Type-check & Production Build
npx tsc --noEmit
npm run build
```

---

## 7. Mandatory Documentation Maintenance Protocol

Whenever you make changes to SchoolDekho, you must update the relevant documentation:

| Change Made | Documentation to Update |
| :--- | :--- |
| **New route or UI page** | `docs/ROUTES_AND_PAGES.md`, `README.md` |
| **Prisma schema modification** | `docs/DATABASE_DESIGN.md`, `docs/DATA_MODEL.md` |
| **Workflow / state transition change** | `docs/WORKFLOWS/*`, `docs/MODULES/*` |
| **New dependency / environment var** | `docs/TECH_STACK.md`, `docs/LOCAL_DEVELOPMENT.md` |
| **Architectural / pattern decision** | `docs/ARCHITECTURE_DECISIONS.md`, `docs/ARCHITECTURE.md` |
| **Discovered issue or temporary constraint** | `docs/KNOWN_LIMITATIONS.md` |
| **Completed milestone** | `docs/ROADMAP.md`, `CHANGELOG.md` |

Always ensure `docs/INDEX.md` and `README.md` reflect the current state of the application.
