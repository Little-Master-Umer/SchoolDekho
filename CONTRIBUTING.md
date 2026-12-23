# Contributing to SchoolDekho

Thank you for contributing to **SchoolDekho**. We are building a high-trust, editorial school discovery marketplace for parents navigating education decisions.

---

## Code of Conduct

All contributors and maintainers must uphold a professional, inclusive, and rigorous standard.

---

## Architectural Principles

1. **Separation of Layers**: Never query the database directly from UI presentation components. All queries belong in `lib/repositories/*.ts` or Server Actions in `app/actions/*.ts`.
2. **Server-Side Validation**: All user and administrator inputs must be parsed with Zod schemas defined in `lib/validation/school.ts`.
3. **Public Route Exposure**: Public routes (`/` and `/schools`) must only query approved, published schools (`status: 'APPROVED'`). Never rely on client-side filtering to conceal draft, rejected, or suspended schools.
4. **Design Integrity**: Follow the design system tokens:
   - Primary: Deep forest green (`forest-900`)
   - Surface / Canvas: Warm ivory (`ivory-100`, `ivory-50`)
   - Text: Rich charcoal (`charcoal-900`, `charcoal-800`), avoiding pure stark `#000000`
   - Accents: Restrained brass / amber (`brass-400`, `brass-500`)
   - Typography: Playfair Display for editorial headers, Plus Jakarta Sans for clean body.
5. **Documentation First**: Any change to schemas, workflows, or routes must be accompanied by updates to the respective documentation in `/docs` and `README.md`.

---

## Development Workflow

1. Clone or pull repository.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Synchronize local SQLite schema:
   ```bash
   npx prisma db push
   ```
4. Seed realistic mock institutions:
   ```bash
   npm run db:seed
   ```
5. Run the development server:
   ```bash
   npm run dev
   ```
6. Verify type safety and build:
   ```bash
   npx tsc --noEmit
   npm run build
   ```
