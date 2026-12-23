# Known Limitations & Technical Constraints — SchoolDekho

This document transparently records the known technical constraints, development-only patterns, and deliberate architectural boundaries in the initial release of SchoolDekho.

---

## 1. Firebase Authentication Configuration
- **Current Behavior**: Web portals use Google sign-in in the shared Firebase project. Roles derive from the authenticated UID, `/admins/{uid}`, and owned school application records; Firestore rules authorize portal reads and writes.
- **Limitation**: Local and production Firebase environment values and authorized domains must be configured. A client-side role gate is not an authorization boundary; the deployed Firestore rules remain authoritative.
- **Production Requirement**: Restrict the Firebase API key by HTTP referrer, provision administrators out-of-band, and verify production authorized domains before release.

---

## 2. Document Storage and Review Access
- **Current Behavior**: The Firebase onboarding flow uploads images and private verification documents to Firebase Storage and stores only private document metadata and storage keys in Firestore.
- **Limitation**: No malware scanner or complete administrator document download/viewer workflow is wired. The shared Firestore review contract has no public community-flag path or secure public helpful-vote path, so those controls are not exposed; automated spam signals and administrator moderation remain available.
- **Production Requirement**: Add malware scanning and a secure admin-only document viewer. Extend the shared Android/Web Firestore contract before adding public review voting or community reports.

---

## 3. Legacy SQLite Workflows
- **Current Behavior**: Prisma and SQLite remain in the repository for local/legacy seed and repository workflows.
- **Limitation**: A local `prisma/dev.db` file is not available to Vercel serverless functions and is not the persistence layer for Firebase-backed public and portal pages.
- **Production Requirement**: Migrate or remove any remaining Prisma-backed production action before exposing it publicly; do not treat local SQLite as a shared production database.

---

## 4. Campus Visit Scheduling Scope
- **Current Behavior**: Firebase stores parent tour requests; representatives can confirm or cancel requests using the shared Firestore status and slot enums.
- **Limitation**: External calendar sync (Google Calendar, Outlook), automated SMS/email notifications, and a completed-tour state are not part of the current Firestore contract.
- **Production Requirement**: Coordinate any status/slot contract expansion with the Android client and deployed Firestore rules before adding calendar or notification integrations.
