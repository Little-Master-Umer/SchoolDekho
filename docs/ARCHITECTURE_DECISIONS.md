# Architecture Decision Records (ADR) — SchoolDekho

This document records the key architectural decisions taken during the design and engineering of SchoolDekho, detailing context, alternatives considered, rationale, and consequences.

---

## ADR-001: Next.js App Router for Full-Stack Monolith

- **Status**: Accepted
- **Context**: SchoolDekho requires photography-rich SEO indexing, dynamic search filtering, server-side data protection, and responsive interactivity.
- **Alternatives Considered**:
  1. Single Page Application (Vite + React) with separate Express / NestJS backend.
  2. Remix framework.
  3. Next.js Pages Router (legacy).
- **Rationale**: Next.js App Router enables React Server Components (RSC) by default. Data is fetched on the server alongside components without waterfall API roundtrips. Server Actions eliminate the need for boilerplate REST controllers.
- **Consequences**:
  - Positive: High search engine discoverability, zero client bundle weight for data fetching logic, unified TypeScript types across frontend and backend.
  - Negative: Developers must carefully maintain the boundary between Server and Client Components (`'use client'`).

---

## ADR-002: Prisma ORM with Local SQLite for Initial Phase

- **Status**: Accepted
- **Context**: The application requires a relational data model with foreign key integrity, transactions, and repeatable seeding without requiring engineers to run Docker or cloud database servers locally.
- **Alternatives Considered**:
  1. Flat JSON files (e.g. `data/schools.json`).
  2. Raw SQL queries via `better-sqlite3`.
  3. Remote PostgreSQL (Supabase / Neon) from day one.
- **Rationale**: Prisma ORM enforces strict TypeScript type generation, auto-generated migration files, and declarative relational schemas. SQLite (`prisma/dev.db`) requires zero local server installations. Prisma cleanly abstracts the dialect differences, enabling a straightforward switch to PostgreSQL in production.
- **Consequences**:
  - Positive: Instant local clone and run, typed queries, transactional integrity (`prisma.$transaction`).
  - Negative: SQLite does not support enums natively (handled via strings validated by Zod) and has write concurrency constraints under heavy production workloads.

---

## ADR-003: Centralized Repository Pattern for Data Access

- **Status**: Accepted
- **Context**: Components and server actions require database access. In Next.js, it is easy to inadvertently mix database calls into presentation components or leak unapproved data.
- **Alternatives Considered**:
  1. Direct `prisma.school.findMany()` invocations directly inside Page components.
  2. Heavy object-oriented Domain-Driven Design (DDD) service classes.
- **Rationale**: Functional repositories in `lib/repositories/` (`schoolRepository.ts`, `applicationRepository.ts`, `adminRepository.ts`) provide clear, testable interfaces. Public methods automatically enforce `{ status: 'APPROVED' }` at the query level.
- **Consequences**:
  - Positive: Zero risk of unapproved draft/rejected schools leaking into public search results. UI components remain purely presentational.
  - Negative: Requires maintaining repository functions alongside Prisma schema updates.

---

## ADR-004: Zod for Unified Client and Server Validation

- **Status**: Accepted
- **Context**: Form submissions (onboarding, search parameters, administrative review decisions) must be validated consistently on both the client (for UX feedback) and server (for security).
- **Alternatives Considered**:
  1. Manual imperative `if` checks.
  2. Yup or Joi validation libraries.
- **Rationale**: Zod seamlessly infers TypeScript types (`z.infer<typeof Schema>`) and integrates natively with React Hook Form via `@hookform/resolvers/zod`.
- **Consequences**:
  - Positive: Single source of truth for validation rules and TypeScript interfaces. Rejection and correction reasons are enforced with minimum length rules.

---

## ADR-005: Interactive Demo Role Switcher for Development Review

- **Status**: Accepted
- **Context**: Reviewers must evaluate three distinct personas (Parent, School Representative, Platform Admin) without tedious logout/login rituals or session management issues in development.
- **Alternatives Considered**:
  1. Complex multi-tenant login system with JWT cookies in Phase 1.
  2. Separate subdomains or environment variables.
- **Rationale**: A sticky `DemoRoleBar` client component coupled with `DemoRoleContext` provides instant, one-click persona switching.
- **Consequences**:
  - Positive: High testability; reviewers can immediately submit a school application as a representative and approve it as an admin.
  - Negative: Clearly documented as development-only; production will replace this with NextAuth/JWT authentication.
