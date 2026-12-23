"use client";

import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Info,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { ApplicationQueueTable } from "@/components/admin/ApplicationQueueTable";
import { PortalAccessGate } from "@/components/portals/PortalAccessGate";
import { useDemoAuth } from "@/components/layout/DemoRoleContext";
import {
  getAdminApplications,
  type ApplicationMetrics,
  type ApplicationPortalSchool,
} from "@/lib/firebase/applicationPortalRepository";

interface AdminApplicationsPortalProps {
  searchParams: { status?: string; search?: string };
}

const EMPTY_METRICS: ApplicationMetrics = {
  total: 0,
  submitted: 0,
  underReview: 0,
  actionRequired: 0,
  approved: 0,
  rejected: 0,
  suspended: 0,
  pendingActionCount: 0,
};

export function AdminApplicationsPortal({
  searchParams,
}: AdminApplicationsPortalProps) {
  const { authUser, currentUser, isLoading: authLoading } = useDemoAuth();
  const [metrics, setMetrics] = useState(EMPTY_METRICS);
  const [applications, setApplications] = useState<ApplicationPortalSchool[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (
      authLoading ||
      !authUser ||
      currentUser.role !== "PLATFORM_ADMIN"
    ) {
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);
    setError(null);
    getAdminApplications(searchParams.status, searchParams.search)
      .then((result) => {
        if (!active) return;
        setMetrics(result.metrics);
        setApplications(result.applications);
      })
      .catch((loadError: unknown) => {
        if (!active) return;
        setError(
          loadError instanceof Error
            ? loadError.message
            : "The Firebase application queue could not be loaded."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [
    authLoading,
    authUser?.uid,
    currentUser.role,
    searchParams.search,
    searchParams.status,
  ]);

  return (
    <PortalAccessGate requiredRole="PLATFORM_ADMIN">
      <div className="max-w-7xl mx-auto px-4 py-10 sm:px-6 sm:py-12 space-y-8">
        <div className="rounded-2xl border border-forest-200 bg-forest-50 px-4 py-3 text-xs text-forest-950">
          <div className="flex items-start gap-2.5">
            <Info className="mt-0.5 h-4 w-4 flex-shrink-0 text-forest-700" />
            <p className="text-[11px] leading-relaxed">
              <strong>Firebase administrator portal:</strong> decisions are recorded in the named Firestore database and approved schools are mirrored to public discovery.
            </p>
          </div>
        </div>

        <div>
          <div className="mb-1 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-forest-800">
            <ShieldCheck className="h-4 w-4 text-forest-700" />
            <span>Statutory Compliance & Review Committee</span>
          </div>
          <h1 className="font-serif text-3xl font-bold text-charcoal-950 sm:text-4xl">
            Institutional Verification Queue
          </h1>
          <p className="mt-1 max-w-2xl text-xs text-charcoal-600 sm:text-sm">
            Review representative-submitted Firebase school records and control which approved schools appear in public discovery.
          </p>
        </div>

        {error && (
          <div className="rounded-xl border border-red-300 bg-red-100 p-4 text-sm text-red-900">
            {error}
          </div>
        )}

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <MetricCard
            label="Pending Action"
            value={metrics.pendingActionCount}
            detail={`${metrics.submitted} submitted, ${metrics.underReview} in review`}
            icon={<Clock className="h-4 w-4 text-forest-700" />}
          />
          <MetricCard
            label="Action Required"
            value={metrics.actionRequired}
            detail="Awaiting representative corrections"
            icon={<AlertTriangle className="h-4 w-4 text-amber-600" />}
          />
          <MetricCard
            label="Approved & Published"
            value={metrics.approved}
            detail="Visible in public discovery"
            icon={<CheckCircle2 className="h-4 w-4 text-green-700" />}
          />
          <MetricCard
            label="Rejected / Suspended"
            value={metrics.rejected + metrics.suspended}
            detail={`${metrics.rejected} rejected, ${metrics.suspended} suspended`}
            icon={<XCircle className="h-4 w-4 text-red-600" />}
          />
        </div>

        {loading ? (
          <p className="py-10 text-center text-sm text-charcoal-600">
            Loading applications from Firebase…
          </p>
        ) : (
          <ApplicationQueueTable applications={applications} />
        )}
      </div>
    </PortalAccessGate>
  );
}

function MetricCard({
  label,
  value,
  detail,
  icon,
}: {
  label: string;
  value: number;
  detail: string;
  icon: ReactNode;
}) {
  return (
    <div className="space-y-1 rounded-2xl border border-ivory-300 bg-ivory-50 p-4 shadow-subtle">
      <div className="flex items-center justify-between text-xs text-charcoal-500">
        <span>{label}</span>
        {icon}
      </div>
      <div className="font-serif text-2xl font-bold text-charcoal-950">{value}</div>
      <span className="block text-[11px] text-charcoal-500">{detail}</span>
    </div>
  );
}
