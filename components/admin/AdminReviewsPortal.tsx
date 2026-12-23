"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import {
  ShieldAlert,
  Flag,
  Ban,
  CheckCircle2,
  Clock,
  Info,
  ShieldCheck,
} from "lucide-react";
import { ReviewModerationPanel } from "@/components/admin/ReviewModerationPanel";
import { PortalAccessGate } from "@/components/portals/PortalAccessGate";
import { useDemoAuth } from "@/components/layout/DemoRoleContext";
import {
  getAdminReviewQueue,
  type ModerationReview,
  type ReviewModerationMetrics,
} from "@/lib/firebase/reviewPortalRepository";

interface AdminReviewsPortalProps {
  status?: string;
  search?: string;
}

const EMPTY_METRICS: ReviewModerationMetrics = {
  total: 0,
  pending: 0,
  flagged: 0,
  spam: 0,
  approved: 0,
  rejected: 0,
  attentionCount: 0,
};

export function AdminReviewsPortal({
  status,
  search,
}: AdminReviewsPortalProps) {
  const { authUser, currentUser, isLoading: authLoading } = useDemoAuth();
  const [metrics, setMetrics] = useState(EMPTY_METRICS);
  const [reviews, setReviews] = useState<ModerationReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadReviews = useCallback(async () => {
    if (!authUser || currentUser.role !== "PLATFORM_ADMIN") return;
    setLoading(true);
    setError(null);
    try {
      const result = await getAdminReviewQueue(status, search);
      setMetrics(result.metrics);
      setReviews(result.reviews);
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "The Firebase review moderation queue could not be loaded."
      );
    } finally {
      setLoading(false);
    }
  }, [authUser?.uid, currentUser.role, search, status]);

  useEffect(() => {
    if (authLoading) return;
    if (!authUser || currentUser.role !== "PLATFORM_ADMIN") {
      setLoading(false);
      return;
    }
    void loadReviews();
  }, [authLoading, authUser?.uid, currentUser.role, loadReviews]);

  return (
    <PortalAccessGate requiredRole="PLATFORM_ADMIN">
      <div className="max-w-7xl mx-auto space-y-8 px-4 py-10 sm:px-6 sm:py-12">
        <div className="flex items-start gap-2.5 rounded-2xl border border-forest-200 bg-forest-50 px-4 py-3 text-xs text-forest-950">
          <Info className="mt-0.5 h-4 w-4 flex-shrink-0 text-forest-700" />
          <p className="text-[11px] leading-relaxed">
            <strong>Firebase review moderation:</strong> only verified platform
            administrators can inspect and publish reviews from the named
            Firestore database.
          </p>
        </div>

        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <div className="mb-1 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-forest-800">
              <ShieldAlert className="h-4 w-4 text-forest-700" />
              <span>Community Integrity & Anti-Spam Desk</span>
            </div>
            <h1 className="font-serif text-3xl font-bold text-charcoal-950 sm:text-4xl">
              Parent Review & Spam Moderation
            </h1>
            <p className="mt-1 max-w-2xl text-xs text-charcoal-600 sm:text-sm">
              Inspect automated review signals, remove policy-violating
              submissions, and publish legitimate parent feedback.
            </p>
          </div>
          <Link
            href="/admin/applications"
            className="inline-flex flex-shrink-0 items-center gap-2 rounded-xl border border-ivory-300 bg-ivory-50 px-4 py-2.5 text-xs font-semibold text-charcoal-800 hover:bg-ivory-200"
          >
            <ShieldCheck className="h-4 w-4 text-forest-700" />
            <span>School Applications Queue</span>
          </Link>
        </div>

        {error && (
          <div className="rounded-xl border border-red-300 bg-red-100 p-4 text-sm text-red-900">
            {error}
          </div>
        )}

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <MetricCard
            label="Needs Moderation"
            value={metrics.attentionCount}
            detail={`${metrics.pending} pending, ${metrics.flagged} flagged`}
            icon={<Clock className="h-4 w-4 text-forest-700" />}
          />
          <MetricCard
            label="Flagged"
            value={metrics.flagged}
            detail="Held for administrator review"
            icon={<Flag className="h-4 w-4 text-amber-600" />}
          />
          <MetricCard
            label="High-Risk Spam"
            value={metrics.spam}
            detail="Hidden from public view"
            icon={<Ban className="h-4 w-4 text-red-600" />}
          />
          <MetricCard
            label="Published"
            value={metrics.approved}
            detail="Visible on school profiles"
            icon={<CheckCircle2 className="h-4 w-4 text-green-700" />}
          />
        </div>

        {loading ? (
          <p className="py-10 text-center text-sm text-charcoal-600">
            Loading reviews from Firebase…
          </p>
        ) : (
          <ReviewModerationPanel
            reviews={reviews}
            onUpdated={() => void loadReviews()}
          />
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
