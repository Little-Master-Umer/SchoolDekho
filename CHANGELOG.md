# Changelog — SchoolDekho

All notable changes to the SchoolDekho marketplace platform will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased] - Shared Firestore Portal Cutover

### Added
- Replaced Prisma/SQLite reads for administrator applications and review queues, representative applications/appointments, and parent visits with authenticated Firebase client repositories.
- Added Firestore-backed tour booking, admissions inquiry, review submission, moderation, and school-reply operations constrained to the shared Android/Web schema.
- Added authenticated role gates and surfaced Firebase access errors within portal pages instead of failing Server Component renders.

### Changed
- School approval and publication changes now update the public Firestore school mirror as part of the administrator decision.
- Tour slot and status controls now use only the shared Firestore values.
- Removed public review helpful-vote and community-flag controls because the shared rules do not authorize those operations.

### Security
- Allowed verified administrators to create a public review mirror only when it exactly matches the corresponding private review after the same batch write.

## [0.2.0] - Parent Reviews, Spam Moderation, School Appointments & User Hub - 2026-12-21

### Added
- **Parent Reviews & Anti-Spam Guard (`lib/services/spamGuard.ts`, `lib/repositories/reviewRepository.ts`)**:
  - Parent/alumni review submission on `/schools/[slug]` (`SchoolReviewsSection.tsx`) with star distribution, verified parent badges, helpful votes, and official school responses.
  - Automated heuristic spam detection blocking URLs, phone/WhatsApp solicitations, commercial spam keywords, excessive caps, and duplicate comments.
  - Community flag reporting (`ReviewFlag`) with automatic quarantine on repeat reports.
- **Admin Review & Spam Moderation Portal (`/admin/reviews`)**:
  - Dedicated admin queue (`ReviewModerationPanel.tsx`) displaying spam risk scores (`0–100`), detection signals, community flags, and `Approve`, `Flag`, `Block Spam`, and `Reject` controls.
- **Persisted Campus Appointments & Parent Inquiries (`lib/repositories/appointmentRepository.ts`)**:
  - Upgraded `VisitBookingModal.tsx` to persist `CampusAppointment` records with `SD-VST-XXXX` reference codes, preferred dates, and child/grade details.
  - Added `SchoolInquiryModal.tsx` for direct questions to school admissions offices.
  - Added **School Representative Admissions Panel** (`/school/appointments`) allowing schools to confirm/reschedule/complete/cancel visits, reply to inquiries, and post official responses to reviews.
- **User-End Enhancements (`/my-visits`, `/compare`)**:
  - Added **Parent Hub** (`/my-visits`) for tracking scheduled visits, inquiries, and shortlisted campuses.
  - Added **Side-by-Side Comparison** (`/compare`) with floating compare tray in `/schools` for comparing up to 3 schools across PKR fees, ratios, facilities, and parent ratings.

## [0.1.0] - Initial Production Foundation (Pakistan Localized) - 2026-12-18

### Added
- **Module A: Public School Discovery**
  - Photography-led editorial landing page (`/`) with responsive hero search, quick filter pills (Cambridge, IB, FBISE, Boarding), and Pakistani curricula guide.
  - Multi-attribute school directory (`/schools`) with live filtering by curriculum (`CAMBRIDGE`, `IB`, `FBISE`, `AKU_EB`, `MATRIC_FSC`), offered grade levels, institution format (`DAY`, `BOARDING`, `DAY_BOARDING`), PKR annual fee slider, and Pakistani city selectors.
  - Persistent shortlisting/favorites system with local persistence and a Shortlisted filter toggle.
  - Dedicated loading skeletons (`app/schools/loading.tsx`) and error boundary recovery (`app/schools/error.tsx`).
- **Module B: Dynamic School Dossier Pages**
  - Adaptive photographic mosaic layout with responsive full-gallery lightbox and keyboard navigation (`/schools/[slug]`).
  - Transparent itemized PKR fee tables (`Rs.`) with admission levies, refundable security deposits, and billing cycles.
  - Categorized campus infrastructure, seat availability, admission requirements, and graceful image error fallbacks.
  - Private campus visit concierge modal (`VisitBookingModal`) with Pakistani contact formatting and tour coordination.
- **Module C: School Registration & Administrative Verification**
  - 5-step progressive institutional onboarding wizard (`/school/register`) with client/server Zod validation and animated step transitions.
  - Private local document upload endpoint (`/api/documents/upload`) validating MIME types (`PDF`, `JPG`, `PNG`) and sizes (`<= 10 MB`), writing outside `public/` into `private_uploads/`.
  - School representative application portal (`/school/application`) supporting multi-filing switching, lifecycle stepper, and full field + document correction resubmissions.
  - Administrative verification queue (`/admin/applications`) and audit dossier (`/admin/applications/[id]`) with individual certificate verification/flagging, internal notes, and confirmation-gated decision execution.
- **Architecture & Documentation**
  - Modular monolith architecture decoupling presentation, Zod validation, typed repository functions, and Prisma ORM.
  - Idempotent seed script (`prisma/seed.ts`) populating 6 accredited Pakistani schools (Aitchison College, Karachi Grammar School, Roots Millennium, Beaconhouse Newlands, APSACS Rawalpindi, Bay View Academy) plus 3 review-state applications.
  - Global `MotionConfig reducedMotion="user"` accessibility wrapper and 37 synchronized Markdown docs.
