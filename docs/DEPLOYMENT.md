# Deployment Guide — SchoolDekho

Production public discovery and authenticated parent, representative, and administrator portals use the shared Firebase project. They do not use a Vercel-local SQLite file.

## 1. Hosting Architecture

```mermaid
flowchart LR
    Users(["Parents, school representatives, administrators"])
    Users --> Vercel["Next.js on Vercel"]
    Vercel --> Auth["Firebase Authentication"]
    Vercel --> Rules["Firestore Security Rules"]
    Rules --> DB[("Named Firestore database")]
    Vercel --> StorageRules["Firebase Storage Rules"]
    StorageRules --> Storage[("Firebase Storage")]
```

## 2. Vercel Environment

Configure the same Firebase Web App settings used for local development:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=...
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
NEXT_PUBLIC_FIREBASE_APP_ID=...
NEXT_PUBLIC_FIREBASE_DATABASE_ID=ai-studio-android-schoolde-5c478eee-9ead-4c87-b9c6-cfc8fdc936ed
```

Register the Vercel production hostname in Firebase Authentication → Settings → Authorized domains. Restrict the Web API key by HTTP referrer in Google Cloud Console. The API key and Web App ID are public client configuration, not credentials.

## 3. Build and Firebase Rules

```bash
npm run build
npm run start
```

The rules in `firestore.rules` target the named database in `firebase.json`; Storage rules are in `storage.rules`. Deploy rules only after coordinating the schema with the Android app:

```bash
firebase deploy --only firestore,storage --project gen-lang-client-0950879487
```

Vercel portal access depends on the deployed rules and Firebase Auth configuration. No Firebase Admin service-account key is required for the client SDK portal operations.

## 4. Local SQLite Boundary

`prisma/dev.db` is a local/legacy development database and is not present or persistent on Vercel. Firebase-backed discovery and portal screens do not require it. Any remaining Prisma-backed action must be migrated before production exposure or moved to an explicitly provisioned shared database; configuring Vercel with a local SQLite URL will not work.
