"use client";

import { useCallback, useEffect, useState } from "react";
import { SchoolAppointmentsPanel } from "@/components/application/SchoolAppointmentsPanel";
import { PortalAccessGate } from "@/components/portals/PortalAccessGate";
import { useDemoAuth } from "@/components/layout/DemoRoleContext";
import {
  getSchoolRepresentativeDashboardData,
  type SchoolRepresentativeDashboardData,
} from "@/lib/firebase/bookingPortalRepository";

interface SchoolAppointmentsPortalProps {
  selectedSchoolId?: string;
}

export function SchoolAppointmentsPortal({
  selectedSchoolId,
}: SchoolAppointmentsPortalProps) {
  const { authUser, currentUser, isLoading: authLoading } = useDemoAuth();
  const [dashboard, setDashboard] =
    useState<SchoolRepresentativeDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    if (!authUser || currentUser.role !== "SCHOOL_REPRESENTATIVE") return;
    setLoading(true);
    setError(null);
    try {
      setDashboard(
        await getSchoolRepresentativeDashboardData(selectedSchoolId)
      );
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "The Firebase admissions dashboard could not be loaded."
      );
    } finally {
      setLoading(false);
    }
  }, [authUser?.uid, currentUser.role, selectedSchoolId]);

  useEffect(() => {
    if (authLoading) return;
    if (!authUser || currentUser.role !== "SCHOOL_REPRESENTATIVE") {
      setLoading(false);
      return;
    }
    void loadDashboard();
  }, [authLoading, authUser?.uid, currentUser.role, loadDashboard]);

  return (
    <PortalAccessGate requiredRole="SCHOOL_REPRESENTATIVE">
      {loading ? (
        <p className="py-20 text-center text-sm text-charcoal-600">
          Loading appointments and inquiries from Firebase…
        </p>
      ) : error ? (
        <div className="mx-auto max-w-3xl px-4 py-20 text-center text-sm text-red-900">
          {error}
        </div>
      ) : dashboard ? (
        <SchoolAppointmentsPanel
          repName={currentUser.name}
          schools={dashboard.schools}
          selectedSchoolId={selectedSchoolId}
          appointments={dashboard.appointments}
          inquiries={dashboard.inquiries}
          reviews={dashboard.reviews}
          metrics={dashboard.metrics}
          onDataChanged={() => void loadDashboard()}
        />
      ) : null}
    </PortalAccessGate>
  );
}
