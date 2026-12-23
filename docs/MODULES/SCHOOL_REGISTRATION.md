# Module C (Part 1): School Registration & Onboarding — SchoolDekho

This document details the institutional onboarding flow, multi-step application wizard, and representative status management portal.

---

## 1. Routes & Purpose

- **`/school/register`**: Public onboarding gateway introducing institutional listing benefits and hosting `MultiStepApplicationForm`.
- **`/school/application`**: Representative portal tracking live verification progress, auditor deficiency notes, and resubmissions.

---

## 2. 5-Step Application Wizard (`components/application/MultiStepApplicationForm.tsx`)

1. **Step 1: Institutional Identity & Board Affiliations**:
   - Official School Name, Tagline, Overview, Board Curriculum, School Format, Gender Policy, Established Year, Faculty Ratio, Academic Session, Website.
2. **Step 2: Location, Campus & Contacts**:
   - Street Address, City, State, Pincode, Admissions Phone, Email, Campus Acreage, Photographic Cover URL.
3. **Step 3: Offerings & Fee Schedules**:
   - Min/Max Annual Tuition Bracket, Grade Offerings multi-select, Signature Facilities multi-select.
4. **Step 4: Statutory Compliance & Evidence Documents**:
   - Upload of Affiliation Grant, State Education NOC, Fire Safety Clearance.
5. **Step 5: Review & Authorize**:
   - Comprehensive summary check before formal submission to the statutory verification queue.

---

## 3. Representative Dashboard (`app/school/application/page.tsx`)

- **Status Stepper (`components/application/StatusTimeline.tsx`)**:
  - Displays lifecycle progression (`SUBMITTED` → `UNDER_REVIEW` → `APPROVED` / `ACTION_REQUIRED` / `REJECTED`).
  - Renders auditable event history showing timestamps and actor notes.
- **Correction Request Banner (`components/application/CorrectionBanner.tsx`)**:
  - Displays when application is in `ACTION_REQUIRED`.
  - Prompts representative with auditor's specific deficiency feedback.
  - Interactive form to enter clarification notes and resubmit for committee re-audit.
- **Document Vault Checklist**:
  - Displays status of submitted certificates (`VERIFIED`, `PENDING`, `DEFICIENT`).
