"use client";

import { useDemoAuth } from "@/components/layout/DemoRoleContext";
import type { UserRole } from "@/lib/auth/demo-auth";
import type { ReactNode } from "react";

interface PortalAccessGateProps {
  requiredRole: UserRole;
  children: ReactNode;
}

export function PortalAccessGate({
  requiredRole,
  children,
}: PortalAccessGateProps) {
  const { authUser, currentUser, isLoading, authError, signIn } = useDemoAuth();

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center text-sm text-charcoal-600">
        Checking your Firebase account…
      </div>
    );
  }

  if (!authUser) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-serif text-2xl font-bold text-charcoal-950">
          Sign in to continue
        </h1>
        <p className="mt-2 text-sm text-charcoal-600">
          This portal uses your authenticated Firebase account and its Firestore permissions.
        </p>
        {authError && (
          <p className="mx-auto mt-4 max-w-xl text-sm text-red-800">{authError}</p>
        )}
        <button
          type="button"
          onClick={() => void signIn()}
          className="mt-6 rounded-xl bg-forest-900 px-5 py-3 text-sm font-semibold text-ivory-50 hover:bg-forest-800"
        >
          Sign in with Google
        </button>
      </div>
    );
  }

  if (currentUser.role !== requiredRole) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-serif text-2xl font-bold text-charcoal-950">
          Portal access denied
        </h1>
        <p className="mt-2 text-sm text-charcoal-600">
          Your Firebase account does not have the {requiredRole.replace(/_/g, " ").toLowerCase()} role required for this portal.
        </p>
      </div>
    );
  }

  return children;
}
