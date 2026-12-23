# Deployment Guide — SchoolDekho

This document outlines the deployment strategy for SchoolDekho, covering both development hosting and the production architecture.

---

## 1. Hosting Architecture Overview

```mermaid
flowchart LR
    Users(["Prospective Parents & School Reps"]) --> CDN["Edge CDN / Vercel Edge Network"]
    CDN --> NextServer["Next.js Node.js Runtime (App Router)"]
    NextServer --> DB[("PostgreSQL Database (Neon / AWS RDS)")]
    NextServer --> Vault[("Private S3 Document Storage (Encrypted)")]
```

---

## 2. Production Deployment Steps (Vercel / Node Server)

### Step 1: Environment Variables
Configure the following environment variables in your deployment dashboard:
```env
NODE_ENV=production
DATABASE_URL="postgresql://user:password@host:5432/schooldekho?sslmode=require"
NEXT_PUBLIC_APP_URL="https://schooldekho.com"
```

### Step 2: Database Migration
In your deployment pipeline:
```bash
# Push schema migrations to production PostgreSQL
npx prisma migrate deploy
```

### Step 3: Build & Execution
```bash
npm run build
npm run start
```

---

## 3. SQLite Local Hosting Limitations

> [!CAUTION]
> The local SQLite database (`prisma/dev.db`) is strictly designed for local engineering and evaluation. SQLite cannot be deployed on ephemeral serverless platforms (such as Vercel or AWS Lambda) because the file system is read-only and ephemeral across instances.
>
> For production deployment, you must switch the Prisma datasource provider to `postgresql` as documented in `docs/DATABASE_DESIGN.md`.
