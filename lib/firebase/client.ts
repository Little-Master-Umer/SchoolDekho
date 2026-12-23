import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";
import { getStorage, type FirebaseStorage } from "firebase/storage";

const DEFAULT_FIREBASE_DATABASE_ID =
  "ai-studio-android-schoolde-5c478eee-9ead-4c87-b9c6-cfc8fdc936ed";

interface FirebaseClient {
  app: FirebaseApp;
  auth: Auth;
  db: Firestore;
  storage: FirebaseStorage;
}

const requiredEnvironment = [
  ["NEXT_PUBLIC_FIREBASE_API_KEY", process.env.NEXT_PUBLIC_FIREBASE_API_KEY],
  ["NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN", process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN],
  [
    "NEXT_PUBLIC_FIREBASE_PROJECT_ID",
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  ],
  [
    "NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET",
    process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  ],
  [
    "NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID",
    process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  ],
  ["NEXT_PUBLIC_FIREBASE_APP_ID", process.env.NEXT_PUBLIC_FIREBASE_APP_ID],
] as const;

export function getFirebaseConfigurationError(): string | null {
  const missing = requiredEnvironment
    .filter(([, value]) => !value)
    .map(([name]) => name);
  return missing.length > 0
    ? `Firebase is not configured. Set: ${missing.join(", ")}.`
    : null;
}

export function getFirebaseClient(): FirebaseClient {
  const app = getFirebaseApp();
  const databaseId =
    process.env.NEXT_PUBLIC_FIREBASE_DATABASE_ID || DEFAULT_FIREBASE_DATABASE_ID;

  return {
    app,
    auth: getAuth(app),
    db: getFirestore(app, databaseId),
    storage: getStorage(app),
  };
}

export function getFirebaseApp(): FirebaseApp {
  const configurationError = getFirebaseConfigurationError();
  if (configurationError) {
    throw new Error(configurationError);
  }

  return getApps().length > 0
    ? getApp()
    : initializeApp({
        apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
        authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
        projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
        storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
        messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
        appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
      });
}

export function getFirebaseDatabase(): Firestore {
  const databaseId =
    process.env.NEXT_PUBLIC_FIREBASE_DATABASE_ID || DEFAULT_FIREBASE_DATABASE_ID;
  return getFirestore(getFirebaseApp(), databaseId);
}

export function getFirebaseStorage(): FirebaseStorage {
  return getStorage(getFirebaseApp());
}
