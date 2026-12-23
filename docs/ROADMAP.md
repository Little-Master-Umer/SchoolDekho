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
  - Parent/alumni review submissions on `/schools/[slug]` with category ratings, star distribution, and official school replies.
  - Automated heuristic spam & abuse detector (`lib/services/spamGuard.ts`) blocking external URLs, WhatsApp/phone solicitations, commercial keywords, and duplicate content.
  - Reviews follow the shared Firestore moderation status and schema; public community flags and helpful voting remain unavailable under current rules.
- [x] **Admin Review & Spam Moderation Portal (`/admin/reviews`)**:
  - Dedicated queue with spam risk score meters, automated signal breakdowns, and publication/removal controls.
- [x] **Persisted Campus Tour Appointments & Parent Inquiries**:
  - Firestore tour booking and `SchoolInquiry` question workflows from `/schools/[slug]`.
  - Parent Hub (`/my-visits`) for tracking tour confirmations, cancellation, inquiries, and shortlist.
  - School Representative Admissions Panel (`/school/appointments`) for confirming/cancelling campus visits, answering inquiries, and replying to parent reviews.
- [x] **Side-by-Side School Comparison (`/compare`)**:
  - Interactive up-to-3 campus comparison matrix across PKR tuition, ratios, facilities, and parent ratings.

---

## Phase 1.6: Shared Firestore Portals & Deployment Stability (COMPLETED)

- [x] Moved parent visits, representative appointments/inquiries, administrator application decisions, and review moderation from server-side SQLite reads to authenticated Firebase client repositories.
- [x] Kept the Android-compatible named Firestore database, strict fields/enums, role-based rules, and public school/review mirrors.
- [x] Replaced portal Server Component database failures with explicit authenticated loading and Firestore error states.

---

## Phase 2: Calendar Sync & Production Hardening (Q1 2027)

- [ ] **Live Appointment Calendar Engine**:
  - Real-time time slot inventory management for school admissions offices.
  - Automated confirmation emails and SMS reminders with calendar invites (iCal, Google Calendar).
  - Slot capacity management (individual tours vs weekend open house cohorts).
- [ ] **Firebase Authentication & Role Hardening**:
  - Configure and verify production authorized domains, administrator provisioning, and API-key referrer restrictions.
  - Evaluate multi-factor authentication (MFA) for platform verification officers.
- [ ] **Document Storage Hardening**:
  - Add malware scanning and a secure administrator document viewer for Firebase Storage.
  - Automated PDF virus scanning and watermark stamping for sensitive certificates.
- [ ] **Legacy Persistence Cleanup**:
  - Remove or migrate remaining Prisma-backed actions and local SQLite workflows that are no longer part of the Firebase portal path.

---

## Phase 3: Parent Advisory & Virtual Immersion (Q2 2027)

- [ ] **Parent Verified Reviews & Alumni Verification**:
  - Verified enrollment checks before parents can publish reviews or answer Q&A.
  - Structured ratings on academic rigor, safety, extracurricular breadth, and leadership.
- [ ] **3D Virtual Campus Immersion**:
  - Matterport / 360-degree aerial and lab walkthrough embedded directly in the photo mosaic.
- [ ] **School Comparison Matrix**:
  - Side-by-side comparison tool comparing up to 3 institutions on fees, faculty ratios, sports amenities, and board exam benchmarks.
