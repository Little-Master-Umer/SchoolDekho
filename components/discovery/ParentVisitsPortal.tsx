"use client";

import { useCallback, useEffect, useState } from "react";
import { ParentHubView } from "@/components/discovery/ParentHubView";
import { PortalAccessGate } from "@/components/portals/PortalAccessGate";
import { useDemoAuth } from "@/components/layout/DemoRoleContext";
import {
  getParentPortalData,
  type ParentTourBooking,
  type SchoolInquiry,
} from "@/lib/firebase/bookingPortalRepository";
import type { SchoolCardProps } from "@/components/discovery/SchoolCard";

interface ParentVisitsPortalProps {
  allApprovedSchools: SchoolCardProps[];
}

export function ParentVisitsPortal({
  allApprovedSchools,
}: ParentVisitsPortalProps) {
  const { authUser, currentUser, isLoading: authLoading } = useDemoAuth();
  const [appointments, setAppointments] = useState<ParentTourBooking[]>([]);
  const [inquiries, setInquiries] = useState<SchoolInquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadPortalData = useCallback(async () => {
    if (!authUser) return;
    setLoading(true);
    setError(null);
    try {
      const result = await getParentPortalData();
      setAppointments(result.appointments);
      setInquiries(result.inquiries);
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Your Firebase visits and inquiries could not be loaded."
      );
    } finally {
      setLoading(false);
    }
  }, [authUser?.uid]);

  useEffect(() => {
    if (authLoading) return;
    if (!authUser) {
      setLoading(false);
      return;
    }
    void loadPortalData();
  }, [authLoading, authUser?.uid, loadPortalData]);

  return (
    <PortalAccessGate requiredRole="PARENT">
      {loading ? (
        <p className="py-20 text-center text-sm text-charcoal-600">
          Loading your visits and inquiries from Firebase…
        </p>
      ) : error ? (
        <div className="mx-auto max-w-3xl px-4 py-20 text-center text-sm text-red-900">
          {error}
        </div>
      ) : (
        <ParentHubView
          appointments={appointments}
          inquiries={inquiries}
          allApprovedSchools={allApprovedSchools}
          onDataChanged={() => void loadPortalData()}
        />
      )}
    </PortalAccessGate>
  );
}
