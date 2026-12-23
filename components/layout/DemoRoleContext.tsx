"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { MotionConfig } from "framer-motion";
import { UserRole, DemoUser, DEMO_USERS } from "@/lib/auth/demo-auth";

interface DemoAuthContextType {
  currentUser: DemoUser;
  setRole: (role: UserRole) => void;
  favorites: string[];
  toggleFavorite: (schoolId: string) => void;
  isFavorite: (schoolId: string) => boolean;
  compareIds: string[];
  toggleCompare: (schoolId: string) => void;
  isCompared: (schoolId: string) => boolean;
  clearCompare: () => void;
}

const DemoAuthContext = createContext<DemoAuthContextType | undefined>(undefined);

export function DemoAuthProvider({ children }: { children: React.ReactNode }) {
  const [currentRole, setCurrentRole] = useState<UserRole>("PARENT");
  const [favorites, setFavorites] = useState<string[]>(["school-aitchison-lhr"]);
  const [compareIds, setCompareIds] = useState<string[]>([
    "school-aitchison-lhr",
    "school-kgs-khi",
  ]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("schooldekho_favorites");
      if (saved) {
        setFavorites(JSON.parse(saved));
      }
      const savedCompare = localStorage.getItem("schooldekho_compare");
      if (savedCompare) {
        setCompareIds(JSON.parse(savedCompare));
      }
    } catch (e) {
      // Ignore in SSR
    }
  }, []);

  const toggleFavorite = (schoolId: string) => {
    setFavorites((prev) => {
      const next = prev.includes(schoolId)
        ? prev.filter((id) => id !== schoolId)
        : [...prev, schoolId];
      try {
        localStorage.setItem("schooldekho_favorites", JSON.stringify(next));
      } catch (e) {}
      return next;
    });
  };

  const isFavorite = (schoolId: string) => favorites.includes(schoolId);

  const toggleCompare = (schoolId: string) => {
    setCompareIds((prev) => {
      let next: string[];
      if (prev.includes(schoolId)) {
        next = prev.filter((id) => id !== schoolId);
      } else {
        if (prev.length >= 3) {
          next = [...prev.slice(1), schoolId];
        } else {
          next = [...prev, schoolId];
        }
      }
      try {
        localStorage.setItem("schooldekho_compare", JSON.stringify(next));
      } catch (e) {}
      return next;
    });
  };

  const isCompared = (schoolId: string) => compareIds.includes(schoolId);

  const clearCompare = () => {
    setCompareIds([]);
    try {
      localStorage.setItem("schooldekho_compare", JSON.stringify([]));
    } catch (e) {}
  };

  return (
    <MotionConfig reducedMotion="user">
      <DemoAuthContext.Provider
        value={{
          currentUser: DEMO_USERS[currentRole],
          setRole: setCurrentRole,
          favorites,
          toggleFavorite,
          isFavorite,
          compareIds,
          toggleCompare,
          isCompared,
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
