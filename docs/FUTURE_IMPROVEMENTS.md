# Future Improvements & Architectural Evolution — SchoolDekho

This document outlines planned technical enhancements and feature additions prioritized for future iterations of SchoolDekho.

---

## 1. High-Priority Architectural Improvements

### 1. Hosted PostgreSQL & Connection Pooling
- Migrate datasource to hosted PostgreSQL using Prisma Accelerate or PgBouncer to manage high-concurrency read/write connection pools.
- Enable full-text search indexes using PostgreSQL `tsvector` and `pg_trgm` extensions for fuzzy school name matching.

### 2. NextAuth.js / Auth.js Integration
- Implement enterprise-grade authentication with Google OAuth and Magic Email Links for parents.
- Enforce Multi-Factor Authentication (MFA) via TOTP for platform verification officers.

### 3. Private S3 / Cloudflare R2 Document Vault
- Wire client-side direct uploads to private S3 buckets using 5-minute pre-signed upload URLs.
- Integrate automated PDF OCR extraction to pre-fill affiliation codes and expiration dates directly from scanned certificates.

---

## 2. Parent Experience Enhancements

### 1. Real-Time Tour Calendar Engine
- Allow school admissions teams to configure weekly tour slots (e.g. Tuesdays at 10:00 AM, Saturdays at 11:00 AM) with capacity limits.
- Automatically dispatch Google Calendar / iCal invitations to parents with campus parking guidelines and visitor badges.

### 2. Multi-School Comparison Tool
- Enable parents to select up to 3 shortlisted schools and view a side-by-side comparison table covering:
  - Annual Tuition Breakdown
  - Student-Teacher Ratios
  - Campus Acreage & Sports Infrastructure
  - Historical Board Examination Benchmarks

### 3. Parent Community & Verified Q&A
- Introduce a verified Q&A channel where prospective parents can post questions answered exclusively by verified enrolled parent ambassadors.
