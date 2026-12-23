"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { MotionConfig } from "framer-motion";
import {
  GoogleAuthProvider,
  onIdTokenChanged,
  signInWithPopup,
  signOut,
  type User,
} from "firebase/auth";
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import { DemoUser, UserRole } from "@/lib/auth/demo-auth";
import {
  getFirebaseClient,
  getFirebaseConfigurationError,
} from "@/lib/firebase/client";
import { isBootstrapAdmin } from "@/lib/firebase/roles";

interface DemoAuthContextType {
  currentUser: DemoUser;
  authUser: User | null;
  isLoading: boolean;
  authError: string | null;
  signIn: () => Promise<void>;
  signOutUser: () => Promise<void>;
  favorites: string[];
  toggleFavorite: (schoolId: string) => void;
  isFavorite: (schoolId: string) => boolean;
  compareIds: string[];
  toggleCompare: (schoolId: string) => void;
  isCompared: (schoolId: string) => boolean;
  clearCompare: () => void;
}

const DemoAuthContext = createContext<DemoAuthContextType | undefined>(undefined);

const ANONYMOUS_USER: DemoUser = {
  id: "",
  name: "Guest",
  email: "",
  role: "PARENT",
};

export function DemoAuthProvider({ children }: { children: React.ReactNode }) {
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [role, setRole] = useState<UserRole>("PARENT");
  const [isLoading, setIsLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(
    getFirebaseConfigurationError()
  );
  const [favorites, setFavorites] = useState<string[]>([]);
  const [compareIds, setCompareIds] = useState<string[]>([]);

  useEffect(() => {
    try {
      const savedCompare = localStorage.getItem("schooldekho_compare");
      if (savedCompare) {
        setCompareIds(JSON.parse(savedCompare) as string[]);
      }
    } catch {
      setAuthError("Saved comparison list could not be read from this browser.");
    }
  }, []);

  useEffect(() => {
    const configurationError = getFirebaseConfigurationError();
    if (configurationError) {
      setIsLoading(false);
      setAuthError(configurationError);
      return;
    }

    try {
      const { auth, db } = getFirebaseClient();
      return onIdTokenChanged(
        auth,
        async (user) => {
          setAuthUser(user);
          setAuthError(null);

          if (!user) {
            setRole("PARENT");
            const response = await fetch("/api/auth/session", {
              method: "DELETE",
            });
            if (!response.ok) {
              setAuthError("Could not clear the server authentication session.");
            }
            setIsLoading(false);
            return;
          }

          try {
            const idToken = await user.getIdToken();
            const sessionResponse = await fetch("/api/auth/session", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ idToken }),
            });
            if (!sessionResponse.ok) {
              throw new Error("Could not establish the server authentication session.");
            }

            const [adminRecord, representativeSchools] = await Promise.all([
              getDoc(doc(db, "admins", user.uid)),
              getDocs(
                query(
                  collection(db, "users", user.uid, "schools"),
                  limit(1)
                )
              ),
            ]);
            setRole(
              adminRecord.exists() || isBootstrapAdmin(user)
                ? "PLATFORM_ADMIN"
                : representativeSchools.empty
                  ? "PARENT"
                  : "SCHOOL_REPRESENTATIVE"
            );
          } catch (error) {
            console.error("Failed to synchronize Firebase user session:", error);
            setRole("PARENT");
            setAuthError(
              error instanceof Error
                ? error.message
                : "Signed in, but the account role could not be loaded."
            );
          } finally {
            setIsLoading(false);
          }
        },
        (error) => {
          console.error("Firebase authentication state failed:", error);
          setAuthError(error.message);
          setIsLoading(false);
        }
      );
    } catch (error) {
      console.error("Firebase initialization failed:", error);
      setAuthError(
        error instanceof Error ? error.message : "Firebase initialization failed."
      );
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const userId = authUser?.uid;
    if (!userId || getFirebaseConfigurationError()) {
      setFavorites([]);
      return;
    }

    const { db } = getFirebaseClient();
    return onSnapshot(
      collection(db, "users", userId, "shortlist"),
      (snapshot) => setFavorites(snapshot.docs.map((entry) => entry.id)),
      (error) => {
        console.error("Failed to listen to Firebase shortlist:", error);
        setAuthError("Your shortlist could not be loaded. Check Firestore rules.");
      }
    );
  }, [authUser?.uid]);

  const signIn = useCallback(async () => {
    const { auth } = getFirebaseClient();
    setAuthError(null);
    try {
      await signInWithPopup(auth, new GoogleAuthProvider());
    } catch (error) {
      console.error("Google sign-in failed:", error);
      setAuthError(
        error instanceof Error ? error.message : "Google sign-in failed."
      );
    }
  }, []);

  const signOutUser = useCallback(async () => {
    const { auth } = getFirebaseClient();
    setAuthError(null);
    try {
      const response = await fetch("/api/auth/session", { method: "DELETE" });
      if (!response.ok) {
        throw new Error("Could not clear the server authentication session.");
      }
      await signOut(auth);
    } catch (error) {
      console.error("Firebase sign-out failed:", error);
      setAuthError(
        error instanceof Error ? error.message : "Firebase sign-out failed."
      );
    }
  }, []);

  const toggleFavorite = useCallback(
    (schoolId: string) => {
      if (!authUser) {
        setAuthError("Sign in with Google to save schools to your shortlist.");
        return;
      }

      void (async () => {
        try {
          const { db } = getFirebaseClient();
          const shortlistRef = doc(db, "users", authUser.uid, "shortlist", schoolId);
          const savedEntry = await getDoc(shortlistRef);
          if (savedEntry.exists()) {
            await deleteDoc(shortlistRef);
            return;
          }

          const schoolRef = doc(db, "schools", schoolId);
          const school = await getDoc(schoolRef);
          if (!school.exists() || school.data().status !== "APPROVED") {
            throw new Error("Only published schools can be added to your shortlist.");
          }

          await setDoc(shortlistRef, {
            userId: authUser.uid,
            schoolId,
            schoolName: school.data().name,
            city: school.data().city,
            createdAt: serverTimestamp(),
          });
          setAuthError(null);
        } catch (error) {
          console.error("Failed to update Firebase shortlist:", error);
          setAuthError(
            error instanceof Error
              ? error.message
              : "Failed to update your shortlist."
          );
        }
      })();
    },
    [authUser]
  );

  const toggleCompare = useCallback((schoolId: string) => {
    setCompareIds((previous) => {
      const next = previous.includes(schoolId)
        ? previous.filter((id) => id !== schoolId)
        : previous.length >= 3
          ? [...previous.slice(1), schoolId]
          : [...previous, schoolId];

      try {
        localStorage.setItem("schooldekho_compare", JSON.stringify(next));
      } catch (error) {
        console.error("Failed to save comparison list:", error);
        setAuthError("Comparison list could not be saved in this browser.");
      }
      return next;
    });
  }, []);

  const clearCompare = useCallback(() => {
    setCompareIds([]);
    try {
      localStorage.setItem("schooldekho_compare", JSON.stringify([]));
    } catch (error) {
      console.error("Failed to clear comparison list:", error);
      setAuthError("Comparison list could not be saved in this browser.");
    }
  }, []);

  const currentUser = useMemo<DemoUser>(
    () =>
      authUser
        ? {
            id: authUser.uid,
            name: authUser.displayName || authUser.email || "Google user",
            email: authUser.email || "",
            role,
          }
        : ANONYMOUS_USER,
    [authUser, role]
  );

  return (
    <MotionConfig reducedMotion="user">
      <DemoAuthContext.Provider
        value={{
          currentUser,
          authUser,
          isLoading,
          authError,
          signIn,
          signOutUser,
          favorites,
          toggleFavorite,
          isFavorite: (schoolId) => favorites.includes(schoolId),
          compareIds,
          toggleCompare,
          isCompared: (schoolId) => compareIds.includes(schoolId),
          clearCompare,
        }}
      >
        {children}
      </DemoAuthContext.Provider>
    </MotionConfig>
  );
}

export function useDemoAuth() {
  const context = useContext(DemoAuthContext);
  if (!context) {
    throw new Error("useDemoAuth must be used within DemoAuthProvider");
  }
  return context;
}
