# System & Product Requirements — SchoolDekho

## 1. Functional Requirements

### Module A — Public School Discovery
- **FR-A1**: The system shall render an editorial landing page (`/`) featuring hero search, curriculum pills, featured accredited schools, editorial principles, and institutional partner invitations.
- **FR-A2**: The search engine (`/schools`) shall support live filtering by school name/keywords/area, Pakistani city, curriculum boards (`CAMBRIDGE`, `IB`, `FBISE`, `AKU_EB`, `MATRIC_FSC`), offered grade levels, institution formats (`DAY`, `BOARDING`, `DAY_BOARDING`), and maximum annual PKR tuition.
- **FR-A3**: The system shall support sorting by Recommended / Editor's Choice, Fee (ascending), Fee (descending), and Established Year.
- **FR-A4**: Only institutions with `status === 'APPROVED'` shall be returned in public search and featured collections. Under-review, rejected, draft, and suspended schools must remain hidden at the repository layer.
- **FR-A5**: Parents shall be able to toggle schools into a persistent shortlisting/favorites collection backed by browser local storage.

### Module B — School Detail Profile Dossiers
- **FR-B1**: The system shall render dynamic school detail pages at `/schools/[slug]`.
- **FR-B2**: Each profile shall present a 5-image balanced mosaic layout with a full lightbox viewer showing categorized photographs (Campus, Classrooms, Library, Labs, Sports).
- **FR-B3**: The profile shall display an itemized fee breakdown table with annual tuition, one-time admission fees, refundable security deposits, and optional transport charges.
- **FR-B4**: Campus infrastructure shall be categorized and badged with dedicated Lucide icons.
- **FR-B5**: An interactive "Book a Campus Visit" action shall open a concierge modal capturing preferred visit window, target grade, and parent contact details.
- **FR-B6**: The system shall dynamically recommend related schools in the same metropolitan area or curriculum.

### Module C — School Registration & Verification Lifecycle
- **FR-C1**: The system shall provide a 5-step onboarding wizard at `/school/register` validating school identity, location, contacts, tuition brackets, grade cohorts, and statutory documents.
- **FR-C2**: All form inputs shall be validated server-side using Zod schemas with descriptive error feedback.
- **FR-C3**: School representatives shall be able to track their application status (`/school/application`) on a visual stepper.
- **FR-C4**: When an application is flagged as `ACTION_REQUIRED`, the representative portal shall display the auditor's specific feedback and provide an interactive resubmission form.
- **FR-C5**: Platform administrators shall access a dedicated review queue (`/admin/applications`) with summary counts, status tabs, and search filtering.
- **FR-C6**: Administrators auditing an application (`/admin/applications/[id]`) shall inspect private document metadata and execute decisions (`APPROVE`, `REQUEST_CORRECTIONS`, `REJECT`, `SUSPEND`). Rejections and correction requests require a mandatory reason (minimum 5 characters).
- **FR-C7**: All status transitions must generate immutable audit records in `ApplicationStatusHistory`.

---

## 2. Non-Functional Requirements

- **Performance**: Static pages (`/`, `/_not-found`) must load in under 1 second; dynamic SSR routes (`/schools`, `/schools/[slug]`) must resolve database queries in under 50ms locally.
- **Design Quality**: Photography-led editorial aesthetic using custom design tokens (`forest`, `ivory`, `charcoal`, `brass`). Avoid AI clichés (purple gradients, generic SaaS dashboards, unstyled cards).
- **Accessibility & Responsiveness**: Mobile-first responsive layouts from 360px mobile viewports up to 4K ultra-wide screens. Semantic HTML elements, accessible form labels, and focus rings.
- **Type Safety**: TypeScript strict mode enabled across 100% of codebase. Zero build or type errors.
- **Security & Data Privacy**: Sensitive verification documents must never be exposed through public URLs or discovery API responses.

---

## 3. Assumptions & Acceptance Criteria

### Assumptions
- Local development utilizes SQLite (`prisma/dev.db`) for portability without requiring an external database server.
- File uploads in local development store metadata and safe references in the database, with a clear blueprint for AWS S3 / Cloudflare R2 in production.
- Demo role switcher provides instant role transition for reviewers without complex multi-tenant login setups.

### Acceptance Criteria
- [x] All 3 core modules implemented and interconnected via the same SQLite database.
- [x] Prisma Client singleton used exclusively within server repositories and server actions.
- [x] Unapproved schools strictly hidden from public discovery.
- [x] 100% clean TypeScript type check (`npx tsc --noEmit`).
- [x] 100% clean Next.js production build (`npm run build`).
- [x] Complete documentation suite matching the mandatory structure.
