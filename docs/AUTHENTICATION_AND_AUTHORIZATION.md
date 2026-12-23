# Authentication & Authorization — SchoolDekho

This document outlines the user roles, access control boundaries, and demo persona mechanics implemented in SchoolDekho.

---

## 1. Role Taxonomy

The platform defines three core roles:

| Role | Target Actor | Permitted Routes & Capabilities |
| :--- | :--- | :--- |
| **`PARENT`** | Prospective parent or student guardian | - Browse public landing page (`/`)<br>- Search & filter approved directory (`/schools`)<br>- View approved school profiles (`/schools/[slug]`)<br>- Toggle shortlist favorites<br>- Submit campus tour requests (`VisitBookingModal`) |
| **`SCHOOL_REPRESENTATIVE`** | Institutional principal, director, or admissions head | - Access institutional onboarding wizard (`/school/register`)<br>- Monitor application lifecycle stepper (`/school/application`)<br>- View auditor deficiency feedback and resubmit corrections |
| **`PLATFORM_ADMIN`** | Platform compliance officer or verification auditor | - Access review queue (`/admin/applications`)<br>- Inspect school dossier & private statutory documents (`/admin/applications/[id]`)<br>- Execute binding review decisions (`APPROVE`, `REQUEST_CORRECTIONS`, `REJECT`, `SUSPEND`) |

---

## 2. Authorization Boundaries & Access Control

### Public Discovery Enforcement
- Public catalog and profile queries (`getPublishedSchools`, `searchPublishedSchools`, `getPublishedSchoolBySlug`) filter exclusively for `status: "APPROVED"`.
- Accessing `/schools/[slug]` for an unapproved institution returns a 404 `notFound()`, ensuring draft, pending, or suspended institutions are never revealed to prospective parents or search crawlers.

### Administrative Route Protection
- In the initial development release, reviewers can toggle between the three roles via the top `DemoRoleBar`.
- Future production hardening will enforce middleware guards verifying authenticated session JWTs with role claims (`PLATFORM_ADMIN`) before allowing requests to enter `/admin/*`.

---

## 3. Demo Persona Management (`lib/auth/demo-auth.ts`)

To enable seamless end-to-end evaluation without complex multi-tenant registration cycles:
- **Parent Persona**: `Dr. Asad Qureshi` (`user-parent-demo`) — Prospective Parent (Grade 7, Lahore)
- **Representative Persona**: `Hamza Tariq` (`user-rep-demo`), attached to *Cedar College Clifton Campus* (`school-demo-pending`) and *Greenwood Scholars Academy* (`school-demo-correction`).
- **Admin Persona**: `Tariq Mehmood Khan` (`user-admin-demo`), Senior Accreditation Officer (PEIRA / Inspection Directorate).
