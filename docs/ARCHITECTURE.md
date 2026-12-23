# System Architecture — SchoolDekho

SchoolDekho is a **Modular Monolith** using the Next.js 14 App Router, TypeScript, and Tailwind CSS. Firebase Authentication, the named Firestore database, and Firebase Storage back public discovery and authenticated portals. Prisma/SQLite remains for local and legacy workflows, not the migrated portal persistence path.

---

## 1. Architectural Philosophy & Layer Decoupling

A modular monolith was selected to maximize developer velocity, type safety, and transactional consistency while maintaining clean boundaries between the UI, business logic, validation, and data access layers.

```mermaid
flowchart TD
    subgraph UI_Layer ["Next.js UI (app/* & components/*)"]
        PublicPages["Discovery and school profiles"]
        ParentPortal["/my-visits"]
        RepPortals["/school/application and /school/appointments"]
        AdminPortals["/admin/applications and /admin/reviews"]
    end

    subgraph Firebase_Access ["Firebase client repositories and validation"]
        SchoolRepo["Public school repository"]
        PortalRepos["Application, booking, and review repositories"]
        Auth["Firebase Auth and role gate"]
        Rules["Firestore Security Rules"]
    end

    subgraph Firebase_Data ["Shared Firebase project"]
        Firestore[("Named Firestore database")]
        Storage[("Firebase Storage")]
    end

    subgraph Legacy ["Local and legacy workflows"]
        Prisma["Prisma client"]
        SQLite[("prisma/dev.db")]
    end

    PublicPages --> SchoolRepo
    PublicPages --> PortalRepos
    ParentPortal --> Auth
    RepPortals --> Auth
    AdminPortals --> Auth
    ParentPortal --> PortalRepos
    RepPortals --> PortalRepos
    AdminPortals --> PortalRepos
    SchoolRepo --> Firestore
    SchoolRepo --> Storage
    PortalRepos --> Rules
    Rules --> Firestore
    Prisma --> SQLite
```

---

## 2. Layer Responsibilities

### 1. Presentation Layer (`app/*`, `components/*`)
- **Public Server Components**: Load approved public school and review records through typed Firebase repositories.
- **Authenticated Client Portals**: Resolve the signed-in Firebase account, then call portal repositories for data. Firestore Security Rules enforce authorization; a client-side role check is only a UX gate.
- **Rule**: Client components never import `@prisma/client`; all Firestore access goes through `lib/firebase/*` repositories and deployed rules.

### 2. Validation Layer (`lib/validation/school.ts`)
- Implements Zod schemas for discovery search parameters, multi-step application inputs, and administrative review decisions.
- Enforces strict constraints, such as mandatory non-empty justification reasons for rejections and correction requests.

### 3. Data Access Layer (`lib/firebase/*`)
- `schoolRepository.ts` reads only `APPROVED` public school mirrors and published public review mirrors.
- `applicationPortalRepository.ts` handles representative submissions, administrator decisions, status history, and approved-school publication.
- `bookingPortalRepository.ts` and `reviewPortalRepository.ts` handle authenticated parent, representative, and administrator portal operations.
- Strict Zod mappings prevent Prisma-only fields or unsupported enum values from being written to the shared Android/Web Firestore schema.

### 4. Database and Storage Layers
- The named Firestore database stores public approved-school mirrors, private representative records, parent bookings, inquiries, reviews, and status history. Firestore Security Rules are the authorization boundary for client SDK operations.
- Firebase Storage contains public school imagery and private verification documents; storage rules isolate private documents by UID and administrator role.
- Prisma/SQLite is retained for local and legacy development workflows and must not be assumed to exist on Vercel.
