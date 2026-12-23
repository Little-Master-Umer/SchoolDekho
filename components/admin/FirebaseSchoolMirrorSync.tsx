"use client";

import { useState } from "react";
import { mirrorApprovedSchoolRecords } from "@/lib/firebase/publicationRepository";
import { useDemoAuth } from "@/components/layout/DemoRoleContext";

export function FirebaseSchoolMirrorSync() {
  const { currentUser } = useDemoAuth();
  const [isSyncing, setIsSyncing] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (currentUser.role !== "PLATFORM_ADMIN") return null;

  const syncSchools = async () => {
    setIsSyncing(true);
    setMessage(null);
    setError(null);
    try {
      const count = await mirrorApprovedSchoolRecords();
      setMessage(
        count === 0
          ? "No approved school records were found under user accounts."
          : `Published ${count} approved school${count === 1 ? "" : "s"} to public discovery.`
      );
    } catch (syncError) {
      setError(
        syncError instanceof Error
          ? syncError.message
          : "Could not publish approved schools."
      );
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-forest-200 bg-forest-50 p-5 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 className="font-semibold text-forest-950">
          Publish existing Firebase schools
        </h2>
        <p className="mt-1 max-w-2xl text-xs leading-relaxed text-charcoal-700">
          Copy approved school records from private representative accounts to
          public discovery. Verification documents and internal notes are excluded.
        </p>
        {message && (
          <p className="mt-2 text-xs text-forest-900" role="status">
            {message}
          </p>
        )}
        {error && (
          <p className="mt-2 text-xs text-red-800" role="alert">
            {error}
          </p>
        )}
      </div>
      <button
        type="button"
        onClick={() => void syncSchools()}
        disabled={isSyncing}
        className="shrink-0 rounded-xl bg-forest-900 px-4 py-2.5 text-xs font-semibold text-ivory-50 hover:bg-forest-800 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSyncing ? "Publishing..." : "Publish approved schools"}
      </button>
    </section>
  );
}
