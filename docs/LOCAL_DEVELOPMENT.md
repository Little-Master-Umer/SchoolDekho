# Local Development Guide — SchoolDekho

This guide provides instructions for configuring and running SchoolDekho on a local developer workstation.

---

## 1. Prerequisites

- **Node.js**: `v24.12+` (required by the current Firebase SDK dependency tree).
- **npm**: `v9+` or `v10+` (Tested on `11.6.2`).
- **Git**: `v2.40+`.

---

## 2. Step-by-Step Setup

### Step 1: Clone or Navigate to Directory
```bash
cd "d:/schooldekho/School app"
```

### Step 2: Install NPM Dependencies
```bash
npm install
```

### Step 3: Configure Firebase Web App
Copy `.env.example` to `.env.local`. The Firebase Web API key and **Web App ID** for the registered Web app are already filled in; do not replace the Web App ID with an Android app ID or OAuth client ID. Add localhost and production hostnames to Authentication → Authorized domains and enable Google sign-in.

The named Firestore database ID has a code fallback matching this project's configured database, so it does not need to be repeated in `.env.local`.

### Step 4: Initialize Legacy Local SQLite Database
Generate the Prisma Client and synchronize the SQLite database schema (`prisma/dev.db`):
```bash
npx prisma generate
npx prisma db push
```

### Step 5: Seed Remaining Prisma-Backed Demo Workflows
Populate the local database for legacy workflows that have not yet been migrated to Firestore:
```bash
npm run db:seed
```
*Expected Output:*
```text
Seeding SchoolDekho database...
Seeding completed successfully with 6 approved schools and 3 verification-state applications!
```

### Step 6: Start Development Server
```bash
npm run dev
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser.

---

## 3. Useful NPM Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts local Next.js development server with hot reload at `http://localhost:3000`. |
| `npm run build` | Regenerates Prisma Client, then compiles the optimized production build. |
| `npm run start` | Starts production server using compiled `.next` artifacts. |
| `npm run db:seed` | Re-seeds the SQLite database idempotently using `tsx prisma/seed.ts`. |
| `npm run test:schema` | Tests validation/mapping of Web school applications to the Firestore contract. |
| `npx prisma db push` | Pushes changes in `prisma/schema.prisma` directly to `prisma/dev.db`. |
| `npx prisma studio` | Opens interactive browser GUI to inspect and edit database records. |
| `npx tsc --noEmit` | Executes strict TypeScript compilation verification. |
