# API, Firebase Repositories & Legacy Server Actions

Public discovery and authenticated portal data are accessed through the Firebase client SDK. Firestore and Storage Security Rules are the authorization boundary; client role gates are for presentation only.

## Firebase Data Repositories

| Repository | Portal operations |
| --- | --- |
| `lib/repositories/schoolRepository.ts` | Approved public-school discovery, profiles, related schools, and published review summaries. |
| `lib/firebase/applicationPortalRepository.ts` | Private school application reads, status history, administrator decisions, document metadata verification, and public-school mirrors. |
| `lib/firebase/bookingPortalRepository.ts` | Parent tour requests/inquiries, parent visit history, and representative booking/inquiry operations. |
| `lib/firebase/reviewPortalRepository.ts` | Published review reads, strict review submissions, administrator moderation, and school replies. |
| `lib/firebase/authorization.ts` | Signed-in-user and verified administrator checks before protected client operations. |

The repositories validate records before mapping or writing them. Booking statuses/slots and review moderation values must remain within the shared Android/Web Firestore schema. See [FIREBASE_INTEGRATION.md](./FIREBASE_INTEGRATION.md) and `firestore.rules`.

## Authentication and Hosting

- The browser signs in with Google through Firebase Authentication.
- Firebase client operations use the configured named Firestore database.
- Admin and school-owner writes are checked again by Firestore Security Rules; never rely on a caller-supplied user ID or the UI role alone.
- The old unauthenticated local-disk document upload endpoint has been removed. School documents upload directly to the private Firebase Storage path through `lib/firebase/storage.ts`.

## Legacy Server Actions

`app/actions/*` and several Prisma repositories remain in the repository for legacy development. They are not used by the migrated discovery, parent, representative, or admin portal screens. Do not connect new production portal flows to those SQLite-backed actions; migrate or remove any remaining legacy operation before exposing it as a production feature.
