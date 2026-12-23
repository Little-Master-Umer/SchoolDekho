# Testing Strategy & Quality Assurance — SchoolDekho

This document outlines the testing strategy, static verification checks, and end-to-end verification workflows for SchoolDekho.

---

## 1. Quality Assurance Verification Gates

SchoolDekho implements four strict verification gates that must pass with zero warnings or errors prior to release:

### Gate 1: Strict TypeScript Compilation
- **Command**: `npx tsc --noEmit`
- **Scope**: Evaluates all Server Components, Client Components, Server Actions, Repositories, Prisma Client types, and Zod schemas under TypeScript `strict: true`.
- **Status**: Passed (0 errors).

### Gate 2: Database Schema & Migration Integrity
- **Commands**:
  - `npx prisma validate`
  - `npx prisma db push`
  - `npm run db:seed`
- **Scope**: Verifies relational foreign key integrity, cascade deletions, default values, and idempotent seeding.
- **Status**: Passed. Seeding generates 6 approved schools and 3 review-state applications without duplicates.

### Gate 3: Next.js Production Build Optimization
- **Command**: `npm run build`
- **Scope**: Compiles all 8 App Router routes, tree-shakes bundles, evaluates server/client boundary code splits, and prerenders static pages.
- **Status**: Passed (8/8 routes compiled successfully).

---

## 2. Manual & End-to-End Verification Scenarios

| Scenario | Steps to Execute | Expected Outcome | Verified |
| :--- | :--- | :--- | :---: |
| **Discovery Search & Filter** | 1. Visit `/`<br>2. Search "Aitchison" with city "Lahore"<br>3. Adjust fee slider to Rs. 8 Lakh | Correct filtered school cards appear; unapproved schools remain invisible. | Yes |
| **Favorites Shortlist** | 1. Click Heart icon on any card<br>2. Refresh browser<br>3. Inspect favorites badge in navbar | Favorited school persists across browser reload via local storage. | Yes |
| **Campus Visit Modal** | 1. Open `/schools/aitchison-college-lahore`<br>2. Click "Book a Private Campus Tour"<br>3. Submit form | Interactive concierge confirmation card displays with direct admissions routing. | Yes |
| **Representative Onboarding** | 1. Switch persona to `School Representative`<br>2. Complete 5-step wizard at `/school/register` (including private file upload)<br>3. Submit application | Redirects to confirmation; school appears in `/school/application` as `SUBMITTED`. | Yes |
| **Admin Decision Execution** | 1. Switch persona to `Platform Admin`<br>2. Open `/admin/applications`<br>3. Open pending school<br>4. Verify certificates & issue `APPROVE` or `ACTION_REQUIRED` decision | Decision record saved; audit history updated; approved school immediately appears in `/schools`. | Yes |
| **Mandatory Reason Enforcement** | 1. In admin dossier, select `REJECT`<br>2. Leave reason empty<br>3. Attempt to submit | Client and server validation error blocks submission: reason is mandatory. | Yes |
| **Unapproved School 404** | 1. Visit URL of a pending school (e.g. `/schools/cedar-college-clifton-karachi`) | System returns clean 404 Not Found. | Yes |
