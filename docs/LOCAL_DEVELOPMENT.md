# Local Development Guide — SchoolDekho

This guide provides instructions for configuring and running SchoolDekho on a local developer workstation.

---

## 1. Prerequisites

- **Node.js**: `v18.17+` or `v20+` (Tested on `v24.11.1`).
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

### Step 3: Initialize Local SQLite Database
Generate the Prisma Client and synchronize the SQLite database schema (`prisma/dev.db`):
```bash
npx prisma generate
npx prisma db push
```

### Step 4: Seed Demonstration Data
Populate the local database with realistic premier schools, images, fees, facilities, and review queue dossiers:
```bash
npm run db:seed
```
*Expected Output:*
```text
Seeding SchoolDekho database...
Seeding completed successfully with 6 approved schools and 3 verification-state applications!
```

### Step 5: Start Development Server
```bash
npm run dev
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser.

---

## 3. Useful NPM Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts local Next.js development server with hot reload at `http://localhost:3000`. |
| `npm run build` | Compiles an optimized production build of all 8 routes. |
| `npm run start` | Starts production server using compiled `.next` artifacts. |
| `npm run db:seed` | Re-seeds the SQLite database idempotently using `tsx prisma/seed.ts`. |
| `npx prisma db push` | Pushes changes in `prisma/schema.prisma` directly to `prisma/dev.db`. |
| `npx prisma studio` | Opens interactive browser GUI to inspect and edit database records. |
| `npx tsc --noEmit` | Executes strict TypeScript compilation verification. |
