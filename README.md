# SchoolDekho — Premium School Discovery Marketplace

[![Next.js](https://img.shields.io/badge/Next.js-14.2-black?style=flat&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.4-blue?style=flat&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-3.4-38bdf8?style=flat&logo=tailwind-css)](https://tailwindcss.com/)
[![Prisma ORM](https://img.shields.io/badge/Prisma-5.22-2D3748?style=flat&logo=prisma)](https://www.prisma.io/)
[![License](https://img.shields.io/badge/License-Proprietary-forest.svg)](LICENSE)

**SchoolDekho** is a high-end school discovery and campus-visit marketplace designed specifically for parents in Pakistan searching for premier educational institutions (Cambridge O/A Levels, IB, Federal Board FBISE, Aga Khan Board AKU-EB, Matric/FSc). Inspired by the discovery and booking experience of Airbnb, it pairs photographic editorial presentation with transparent PKR annual fee structures and an end-to-end statutory verification lifecycle.

---

## Key Highlights

- **Parent-Centric Editorial Discovery**: Warm ivory canvas (`#FAF8F2`), deep forest green identity (`#183A2D`), rich charcoal typography, and restrained brass accents.
- **Three Fully Functional Core Modules**:
  1. **Module A (Public School Discovery)**: Photographic search with Pakistani city selectors, quick filters (Cambridge, IB, FBISE, Boarding), live multi-faceted filters (including offered grades and PKR fee brackets), sorting, persistent shortlists, `/my-visits` Parent Hub, and `/compare` side-by-side matrix.
  2. **Module B (School Dossier Pages)**: Adaptive photographic mosaic layout with full gallery lightbox, itemized PKR fee schedules, categorized facilities, admission requirements, persisted campus tour booking, direct admissions inquiries, and spam-protected parent reviews.
  3. **Module C (Registration, Admissions Desk & Verification)**: 5-step onboarding wizard, isolated private document vault upload (`private_uploads/`), representative status tracker & `/school/appointments` desk (manage visits, inquiries, and review replies), plus admin queues (`/admin/applications` and `/admin/reviews` spam/flag moderation).
- **Strict Separation of Concerns**: Modular monolith architecture decoupling presentation components from typed repository queries and Prisma ORM. Unapproved schools are never exposed to public routes.

---

## Quick Start (Local Development)

### 1. Prerequisites
- Node.js `v18+` (Tested on `v24.11.1`)
- npm `v10+` (Tested on `11.6.2`)

### 2. Setup Commands
```bash
# Clone and enter workspace
cd "d:/schooldekho/School app"

# Install dependencies
npm install

# Synchronize local SQLite database (prisma/dev.db)
npx prisma db push

# Seed realistic premier schools and review dossiers
npm run db:seed

# Start development server
npm run dev
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser.

---

## Interactive Demo Personas

SchoolDekho includes a top **Demo Persona Switcher** enabling reviewers to test all three user journeys:
1. **Parent Persona** (`Dr. Asad Qureshi`): Search schools across Lahore, Karachi, Islamabad, and Rawalpindi, filter by PKR tuition, toggle favorites, and request campus tours.
2. **School Representative** (`Hamza Tariq`): Access `/school/application`, view live verification progress, switch between institutional filings, and resubmit requested corrections with updated certificates.
3. **Verification Officer / Admin** (`Tariq Mehmood Khan`): Access `/admin/applications`, inspect private statutory documents, verify or flag individual certificates, and approve or reject applications with mandatory justifications.

---

## Verification & Quality Checks

```bash
# Type check strictly (Zero errors)
npx tsc --noEmit

# Production Build (8/8 routes compiled)
npm run build
```

---

## Comprehensive Documentation

Detailed architectural and operational documentation is available in the [`/docs`](file:///d:/schooldekho/School%20app/docs/INDEX.md) directory:

- **[Product Overview](file:///d:/schooldekho/School%20app/docs/PRODUCT_OVERVIEW.md)** & **[Requirements](file:///d:/schooldekho/School%20app/docs/REQUIREMENTS.md)**
- **[System Architecture](file:///d:/schooldekho/School%20app/docs/ARCHITECTURE.md)** & **[Architecture Decision Records](file:///d:/schooldekho/School%20app/docs/ARCHITECTURE_DECISIONS.md)**
- **[Database Design](file:///d:/schooldekho/School%20app/docs/DATABASE_DESIGN.md)** & **[Data Model](file:///d:/schooldekho/School%20app/docs/DATA_MODEL.md)**
- **[Security & Authorization](file:///d:/schooldekho/School%20app/docs/SECURITY.md)**
- **[Design System](file:///d:/schooldekho/School%20app/docs/DESIGN_SYSTEM.md)** & **[Motion Guidelines](file:///d:/schooldekho/School%20app/docs/ANIMATION_GUIDELINES.md)**
- **[Module Breakdown](file:///d:/schooldekho/School%20app/docs/MODULES/SCHOOL_DISCOVERY.md)** & **[Workflows](file:///d:/schooldekho/School%20app/docs/WORKFLOWS/APPLICATION_STATUS_LIFECYCLE.md)**
- **[Future Roadmap](file:///d:/schooldekho/School%20app/docs/ROADMAP.md)** & **[Known Limitations](file:///d:/schooldekho/School%20app/docs/KNOWN_LIMITATIONS.md)**

For engineering guidelines and AI pair programming instructions, refer to **[AGENTS.md](file:///d:/schooldekho/School%20app/AGENTS.md)**.
