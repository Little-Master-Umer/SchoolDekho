# File Storage Architecture — SchoolDekho

This document details the handling of institutional certificates, document validation, local simulation, and the cloud production storage architecture.

---

## 1. Document Lifecycle & Validation

When a school representative registers an institution via `/school/register`:

```mermaid
sequenceDiagram
    autonumber
    actor Rep as School Representative
    participant Client as MultiStepApplicationForm
    participant Action as applicationActions.ts
    participant Vault as Private Vault Adapter
    participant DB as Prisma (SchoolDocument)

    Rep->>Client: Selects Affiliation / Fire NOC file (PDF, JPG, PNG)
    Client->>Client: Validates MIME & Size (<= 10 MB)
    Client->>Action: POST /api/documents/upload (multipart/form-data)
    Action->>Vault: Writes file to private_uploads/ (outside public/)
    Vault-->>Client: Returns metadata & private-vault:// key
    Client->>Action: Submits form via applicationActions.ts (Zod validated)
    Action->>DB: Records filename, size, type, and vault key in SchoolDocument
    DB-->>Action: Record persisted with status PENDING
    Action-->>Client: Returns confirmation
```

### Validation Constraints:
- **Permitted MIME Types**: `application/pdf`, `image/jpeg`, `image/png`.
- **Maximum File Size**: 10 Megabytes (10,240 KB) per certificate.
- **Mandatory Minimum**: Every application must include at least 1 verified statutory document.

---

## 2. Local Development Approach

- In development, `POST /api/documents/upload` validates uploaded certificates (MIME type & size) and writes files to `private_uploads/`, which sits outside Next.js's `public/` static directory so files are never directly downloadable via URL.
- Only metadata and opaque references (`private-vault://<uuid>-<filename>`) are persisted in `SchoolDocument`.
- Document references are returned only within administrative dossier queries (`getApplicationDossierById`).
- Note: Local disk storage in `private_uploads/` is for local development only and is not suitable for ephemeral serverless production hosting.

---

## 3. Production Cloud Storage Blueprint (AWS S3 / Cloudflare R2)

In production, local storage references will be replaced with an S3-compatible private object store:

1. **Bucket Configuration**:
   - S3 Bucket with `Block all public access` enabled.
   - Server-Side Encryption with AWS KMS (SSE-KMS).
2. **Upload Flow**:
   - Client requests a pre-signed `PUT` URL with a 5-minute expiry.
   - Client uploads directly to S3 via HTTP `PUT`.
   - Client confirms upload to Server Action with S3 key.
3. **Admin Retrieval Flow**:
   - When an auditor opens `/admin/applications/[id]`, the server requests an expiring pre-signed `GET` URL (10-minute TTL).
   - The browser opens the pre-signed link directly, keeping S3 credentials strictly server-side.
