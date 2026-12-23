# Module B: School Profile Dossiers — SchoolDekho

Module B renders the dynamic institutional profile dossier at `/schools/[slug]`.

---

## 1. Architectural Scope & Route

- **Route**: `/schools/[slug]`
- **Rendering**: Dynamic Server Component with Next.js ISR/SSR.
- **Access Rule**: Only schools with `status === 'APPROVED'` are resolvable. Any request for an unapproved slug triggers `notFound()`.

---

## 2. Dossier Sections & Components

### 1. Photographic Mosaic (`components/profile/PhotoMosaic.tsx`)
- 5-image balanced mosaic layout inspired by luxury travel platforms.
- Interactive lightbox modal displaying high-resolution campus captures categorized by area (Campus, Classrooms, Library, Labs, Sports) with keyboard navigation and captions.

### 2. Institutional Overview & Core Metrics
- Full narrative description of pedagogy, history, and community ethos.
- 4-column metric grid: Curriculum, Faculty-Student Ratio, Campus Acreage, Format & Gender Policy.

### 3. Transparent Fee Schedule (`components/profile/FeeTable.tsx`)
- Itemized tabular breakdown by grade cohort (e.g. Early Years, Primary, Middle, Senior IB).
- Annual tuition, one-time admission levies, refundable security deposits, and transport allowances.
- Billing frequency disclosure (Annual, Quarterly, Monthly).

### 4. Categorized Campus Facilities (`components/profile/FacilityGrid.tsx`)
- Structured amenities categorized into Academics, Athletics, Creative Arts, Wellness, and Infrastructure.
- Lucide React icon badges with "Signature" highlights.

### 5. Private Campus Tour Concierge (`components/profile/VisitBookingModal.tsx`)
- Prominent booking trigger on the sticky right action card.
- Modal captures preferred tour window (Weekday Morning, Afternoon, Saturday Open House), target grade, and parent contact information.
- Shows instant confirmation receipt detailing direct coordination with the Head of Admissions.

### 6. Contextual Related Recommendations
- Queries up to 3 other verified institutions in the same metropolitan area or curriculum.
