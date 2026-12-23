# Module A: Public School Discovery — SchoolDekho

Module A powers the public discovery experience for parents seeking verified educational institutions.

---

## 1. Scope & Routes

- **Landing Page (`/`)**: High-impact editorial discovery, hero search, curated selection, value narrative, curriculum comparison, and institutional partner invitation.
- **Search & Catalog Directory (`/schools`)**: Multi-attribute search engine with live filtering, sorting, responsive grid, and persistent favorites.

---

## 2. Key Features

### Editorial Hero Search (`components/discovery/HeroSearch.tsx`)
- Headline crafted for parents: *"Discover Pakistan’s premier campuses where your child will thrive."*
- Integrated dual search bar: School name / keywords input + Pakistan metro selector dropdown.
- Quick filter pills for popular pathways: `Cambridge (O/A Levels)`, `IB World Schools`, `Federal Board (FBISE)`, `Heritage Boarding`, `Day Schools`.
- Trust check badges: Statutory Audited, Transparent PKR Fees, Curated Visits.

### Search & Filtering Engine (`components/discovery/SchoolCatalog.tsx`)
- **Multi-Faceted Sidebar Filters**:
  - Pakistan Metro / Region selector (`Lahore`, `Karachi`, `Islamabad`, `Rawalpindi`).
  - Offered Grade Level selector (`Early Years`, `Primary`, `Middle`, `O-Levels / Matric`, `A-Levels / FSc / IBDP`).
  - Curriculum boards (multi-select: `Cambridge`, `IB`, `FBISE`, `AKU-EB`, `Matric / FSc`).
  - School formats (multi-select: `Day School`, `Residential Boarding`, `Day-Boarding`).
  - Maximum annual tuition range slider (Rs. 1.5 Lakh to Rs. 12 Lakh+).
  - Shortlisted-only toggle and clear-all reset controls.
- **Sorting Modes**:
  - `recommended`: Prioritizes `isFeatured` schools, then newest additions.
  - `fee_asc`: Tuition low-to-high.
  - `fee_desc`: Tuition high-to-low.
  - `established`: Oldest heritage schools first.

### Responsive School Card (`components/discovery/SchoolCard.tsx`)
- Photographic ratio `16:10` with subtle hover zoom.
- Interactive favorite toggle with persistent browser storage.
- Verified institutional badge.
- City and established year overlay.
- Student-teacher ratio, curriculum, format, annual fee bracket, and signature facilities.

---

## 3. Data Flow & Security

```text
Browser URL (/schools?curriculum=CAMBRIDGE&city=Lahore)
       │
       ▼
app/schools/page.tsx (Server Component)
       │ Parses params with Zod (SchoolSearchSchema)
       ▼
lib/repositories/schoolRepository.ts (searchPublishedSchools)
       │ Enforces { where: { status: "APPROVED", ... } }
       ▼
Prisma ORM -> SQLite (prisma/dev.db)
```

> [!IMPORTANT]
> Unapproved schools (`DRAFT`, `SUBMITTED`, `UNDER_REVIEW`, `ACTION_REQUIRED`, `REJECTED`, `SUSPENDED`) are filtered out at the SQL level. They never enter the React component tree.
