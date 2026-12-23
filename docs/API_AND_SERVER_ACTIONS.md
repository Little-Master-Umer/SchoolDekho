# API & Server Actions — SchoolDekho

SchoolDekho uses **Next.js Server Actions** (`"use server"`) for mutations and typed **Server Repositories** for data fetching, eliminating traditional REST boilerplate while enforcing end-to-end type safety.

---

## 1. Server Actions (`app/actions/applicationActions.ts`)

### `submitNewApplicationAction(data, userId)`
- **Purpose**: Creates a new school onboarding application with `SUBMITTED` status.
- **Parameters**:
  - `data`: `FullSchoolApplicationInput` (validated by `FullSchoolApplicationSchema`).
  - `userId`: `string` (ID of the submitting representative).
- **Return Type**:
  ```ts
  Promise<{ success: boolean; schoolId?: string; slug?: string; error?: string }>
  ```
- **Side Effects**: Invalidates `/admin/applications` and `/school/application` paths.

### `resubmitCorrectionsAction(input, userId)`
- **Purpose**: Allows a school representative to respond to an `ACTION_REQUIRED` notice with updated school fields, an optional newly uploaded certificate, and mandatory clarification notes.
- **Parameters**:
  - `input`: `CorrectionResubmissionInput` (validated by `CorrectionResubmissionSchema`)
  - `userId`: `string`
- **Return Type**:
  ```ts
  Promise<{ success: boolean; schoolId?: string; error?: string }>
  ```
- **Side Effects**: Transitions status back to `SUBMITTED`; logs history; revalidates admin and representative paths.

### `submitAdminDecisionAction(input, reviewerId)`
- **Purpose**: Executes an administrative compliance decision (`UNDER_REVIEW`, `APPROVED`, `ACTION_REQUIRED`, `REJECTED`, `SUSPENDED`).
- **Parameters**:
  - `input`: `AdminReviewDecisionInput` (validated by `AdminReviewDecisionSchema`).
  - `reviewerId`: `string` (ID of the auditor).
- **Return Type**:
  ```ts
  Promise<{ success: boolean; schoolId?: string; status?: string; error?: string }>
  ```
- **Side Effects**: Atomic transaction updating `School`, creating `VerificationReview`, and appending `ApplicationStatusHistory`. Revalidates `/`, `/schools`, `/schools/[slug]`, and `/admin/*`.

### `verifyDocumentAction(documentId, schoolId, verificationStatus, rejectionReason?)`
- **Purpose**: Marks an individual `SchoolDocument` as `VERIFIED` or `REJECTED` (mandatory reason when flagging deficiency).
- **Return Type**:
  ```ts
  Promise<{ success: boolean; error?: string }>
  ```

---

## 2. HTTP Route Handlers

### `POST /api/documents/upload` (`app/api/documents/upload/route.ts`)
- Validates `multipart/form-data` certificate uploads (`application/pdf`, `image/jpeg`, `image/png`, `<= 10 MB`), writes the binary into `private_uploads/` (outside `public/`), and returns safe metadata + `private-vault://...` storage reference.

---

## 2. Server Repositories (`lib/repositories/*`)

### `schoolRepository.ts` (Public Discovery & Profiles)
- `getPublishedSchools(limit = 12)`: Retrieves approved institutions with image and fee relations.
- `getFeaturedSchools(limit = 4)`: Retrieves approved schools where `isFeatured === true`.
- `searchPublishedSchools(filters)`: Executes multi-attribute query on approved schools matching query string, city, curricula, formats, and tuition brackets.
- `getPublishedSchoolBySlug(slug)`: Retrieves single approved school with complete campus, facilities, fees, and image relations. Returns `null` if unapproved.
- `getRelatedSchools(currentSchoolId, city, curriculum, limit = 3)`: Contextual recommendations for similar approved schools.
- `getDistinctCities()`: Returns alphabetical list of cities containing approved schools.

### `applicationRepository.ts` (Representative Operations)
- `createSchoolApplication(data, representativeUserId)`: Executes atomic multi-table creation transaction.
- `getApplicationsForRepresentative(userId)`: Retrieves all school applications linked to a representative user.
- `getApplicationForRepresentative(userId)`: Retrieves the primary/latest school application linked to a representative user.
- `resubmitApplicationWithCorrections(input, userId)`: Updates school fields, attaches optional replacement certificate, and transitions status back to `SUBMITTED`.

### `adminRepository.ts` (Compliance & Auditing)
- `getApplicationMetrics()`: Returns counts for total, submitted, in-review, action-required, approved, rejected, and suspended.
- `getApplicationsForReview(filterStatus?, search?)`: Queries queue with optional status and search filters.
- `getApplicationDossierById(id)`: Retrieves comprehensive dossier including private document vault files and complete audit history.
- `executeApplicationReviewDecision(input, reviewerId)`: Executes transactional decision logic.
- `updateDocumentVerificationStatus(documentId, verificationStatus, rejectionReason?)`: Updates individual certificate verification state.
