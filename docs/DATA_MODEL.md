# Data Model & Schema Reference — SchoolDekho

This document details the relational entity structure, constraints, and field types in the SchoolDekho schema.

---

## 1. Entity-Relationship Diagram

```mermaid
erDiagram
    User ||--o{ SchoolMembership : "holds"
    User ||--o{ VerificationReview : "conducts"
    User ||--o{ ApplicationStatusHistory : "transitions"

    School ||--o| SchoolCampus : "possesses"
    School ||--o{ SchoolMembership : "has representatives"
    School ||--o{ SchoolDocument : "submits"
    School ||--o{ VerificationReview : "receives"
    School ||--o{ SchoolFee : "declares"
    School ||--o{ SchoolFacility : "features"
    School ||--o{ SchoolGradeOffering : "offers"
    School ||--o{ SchoolImage : "showcases"
    School ||--o{ ApplicationStatusHistory : "tracks"

    School {
        string id PK
        string slug UK
        string name
        string schoolType
        string boardCurriculum
        string status
        int minAnnualFee
        int maxAnnualFee
        boolean isFeatured
    }

    SchoolCampus {
        string id PK
        string schoolId FK
        float totalAreaAcres
        int smartClassrooms
        int laboratoriesCount
        int libraryBookCount
    }

    SchoolDocument {
        string id PK
        string schoolId FK
        string documentType
        string fileName
        string fileUrl
        string verificationStatus
    }

    VerificationReview {
        string id PK
        string schoolId FK
        string reviewerId FK
        string decision
        string reason
        string internalNotes
    }

    SchoolFee {
        string id PK
        string schoolId FK
        string gradeLevel
        int annualTuition
        int admissionFee
        int securityDeposit
    }
```

---

## 2. Model Definitions

### `School` (Central Entity)
| Field | Type | Attributes | Description |
| :--- | :--- | :--- | :--- |
| `id` | `String` | `@id @default(cuid())` | Unique institutional identifier. |
| `slug` | `String` | `@unique` | URL slug used in `/schools/[slug]`. |
| `name` | `String` | Required | Registered institutional title. |
| `tagline` | `String` | Required | Concise pedagogical motto. |
| `description` | `String` | Required | Comprehensive ethos and campus narrative. |
| `schoolType` | `String` | Required | `DAY`, `BOARDING`, `DAY_BOARDING`. |
| `genderPolicy` | `String` | Default: `CO_ED` | `CO_ED`, `BOYS_ONLY`, `GIRLS_ONLY`. |
| `boardCurriculum` | `String` | Required | `CAMBRIDGE`, `IB`, `FBISE`, `AKU_EB`, `MATRIC_FSC`. |
| `establishedYear` | `Int` | Required | Year of official founding. |
| `studentTeacherRatio`| `String` | Default: `15:1` | Faculty allocation ratio (e.g. `10:1`). |
| `status` | `String` | Default: `DRAFT` | `DRAFT`, `SUBMITTED`, `UNDER_REVIEW`, `APPROVED`, `ACTION_REQUIRED`, `REJECTED`, `SUSPENDED`. |
| `isFeatured` | `Boolean` | Default: `false` | Highlighted on homepage curated selection. |
| `minAnnualFee` | `Int` | Default: `0` | Lower bound of tuition bracket in PKR. |
| `maxAnnualFee` | `Int` | Default: `0` | Upper bound of tuition bracket in PKR. |
| `coverImage` | `String` | Required | Primary photographic landscape view. |

### `SchoolDocument` (Statutory Vault)
| Field | Type | Attributes | Description |
| :--- | :--- | :--- | :--- |
| `id` | `String` | `@id @default(cuid())` | Unique document record ID. |
| `schoolId` | `String` | Foreign Key | References `School(id)` on cascade delete. |
| `documentType` | `String` | Required | `AFFILIATION_CERTIFICATE`, `NOC_STATE`, `FIRE_SAFETY_CERT`, `LAND_REGISTRATION`. |
| `fileName` | `String` | Required | Original upload filename. |
| `fileUrl` | `String` | Required | Encrypted/safe vault path (never publicly leaked). |
| `fileSizeKb` | `Int` | Required | File size in kilobytes. |
| `verificationStatus` | `String` | Default: `PENDING` | `PENDING`, `VERIFIED`, `REJECTED`. |
| `rejectionReason` | `String?` | Optional | Specific auditor notes if document is rejected. |

### `VerificationReview` (Audit Records)
| Field | Type | Attributes | Description |
| :--- | :--- | :--- | :--- |
| `id` | `String` | `@id @default(cuid())` | Review event ID. |
| `schoolId` | `String` | Foreign Key | References `School(id)`. |
| `reviewerId` | `String` | Foreign Key | References `User(id)` who executed the review. |
| `decision` | `String` | Required | `APPROVED`, `REJECTED`, `ACTION_REQUIRED`, `SUSPENDED`. |
| `reason` | `String?` | Mandatory on reject | Formal justification communicated to applicant. |
| `internalNotes` | `String?` | Optional | Confidential internal compliance audit notes. |
| `createdAt` | `DateTime` | `@default(now())` | Immutable audit timestamp. |
