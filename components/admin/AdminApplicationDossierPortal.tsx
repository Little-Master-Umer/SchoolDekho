"use client";

import { useCallback, useEffect, useState } from "react";
import { ApplicationDossierView } from "@/components/admin/ApplicationDossierView";
import { PortalAccessGate } from "@/components/portals/PortalAccessGate";
import { useDemoAuth } from "@/components/layout/DemoRoleContext";
import {
  getAdminApplicationDossier,
  type ApplicationPortalSchool,
} from "@/lib/firebase/applicationPortalRepository";

interface AdminApplicationDossierPortalProps {
  schoolId: string;
  ownerUid?: string;
}

export function AdminApplicationDossierPortal({
  schoolId,
  ownerUid,
}: AdminApplicationDossierPortalProps) {
  const { authUser, currentUser, isLoading: authLoading } = useDemoAuth();
  const [application, setApplication] = useState<ApplicationPortalSchool | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadApplication = useCallback(async () => {
    if (!authUser || currentUser.role !== "PLATFORM_ADMIN") return;
    setLoading(true);
    setError(null);
    try {
      const result = await getAdminApplicationDossier(schoolId, ownerUid);
      setApplication(result);
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "The Firebase school dossier could not be loaded."
      );
    } finally {
      setLoading(false);
    }
  }, [authUser?.uid, currentUser.role, ownerUid, schoolId]);

  useEffect(() => {
    if (authLoading) return;
    if (!authUser || currentUser.role !== "PLATFORM_ADMIN") {
      setLoading(false);
      return;
    }
    void loadApplication();
  }, [authLoading, authUser?.uid, currentUser.role, loadApplication]);

  return (
    <PortalAccessGate requiredRole="PLATFORM_ADMIN">
      {loading ? (
        <p className="py-20 text-center text-sm text-charcoal-600">
          Loading the private Firebase dossier…
        </p>
      ) : error ? (
        <div className="mx-auto max-w-3xl px-4 py-20 text-center text-sm text-red-900">
          {error}
        </div>
      ) : application ? (
        <ApplicationDossierView
          application={application}
          onUpdated={() => void loadApplication()}
        />
      ) : (
        <div className="mx-auto max-w-3xl px-4 py-20 text-center text-sm text-charcoal-600">
          School application not found.
        </div>
      )}
    </PortalAccessGate>
  );
}
