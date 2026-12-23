# Routes & Pages Inventory — SchoolDekho

SchoolDekho implements a clean Next.js 14 App Router route architecture.

---

## Complete Route Inventory

| Route Path | Module | Rendering Mode | Component File | Description |
| :--- | :--- | :--- | :--- | :--- |
| **`/`** | Module A | Static (ISR 60s) | `app/page.tsx` | Editorial landing page featuring hero search, featured schools, value narrative, curriculum guide, and school partner CTA. |
| **`/schools`** | Module A | Dynamic (SSR) | `app/schools/page.tsx` | Search and catalog directory with live multi-attribute filtering, sorting, dynamic counts, and school card grid. |
| **`/compare`** | Module A | Dynamic (SSR) | `app/compare/page.tsx` | Side-by-side comparison matrix for up to 3 verified schools (PKR fees, ratios, curricula, ratings, facilities). |
| **`/my-visits`** | Module A/B | Dynamic (SSR) | `app/my-visits/page.tsx` | Parent hub displaying scheduled campus tour appointments, direct admissions inquiries, and saved shortlist. |
| **`/schools/[slug]`** | Module B | Dynamic (SSR) | `app/schools/[slug]/page.tsx` | Dynamic institutional profile dossier featuring adaptive mosaic gallery, PKR fee tables, facilities, parent reviews with spam protection, inquiry modal, and campus tour booking modal. |
| **`/school/register`** | Module C | Static | `app/school/register/page.tsx` | Institutional onboarding gateway introducing accreditation benefits and hosting the 5-step registration wizard. |
| **`/school/application`** | Module C | Dynamic (SSR) | `app/school/application/page.tsx` | Representative status portal displaying lifecycle progress stepper, statutory document vault checklist, and correction resubmission form. |
| **`/school/appointments`** | Module C | Dynamic (SSR) | `app/school/appointments/page.tsx` | School representative admissions desk displaying incoming campus visit appointments, parent inquiries, and published reviews for official school replies. |
| **`/admin/applications`** | Module C | Dynamic (SSR) | `app/admin/applications/page.tsx` | Platform administrator review queue with executive metrics, status tabs (`UNDER_REVIEW`, `ACTION_REQUIRED`, etc.), and search. |
| **`/admin/applications/[id]`**| Module C | Dynamic (SSR) | `app/admin/applications/[id]/page.tsx`| Detailed institutional audit dossier inspecting statutory compliance certificates, representative contacts, and audit decision modal. |
| **`/admin/reviews`** | Module C | Dynamic (SSR) | `app/admin/reviews/page.tsx` | Admin moderation portal for reviewing pending parent feedback, community flags, and auto-blocked spam with risk score signals. |
| **`/admin/firebase-publish`** | Module C | Dynamic (Client Firebase) | `app/admin/firebase-publish/page.tsx` | Admin-only tool to mirror approved private Firebase school records into the public discovery collection. |
| **`/api/documents/upload`** | Module C | Dynamic API | `app/api/documents/upload/route.ts` | Private statutory certificate upload handler writing into `private_uploads/` outside `public/`. |
| **`/_not-found`** | Global | Static | Next.js Built-in | 404 boundary rendered when accessing non-existent routes or unapproved school slugs. |

---

## Route Parameter Contracts

### `/schools` Query Parameters
- `query` (`string`): Free-text matching name, description, city, address.
- `city` (`string`): Specific city filter (e.g. `Lahore`, `Karachi`, `Islamabad`).
- `curriculum` (`string | string[]`): Multi-select boards (`CAMBRIDGE`, `IB`, `FBISE`, `AKU_EB`, `MATRIC_FSC`).
- `schoolType` (`string | string[]`): Multi-select formats (`DAY`, `BOARDING`, `DAY_BOARDING`).
- `grade` (`string`): Grade level filter (`EARLY_YEARS`, `PRIMARY`, `MIDDLE`, `SECONDARY`, `SENIOR`).
- `maxFee` (`number`): Maximum annual tuition in PKR.
- `sort` (`string`): `recommended`, `fee_asc`, `fee_desc`, `established`.

### `/schools/[slug]` Path Parameters
- `slug` (`string`): Unique institutional URL slug (e.g. `aitchison-college-lahore`). If school is not approved, returns `notFound()`.

### `/admin/applications/[id]` Path Parameters
- `id` (`string`): School unique identifier (`cuid`).
