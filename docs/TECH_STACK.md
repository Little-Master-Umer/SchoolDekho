# Technology Stack — SchoolDekho

This document outlines the core runtime and development dependencies utilized in SchoolDekho.

---

## Core Technologies

| Category | Technology | Version | Purpose / Role |
| :--- | :--- | :--- | :--- |
| **Framework** | Next.js (App Router) | `14.2.35` | Server-side rendering, React Server Components, Server Actions, file-based routing. |
| **UI Library** | React | `18.3.1` | Core declarative component rendering engine. |
| **Language** | TypeScript | `5.4.5` | Strict static typing, type generation, compile-time safety. |
| **Styling** | Tailwind CSS | `3.4.4` | Utility-first styling with custom editorial tokens (`forest`, `ivory`, `charcoal`, `brass`). |
| **Iconography** | Lucide React | `0.400.0` | Accessible SVG icons for navigation, facilities, and trust badges. |
| **Animations** | Framer Motion | `11.3.0` | Fluid staggered entrances, hover zooms, status transitions, and modal animations. |
| **ORM** | Prisma ORM | `5.22.0` | Legacy/local relational schema, typed query generation, migrations, and seeding. |
| **Portal Database** | Cloud Firestore | Named database | Shared Android/Web public school, booking, inquiry, application, and review data; access is enforced by Firestore Rules. |
| **Local Database** | SQLite | Built-in | Legacy/local development database (`prisma/dev.db`); not the portal persistence layer on Vercel. |
| **Client Identity & Storage** | Firebase JS SDK | `13.5.1` | Google Authentication, named Firestore database, and Firebase Storage integration. |
| **Form Management**| React Hook Form | `7.52.0` | High-performance uncontrolled form state management. |
| **Validation** | Zod | `3.23.8` | Schema validation for search queries, onboarding forms, and admin review decisions. |
| **Execution** | tsx | `4.16.0` | TypeScript execution tool for Prisma database seed script. |

---

## Browser & Device Support

- **Modern Evergreen Browsers**: Chrome 90+, Safari 15+, Firefox 90+, Edge 90+.
- **Mobile Viewports**: Optimized for iOS Safari and Android Chrome from 360px width upwards.
- **Motion Accessibility**: Supports `prefers-reduced-motion` media query.
- **Node.js**: `24.12+` is required by the current Firebase SDK dependency tree.
