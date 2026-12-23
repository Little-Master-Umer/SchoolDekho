# Authentication & Authorization — SchoolDekho

The Web app uses Firebase Authentication with Google sign-in in the same Firebase project as the Android app.

## 1. Roles

| Role | Resolution | Intended capabilities |
| --- | --- | --- |
| `PARENT` | Default for an authenticated account without an admin document or school record. | Browse public schools, maintain a private shortlist, request visits, and submit reviews. |
| `SCHOOL_REPRESENTATIVE` | The signed-in UID owns one or more records under `/users/{uid}/schools`. | Submit and manage owned school applications and respond to school-specific inquiries/visits. |
| `PLATFORM_ADMIN` | The web role selector requires `/admins/{uid}` to exist. Firestore rules also recognize the verified bootstrap email for rule checks, but that alone does not currently reveal admin navigation in the web UI. | Review applications, manage publication state, and moderate records. |

The client never writes `/admins/{uid}`. Administrator documents are provisioned out-of-band by a trusted project administrator. The bootstrap email is only accepted when Firebase reports `email_verified == true`.

## 2. Authentication Flow

1. `DemoAuthProvider` observes Firebase Auth state and uses `GoogleAuthProvider`.
2. On sign-in and ID-token refresh, the browser posts the Firebase ID token to `/api/auth/session`. The route stores it in an `HttpOnly`, `SameSite=Strict` cookie for at most one hour.
3. Sign-out clears the cookie and Firebase Auth state.
4. Firestore and Storage enforce authorization through their deployed Security Rules. A Firebase API key is not an authorization credential.

The cookie endpoint checks same-origin requests and token shape; Firestore/Storage remain responsible for verifying Firebase-issued tokens and applying rules.

## 3. Firestore Access Boundaries

- User records in `/users/{uid}/...` are private to that UID unless a narrow admin or school-owner rule explicitly grants access.
- Public school discovery reads only `/schools/{schoolId}` records whose status is `APPROVED`.
- The public school mirror excludes statutory document metadata, internal notes, and owner-only application fields.
- School representatives may access visit/inquiry documents only when the matching shared school record identifies their UID as owner.
- Public reviews are readable only when their moderation status is `PUBLISHED`.
- All unmatched Firestore and Storage paths are denied.

See [FIREBASE_INTEGRATION.md](./FIREBASE_INTEGRATION.md), `firestore.rules`, and `storage.rules` for the complete contract.

## 4. Migration Boundary

Firebase sign-in, role lookup, shortlist, discovery reads, school submission, and uploads are wired to Firebase. Several older administration, visit, inquiry, and review pages/actions still use Prisma and demo-era repository logic; they must be migrated and protected before treating the entire site as production-ready. Do not rely on client-side role display as an authorization boundary.
