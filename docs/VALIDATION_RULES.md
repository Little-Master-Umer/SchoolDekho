# Validation Rules & Schemas — SchoolDekho

SchoolDekho enforces strict domain validation using **Zod** (`lib/validation/school.ts`) on both the client (via React Hook Form) and the server (via Next.js Server Actions).

---

## 1. Discovery Search Schema (`SchoolSearchSchema`)

| Field | Type | Constraint | Description |
| :--- | :--- | :--- | :--- |
| `query` | `string?` | Optional | Free-text search matching name, tagline, description, address, and city. |
| `city` | `string?` | Optional | Target Pakistani metropolitan area (e.g. `Lahore`, `Karachi`, `Islamabad`). |
| `curriculum` | `array?` | Elements in `CAMBRIDGE`, `IB`, `FBISE`, `AKU_EB`, `MATRIC_FSC` | Multi-select curriculum boards. |
| `schoolType` | `array?` | Elements in `DAY`, `BOARDING`, `DAY_BOARDING` | Multi-select school formats. |
| `minFee` | `number?` | Non-negative integer | Lower bound tuition in PKR. |
| `maxFee` | `number?` | Non-negative integer | Upper bound tuition in PKR. |
| `grade` | `string?` | Optional | Offered grade level token (`EARLY_YEARS`, `PRIMARY`, `MIDDLE`, `SECONDARY`, `SENIOR`). |
| `sort` | `enum` | Default: `recommended` | Options: `recommended`, `fee_asc`, `fee_desc`, `established`. |

---

## 2. Multi-Step School Application Schema (`FullSchoolApplicationSchema`)

### Step 1: Identity & Affiliation
- `name`: String, minimum 3, maximum 120 characters.
- `tagline`: String, minimum 5, maximum 200 characters.
- `description`: String, minimum 20, maximum 2000 characters.
- `schoolType`: Enum (`DAY`, `BOARDING`, `DAY_BOARDING`).
- `genderPolicy`: Enum (`CO_ED`, `BOYS_ONLY`, `GIRLS_ONLY`).
- `boardCurriculum`: Enum (`CAMBRIDGE`, `IB`, `FBISE`, `AKU_EB`, `MATRIC_FSC`).
- `establishedYear`: Integer between 1800 and current year.
- `studentTeacherRatio`: Regex format `/^\d{1,2}:\d{1,2}$/` (e.g. `12:1`).
- `website`: Valid URL or empty string.

### Step 2: Location & Physical Campus
- `address`: String, minimum 5, maximum 300 characters.
- `city`: String, minimum 2, maximum 60 characters.
- `state`: String, minimum 2, maximum 60 characters.
- `pincode`: Regex format `/^\d{5}$/` (strictly 5 numeric digits for Pakistan postal codes).
- `phone`: String, minimum 8, maximum 20 characters.
- `email`: Valid RFC 5322 institutional email address.
- `campusSizeAcres`: Number, minimum 0.5 acres.
- `coverImage`: Valid HTTP/HTTPS image URL.

### Step 3: Offerings & Fee Schedules
- `minAnnualFee`: Coerced integer, minimum Rs. 5,000.
- `maxAnnualFee`: Coerced integer, minimum Rs. 5,000.
- `gradeLevels`: Array of strings, minimum 1 selection required.
- `facilities`: Array of strings, minimum 2 selections required.
- **Cross-Field Refinement**: `maxAnnualFee >= minAnnualFee`. Maximum fee cannot be less than minimum fee.

### Step 4: Verification Documents
- `documents`: Array of document objects, minimum 1 certificate required. Each document must contain `documentType`, `title`, `fileName`, `fileSizeKb` (>0), and `fileUrl`.

---

## 3. Administrative Review Decision Schema (`AdminReviewDecisionSchema`)

- `schoolId`: String, minimum 1 character.
- `decision`: Enum (`UNDER_REVIEW`, `APPROVED`, `REJECTED`, `ACTION_REQUIRED`, `SUSPENDED`).
- `reason`: String (optional when approving, **mandatory min 5 characters when rejecting or requesting corrections**).
- `internalNotes`: String (optional internal compliance notes).
- **Refinement**:
  ```ts
  .refine(
    (data) => {
      if ((data.decision === "REJECTED" || data.decision === "ACTION_REQUIRED") && (!data.reason || data.reason.trim().length < 5)) {
        return false;
      }
      return true;
    },
    { message: "A specific, detailed reason (min 5 chars) is mandatory when rejecting or requesting corrections." }
  )
  ```
