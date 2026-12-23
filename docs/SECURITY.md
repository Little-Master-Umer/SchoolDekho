# Security & Compliance Architecture — SchoolDekho

This document outlines the security architecture, threat model, data isolation principles, and pre-production security requirements for SchoolDekho.

---

## 1. Statutory Document Vault & Confidentiality

Institutions submit sensitive corporate, regulatory, and financial records during accreditation:
- Central Board of Secondary Education / CISCE Affiliation Grant Orders
- State Department of Education No Objection Certificates (NOC)
- Municipal Chief Fire Officer Safety & Hydrant Clearances
- Land Title Deeds and Registered Long-Term Leases

### Confidentiality Rules:
1. **Zero Public Static Exposure**: Certificates are never placed in Next.js `/public` static asset directories.
2. **Metadata-Only DB Storage**: The database records filename, document type, file size in KB, MIME type, and private storage references.
3. **Restricted Inspection**: Document metadata and references are only retrievable through authorized administrative review routes (`/admin/applications/[id]`).

---

## 2. Server-Side Validation & Input Sanitization

- **All Form Submissions Enforce Zod**: Client-side validation in `MultiStepApplicationForm.tsx` is paired with server-side validation in `app/actions/applicationActions.ts`.
- **Injection Prevention**: Prisma ORM uses parameterized SQL queries under the hood, neutralizing SQL injection vectors.
- **Slug Generation**: Slugs are generated server-side using strict lowercase alphanumeric regex patterns (`/[^a-z0-9]+/g`), preventing path traversal or URL manipulation.

---

## 3. Data Exposure Rules (Public vs Administrative)

| Data Entity | Exposed on Public Routes (`/`, `/schools/*`) | Exposed in Admin Dossier (`/admin/*`) |
| :--- | :---: | :---: |
| School Name, Tagline, Description | Yes | Yes |
| Campus Photography Gallery | Yes | Yes |
| Tuition & Itemized Fee Schedules | Yes | Yes |
| Campus Infrastructure Amenities | Yes | Yes |
| Approved Status Badge | Yes | Yes |
| Pending / In-Review Application Data | **No (404)** | Yes |
| Rejected / Deficient Dossier Data | **No (404)** | Yes |
| Statutory Certificates (NOC, Fire Certs)| **No** | Yes |
| Internal Auditor Notes | **No** | Yes |
| Filing Representative Contact Details | **No** | Yes |

---

## 4. Known Security Limitations & Production Hardening Checklist

> [!WARNING]
> The current version utilizes a development demo authentication bar (`DemoRoleBar`) and simulated local document storage keys. Before production public deployment, the following hardening steps are mandatory:

- [ ] **Production Auth Provider**: Replace demo switcher with NextAuth.js or Clerk enforcing session cookies and CSRF protection.
- [ ] **Cloud Storage with Pre-signed URLs**: Transition document uploads to AWS S3 or Cloudflare R2 with expiring pre-signed read URLs (e.g. 15-minute TTL) issued exclusively to verified administrators.
- [ ] **Rate Limiting**: Implement Upstash Redis rate limiting on Server Actions (`submitNewApplicationAction`, `resubmitCorrectionsAction`) to prevent denial-of-service spam.
- [ ] **Database Encryption**: Enforce TLS encryption on PostgreSQL database connections (`sslmode=require`).
