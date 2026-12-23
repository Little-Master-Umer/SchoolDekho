# Workflow: Error Handling & Fault Recovery — SchoolDekho

This document details error handling strategies, validation feedback, and fault recovery mechanisms implemented across SchoolDekho.

---

## 1. Multi-Tier Error Architecture

```text
┌────────────────────────────────────────────────────────┐
│ Tier 1: Client-Side Immediate Feedback                 │
│ (React Hook Form + Zod resolver in browser)            │
└─────────────────────────┬──────────────────────────────┘
                          │ If client validation passes
┌─────────────────────────▼──────────────────────────────┐
│ Tier 2: Server Action & Business Logic Validation      │
│ (Zod parse in applicationActions.ts)                   │
└─────────────────────────┬──────────────────────────────┘
                          │ If server validation passes
┌─────────────────────────▼──────────────────────────────┐
│ Tier 3: Database Transactional Boundaries              │
│ (Prisma $transaction rollback on any failure)          │
└─────────────────────────┬──────────────────────────────┘
                          │ If route lookup fails
┌─────────────────────────▼──────────────────────────────┐
│ Tier 4: Next.js Route Boundaries & Fallbacks           │
│ (notFound() -> 404 page, error.tsx boundaries)         │
└────────────────────────────────────────────────────────┘
```

---

## 2. Specific Error Scenarios

### Scenario A: Attempting to Access Unapproved School
- **User Action**: A user guesses or clicks a direct link to an unapproved school slug (e.g. `/schools/cedar-college-clifton-karachi`).
- **Handling**: `getPublishedSchoolBySlug(slug)` queries `{ where: { slug, status: "APPROVED" } }`. If no record matches, Next.js executes `notFound()`.
- **Result**: Renders custom 404 page without disclosing whether an unapproved application exists.

### Scenario B: Rejection / Correction Without Mandatory Reason
- **User Action**: Administrator attempts to click "Reject Dossier" without entering a specific reason.
- **Handling**: Client-side check flags the missing field. Server Action executes `AdminReviewDecisionSchema.parse()`, which refines that rejection and action-required outcomes require `reason.trim().length >= 5`.
- **Result**: Mutation is rejected with descriptive error message: *"A specific, detailed reason (min 5 chars) is mandatory when rejecting or requesting corrections."*

### Scenario C: Partial Database Write Failure
- **User Action**: Network interruption or database constraint violation occurs during multi-table onboarding creation.
- **Handling**: Entire operation is wrapped inside `prisma.$transaction(async (tx) => ...)`.
- **Result**: Any failure triggers an automatic rollback of `School`, `SchoolCampus`, `SchoolMembership`, and `SchoolDocument` insertions, maintaining zero orphan records.
