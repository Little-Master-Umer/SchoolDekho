# SchoolDekho Documentation Index

Welcome to the definitive documentation library for **SchoolDekho**, the premium school discovery and campus visit marketplace. Every guide below details implemented architectures, data schemas, security boundaries, and operational workflows.

---

## 1. Product & Architecture Foundations

| Document | Description |
| :--- | :--- |
| [PRODUCT_OVERVIEW.md](file:///d:/schooldekho/School%20app/docs/PRODUCT_OVERVIEW.md) | Vision, target personas, marketplace boundaries, and revenue model. |
| [REQUIREMENTS.md](file:///d:/schooldekho/School%20app/docs/REQUIREMENTS.md) | Functional & non-functional requirements, acceptance criteria, and explicit exclusions. |
| [ROADMAP.md](file:///d:/schooldekho/School%20app/docs/ROADMAP.md) | Delivered Phase 1 milestones, planned Phase 2 appointment calendar engine, and long-term expansion. |
| [ARCHITECTURE.md](file:///d:/schooldekho/School%20app/docs/ARCHITECTURE.md) | Modular monolith design, layer decoupling, request-response lifecycles, and scalability. |
| [ARCHITECTURE_DECISIONS.md](file:///d:/schooldekho/School%20app/docs/ARCHITECTURE_DECISIONS.md) | Architecture Decision Records (ADRs) covering Next.js App Router, SQLite local, Zod, and Framer Motion. |
| [TECH_STACK.md](file:///d:/schooldekho/School%20app/docs/TECH_STACK.md) | Framework versions, runtime dependencies, styling tokens, and toolchain configurations. |
| [PROJECT_STRUCTURE.md](file:///d:/schooldekho/School%20app/docs/PROJECT_STRUCTURE.md) | Directory taxonomy, layer boundaries, and file naming conventions. |

---

## 2. Database, Models & Data Access

| Document | Description |
| :--- | :--- |
| [DATABASE_DESIGN.md](file:///d:/schooldekho/School%20app/docs/DATABASE_DESIGN.md) | SQLite local configuration, Prisma ORM schema design, transactions, and PostgreSQL migration plan. |
| [FIREBASE_INTEGRATION.md](./FIREBASE_INTEGRATION.md) | Named Firestore database, Android-compatible school mapping, rules, Storage paths, and current migration boundary. |
| [DATA_MODEL.md](file:///d:/schooldekho/School%20app/docs/DATA_MODEL.md) | Entity relationship diagrams (Mermaid), field-level definitions, indexes, and constraints. |
| [API_AND_SERVER_ACTIONS.md](file:///d:/schooldekho/School%20app/docs/API_AND_SERVER_ACTIONS.md) | Server Actions, typed repositories, signature contracts, and revalidation logic. |
| [VALIDATION_RULES.md](file:///d:/schooldekho/School%20app/docs/VALIDATION_RULES.md) | Zod validation rules for discovery parameters, multi-step onboarding, and administrative decisions. |
| [FILE_STORAGE.md](file:///d:/schooldekho/School%20app/docs/FILE_STORAGE.md) | Private statutory document vault, MIME/size validation, and production S3 adapter blueprint. |

---

## 3. Security, Auth & Compliance

| Document | Description |
| :--- | :--- |
| [AUTHENTICATION_AND_AUTHORIZATION.md](file:///d:/schooldekho/School%20app/docs/AUTHENTICATION_AND_AUTHORIZATION.md) | Firebase Google sign-in, role lookup, ID-token session cookie, and Firestore access boundaries. |
| [SECURITY.md](file:///d:/schooldekho/School%20app/docs/SECURITY.md) | Threat models, statutory document protection, SSR data sanitization, and production security checklist. |

---

## 4. Frontend & Design System

| Document | Description |
| :--- | :--- |
| [DESIGN_SYSTEM.md](file:///d:/schooldekho/School%20app/docs/DESIGN_SYSTEM.md) | Palette tokens (Forest green, warm ivory, charcoal, brass), typography hierarchy, radii, and shadows. |
| [UI_UX_GUIDELINES.md](file:///d:/schooldekho/School%20app/docs/UI_UX_GUIDELINES.md) | Parent-centric discovery ergonomics, photographic composition rules, and responsive standards. |
| [ANIMATION_GUIDELINES.md](file:///d:/schooldekho/School%20app/docs/ANIMATION_GUIDELINES.md) | Motion principles using Framer Motion, transition curves, and `prefers-reduced-motion` compliance. |
| [ROUTES_AND_PAGES.md](file:///d:/schooldekho/School%20app/docs/ROUTES_AND_PAGES.md) | Inventory of public, representative, and administrative routes with server component classifications. |

---

## 5. Core Modules

| Document | Description |
| :--- | :--- |
| [MODULES/SCHOOL_DISCOVERY.md](file:///d:/schooldekho/School%20app/docs/MODULES/SCHOOL_DISCOVERY.md) | Module A: Editorial landing page, hero search, multi-faceted filtering, and shortlisting. |
| [MODULES/SCHOOL_PROFILES.md](file:///d:/schooldekho/School%20app/docs/MODULES/SCHOOL_PROFILES.md) | Module B: Photographic mosaic, fee breakdown tables, facilities matrix, and tour concierge modal. |
| [MODULES/SCHOOL_REGISTRATION.md](file:///d:/schooldekho/School%20app/docs/MODULES/SCHOOL_REGISTRATION.md) | Module C (Part 1): 5-step institutional onboarding wizard, document upload, and representative portal. |
| [MODULES/ADMIN_VERIFICATION.md](file:///d:/schooldekho/School%20app/docs/MODULES/ADMIN_VERIFICATION.md) | Module C (Part 2): Verification queue, audit dossier, mandatory justification dialogs, and publication toggling. |

---

## 6. Business Workflows & Lifecycles

| Document | Description |
| :--- | :--- |
| [WORKFLOWS/SCHOOL_ONBOARDING.md](file:///d:/schooldekho/School%20app/docs/WORKFLOWS/SCHOOL_ONBOARDING.md) | Sequence diagram and step-by-step walkthrough of school representative onboarding. |
| [WORKFLOWS/SCHOOL_VERIFICATION.md](file:///d:/schooldekho/School%20app/docs/WORKFLOWS/SCHOOL_VERIFICATION.md) | Auditor checklist, statutory certificates verification, and review committee protocols. |
| [WORKFLOWS/PUBLICATION_WORKFLOW.md](file:///d:/schooldekho/School%20app/docs/WORKFLOWS/PUBLICATION_WORKFLOW.md) | State transitions governing public search exposure and automatic unlisting rules. |
| [WORKFLOWS/APPLICATION_STATUS_LIFECYCLE.md](file:///d:/schooldekho/School%20app/docs/WORKFLOWS/APPLICATION_STATUS_LIFECYCLE.md) | State machine diagram: `DRAFT` → `SUBMITTED` → `UNDER_REVIEW` → `APPROVED` / `ACTION_REQUIRED` / `REJECTED` / `SUSPENDED`. |
| [WORKFLOWS/ERROR_HANDLING.md](file:///d:/schooldekho/School%20app/docs/WORKFLOWS/ERROR_HANDLING.md) | Graceful error recovery, validation feedback, not-found boundaries, and SSR fallbacks. |

---

## 7. Development, Testing & Operations

| Document | Description |
| :--- | :--- |
| [LOCAL_DEVELOPMENT.md](file:///d:/schooldekho/School%20app/docs/LOCAL_DEVELOPMENT.md) | Local prerequisites, environment setup, database generation, seeding, and execution commands. |
| [TESTING_STRATEGY.md](file:///d:/schooldekho/School%20app/docs/TESTING_STRATEGY.md) | Strict TypeScript verification, Prisma validation, build verification, and end-to-end user journeys. |
| [DEPLOYMENT.md](file:///d:/schooldekho/School%20app/docs/DEPLOYMENT.md) | Production deployment architecture, Vercel/Node hosting, containerization, and PostgreSQL setup. |
| [KNOWN_LIMITATIONS.md](file:///d:/schooldekho/School%20app/docs/KNOWN_LIMITATIONS.md) | Explicitly cataloged constraints (SQLite concurrency, simulated vault, mock appointment engine). |
| [FUTURE_IMPROVEMENTS.md](file:///d:/schooldekho/School%20app/docs/FUTURE_IMPROVEMENTS.md) | Post-MVP enhancements: Real calendar sync, parent review verification, and virtual 3D tour integrations. |
