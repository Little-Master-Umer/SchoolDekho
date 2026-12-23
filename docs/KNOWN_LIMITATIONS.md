# Known Limitations & Technical Constraints — SchoolDekho

This document transparently records the known technical constraints, development-only patterns, and deliberate architectural boundaries in the initial release of SchoolDekho.

---

## 1. Development Authentication (Demo Persona Bar)
- **Current Behavior**: The application uses `DemoRoleBar` and `DemoRoleContext` to allow instant switching between Parent (`user-parent-demo`), Representative (`user-rep-demo`), and Admin (`user-admin-demo`).
- **Limitation**: This is an interactive demo harness and **not** a production authentication mechanism. There are no salted passwords, OAuth providers, or signed JWT session cookies protecting the routes.
- **Production Requirement**: Replace `demo-auth.ts` with NextAuth.js or Clerk before deploying to a public internet domain.

---

## 2. Local File Storage Scope
- **Current Behavior**: Verification documents uploaded during the 5-step onboarding wizard or correction resubmission are validated by MIME type and size via `POST /api/documents/upload` and written locally into `private_uploads/` (outside `public/`), storing metadata and opaque `private-vault://` references in SQLite.
- **Limitation**: Local disk storage is suitable only for local workstation development and single-node evaluation; ephemeral serverless hosts do not persist local disk writes. No binary download viewer endpoint or antivirus scanner is wired in Phase 1.
- **Production Requirement**: Integrate AWS S3 or Cloudflare R2 with pre-signed URLs and malware scanning as documented in `docs/FILE_STORAGE.md`.

---

## 3. SQLite Database Concurrency
- **Current Behavior**: The local development database is stored in a single file at `prisma/dev.db`.
- **Limitation**: SQLite operates on file-level locks during write transactions. While ideal for local development, it cannot support multi-instance serverless deployments or high concurrent write volumes.
- **Production Requirement**: Migrate to hosted PostgreSQL prior to production launch as documented in `docs/DATABASE_DESIGN.md`.

---

## 4. Campus Visit Scheduling Scope
- **Current Behavior**: Parents submit preferred dates and visit windows (`CampusAppointment`) which persist in SQLite and appear immediately on the School Representative panel (`/school/appointments`) for manual slot confirmation, rescheduling, or cancellation, and on the Parent Hub (`/my-visits`).
- **Limitation**: External calendar sync (Google Calendar, Outlook) and automated SMS/email notification delivery are not wired in this local development release.
- **Production Requirement**: Add transactional email/SMS dispatch and optional calendar webhooks in Phase 2 (`docs/ROADMAP.md`).
