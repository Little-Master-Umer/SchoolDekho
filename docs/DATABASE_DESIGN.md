# Database Design — SchoolDekho

SchoolDekho currently has a **hybrid persistence layer**. Firebase is used for Google Authentication, the Android-shared named Firestore database, approved-school discovery, user shortlists, representative school submissions, and Firebase Storage. Several older administration, review, tour, and inquiry workflows still use Prisma with local SQLite (`prisma/dev.db`) and have not yet been migrated.

The Firestore paths, field mapping, and cutover boundary are documented in [FIREBASE_INTEGRATION.md](./FIREBASE_INTEGRATION.md).

---

## 1. Local SQLite Configuration

- **Database File**: `prisma/dev.db`
- **Datasource Configuration** in `prisma/schema.prisma`:
  ```prisma
  datasource db {
    provider = "sqlite"
    url      = "file:./dev.db"
  }
  ```
- **Prisma Client Singleton** (`lib/prisma.ts`):
  Initializes a single instance of `PrismaClient` cached on Node's `globalThis` to prevent connection exhaustion during Next.js hot module reloading.

## 2. Firebase Named Database

- **Project**: `gen-lang-client-0950879487`.
- **Database ID**: `ai-studio-android-schoolde-5c478eee-9ead-4c87-b9c6-cfc8fdc936ed` (never `(default)`).
- **Private source records**: `/users/{uid}/schools/{schoolId}` and the per-user child collections described in `firestore.rules`.
- **Public directory**: approved records are mirrored to `/schools/{schoolId}` without private document metadata or administrative notes.
- **Validation**: `lib/firebase/schoolSchema.ts` maps and validates the web application shape. `firestore.rules` validates persisted fields and `storage.rules` protects uploaded documents.
- **Credentials**: Web Firebase settings are read from `.env.local`; no service-account credential is used or checked in.

## 3. Legacy Prisma Models & Relational Architecture

The schema defines 11 relational models:

1. **`User`**: Account records for parents, representatives, and platform administrators.
2. **`School`**: Core institutional entity containing legal identity, slug, description, boards, contact channels, publication status, and annual fee ranges.
3. **`SchoolCampus`**: One-to-one relation detailing total acreage, smart classroom counts, laboratories, library volumes, sports infrastructure, and security features.
4. **`SchoolMembership`**: Association table linking institutional representatives to their respective school entities with designated roles (`PRINCIPAL`, `DIRECTOR`, `REPRESENTATIVE`).
5. **`SchoolDocument`**: Private evidence certificates (Board Affiliation, State NOC, Fire Safety Clearance, Land Registry) with file sizes, MIME types, and verification statuses.
6. **`VerificationReview`**: Formal administrative review decisions (`APPROVED`, `REJECTED`, `ACTION_REQUIRED`, `SUSPENDED`) with mandatory justification reasons and private auditor notes.
7. **`SchoolFee`**: Itemized grade-level fee schedules detailing annual tuition, admission levies, refundable security deposits, and optional transportation.
8. **`SchoolFacility`**: Categorized amenities (Academics, Athletics, Creative Arts, Wellness, Safety) with Lucide icon references and signature badges.
9. **`SchoolGradeOffering`**: Available grade cohorts (e.g. Pre-K, Grade 1 to 5, Grade 11-12) with admission availability statuses (`OPEN`, `WAITLIST`, `CLOSED`).
10. **`SchoolImage`**: Photographic gallery assets categorized by area (Campus, Classrooms, Sports, Library, Labs) with display ordering.
11. **`ApplicationStatusHistory`**: Auditable event log tracking every status transition, the changing actor ID, timestamp, and formal justification.

---

## 4. Legacy Prisma Data Integrity & Transactions

All consequential multi-step database mutations use `prisma.$transaction`:
- **Application Submission**: Creates `School`, `SchoolMembership`, `SchoolCampus`, `SchoolFee` (base tiers), `SchoolGradeOffering`, `SchoolFacility`, `SchoolDocument` references, and initial `ApplicationStatusHistory` atomically. If any document reference fails, the entire application rolls back.
- **Review Decision Execution**: Updates `School.status`, creates a formal `VerificationReview` audit record, and writes an `ApplicationStatusHistory` event inside a single transaction.

---

## 5. SQLite to PostgreSQL Production Migration Plan

When deploying to a production serverless or containerized environment (e.g., AWS, Vercel with Neon/Supabase):

### Step 1: Schema Provider Change
Update `prisma/schema.prisma`:
```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

### Step 2: Native Enum Conversion
Convert status string constants into native PostgreSQL enums:
```prisma
enum ApplicationStatus {
  DRAFT
  SUBMITTED
  UNDER_REVIEW
  APPROVED
  ACTION_REQUIRED
  REJECTED
  SUSPENDED
}
```

### Step 3: Migration Generation
```bash
# Generate clean PostgreSQL migration SQL
npx prisma migrate dev --name init_postgresql
```

### Step 4: Data Export & Import
Use a migration script (`pgloader` or a typed Node script reading from SQLite and inserting into PostgreSQL) to migrate existing seed records without primary key collisions.
