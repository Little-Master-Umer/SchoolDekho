# Module C (Part 2): Administrative Verification & Audit — SchoolDekho

This document details the administrative compliance review queue, dossier inspection, and decision execution engine.

---

## 1. Routes & Scope

- **`/admin/applications`**: Review queue dashboard with summary metrics, status tabs, search, and application listings.
- **`/admin/applications/[id]`**: Detailed institutional audit dossier inspecting compliance certificates and executing decisions.

---

## 2. Review Queue Dashboard (`app/admin/applications/page.tsx`)

### Aggregate Metrics Bar
- **Pending Action**: Count of `SUBMITTED` + `UNDER_REVIEW` applications.
- **Action Required**: Count of applications awaiting school clarifications.
- **Approved & Published**: Count of live marketplace schools.
- **Rejected / Suspended**: Count of disqualified or temporarily unlisted institutions.

### Filtering & Search
- Status tabs: `ALL`, `UNDER_REVIEW`, `SUBMITTED`, `ACTION_REQUIRED`, `APPROVED`, `REJECTED`, `SUSPENDED`.
- Search query matching school title, city, curriculum, or filing representative email.

---

## 3. Application Dossier Inspection (`app/admin/applications/[id]/page.tsx`)

- **Full Institutional Dossier**: Displays submitted curriculum, format, campus acreage, declared fee brackets, and applicant representative contact details.
- **Statutory Document Vault**: Lists submitted certificates (Affiliation notices, State NOCs, Fire clearances) with file sizes, MIME types, and private storage references.
- **Audit Decision Modal (`components/admin/DecisionModal.tsx`)**:
  - Actions: `APPROVE`, `REQUEST_CORRECTIONS`, `REJECT`, `SUSPEND`.
  - **Mandatory Justification**: Rejection and Correction actions strictly require a descriptive reason (minimum 5 characters).
  - **Internal Auditor Notes**: Optional confidential compliance notes stored in the database but never communicated to the school representative.
  - **Confirmation Gate**: Consequential warning dialog summarizing the effect of the transition before execution.
  - **Audit Logging**: Inserts immutable records in `VerificationReview` and `ApplicationStatusHistory`.

---

## 4. Publication Logic & Cache Invalidation

- When an application transitions to `APPROVED`, the Server Action (`submitAdminDecisionAction`) triggers Next.js path revalidations for:
  - `/` (Featured school selections)
  - `/schools` (Catalog directory)
  - `/schools/[slug]` (School dynamic profile)
  - `/admin/applications`
- The school immediately becomes discoverable in search queries.
