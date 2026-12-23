# Product Roadmap — SchoolDekho

This roadmap communicates the delivered capabilities and future milestones for the SchoolDekho marketplace.

---

## Phase 1: MVP Core Discovery & Verification (COMPLETED)

- [x] **Modular Monolith Foundation**: Next.js 14 App Router, TypeScript strict mode, Tailwind CSS, Lucide React, Framer Motion.
- [x] **Prisma SQLite Relational Schema**: 11 core models supporting institutional profiles, campuses, fee schedules, facilities, documents, reviews, and status audit histories.
- [x] **Module A: Public School Discovery**:
  - Editorial landing page (`/`) with hero search and featured schools.
  - Multi-faceted catalog search (`/schools`) with live filtering by curriculum, format, fee range, and city.
  - Client-side favorites and shortlisting with local storage persistence.
- [x] **Module B: Dynamic School Dossier Pages**:
  - Airbnb-inspired 5-image mosaic layout with responsive lightbox modal (`/schools/[slug]`).
  - Itemized transparent fee tables with billing cycle notes.
  - Categorized campus facilities with custom icons.
  - Concierge campus visit scheduling preview modal.
- [x] **Module C: Institutional Registration & Admin Verification**:
  - 5-step onboarding wizard at `/school/register`.
  - Representative dashboard at `/school/application` with live lifecycle stepper.
  - Auditor correction feedback banner and resubmission workflow.
  - Dedicated administrative queue (`/admin/applications`) with metrics, filters, and dossier inspection.
  - Consequential decision execution with mandatory justification gate.
- [x] **Comprehensive Documentation Suite**: 34 markdown guides in `/docs`, `README.md`, `AGENTS.md`, `CHANGELOG.md`, `CONTRIBUTING.md`.

---

## Phase 1.5: Community Trust, Parent Hub & School Admissions Desk (COMPLETED)

- [x] **Parent Reviews & Automated Spam Guard**:
  - Verified parent/alumni review submissions on `/schools/[slug]` with star distribution, helpful votes, and official school replies.
  - Automated heuristic spam & abuse detector (`lib/services/spamGuard.ts`) blocking external URLs, WhatsApp/phone solicitations, commercial keywords, and duplicate content.
  - Community flag reporting (`ReviewFlag`) with automatic quarantine after repeated reports.
- [x] **Admin Review & Spam Moderation Portal (`/admin/reviews`)**:
  - Dedicated queue with spam risk score meters, signal breakdowns, community flag reports, and moderation actions (`APPROVED`, `FLAGGED`, `SPAM`, `REJECTED`).
- [x] **Persisted Campus Tour Appointments & Parent Inquiries**:
  - Live `CampusAppointment` and `SchoolInquiry` booking/question workflows from `/schools/[slug]`.
  - Parent Hub (`/my-visits`) for tracking tour confirmations, cancellation, inquiries, and shortlist.
  - School Representative Admissions Panel (`/school/appointments`) for confirming/rescheduling campus visits, answering inquiries, and replying to parent reviews.
- [x] **Side-by-Side School Comparison (`/compare`)**:
  - Interactive up-to-3 campus comparison matrix across PKR tuition, ratios, facilities, and parent ratings.

---

## Phase 2: Calendar Sync & Production Security (Q1 2027)

- [ ] **Live Appointment Calendar Engine**:
  - Real-time time slot inventory management for school admissions offices.
  - Automated confirmation emails and SMS reminders with calendar invites (iCal, Google Calendar).
  - Slot capacity management (individual tours vs weekend open house cohorts).
- [ ] **Production Authentication & Role-Based Access Control**:
  - Integration of NextAuth / Auth.js with JWT sessions and email magic links.
  - Multi-factor authentication (MFA) for platform verification officers.
- [ ] **Cloud Document Storage**:
  - S3 / Cloudflare R2 bucket integration with pre-signed URLs for secure document viewing.
  - Automated PDF virus scanning and watermark stamping for sensitive certificates.
- [ ] **PostgreSQL Migration**:
  - Transition from local SQLite (`prisma/dev.db`) to hosted PostgreSQL (Neon / Supabase / AWS RDS).

---

## Phase 3: Parent Advisory & Virtual Immersion (Q2 2027)

- [ ] **Parent Verified Reviews & Alumni Verification**:
  - Verified enrollment checks before parents can publish reviews or answer Q&A.
  - Structured ratings on academic rigor, safety, extracurricular breadth, and leadership.
- [ ] **3D Virtual Campus Immersion**:
  - Matterport / 360-degree aerial and lab walkthrough embedded directly in the photo mosaic.
- [ ] **School Comparison Matrix**:
  - Side-by-side comparison tool comparing up to 3 institutions on fees, faculty ratios, sports amenities, and board exam benchmarks.
