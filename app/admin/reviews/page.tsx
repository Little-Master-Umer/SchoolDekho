import React from "react";
import Link from "next/link";
import {
  getReviewModerationMetrics,
  getReviewsForModeration,
} from "@/lib/repositories/reviewRepository";
import { ReviewModerationPanel } from "@/components/admin/ReviewModerationPanel";
import {
  ShieldAlert,
  Flag,
  Ban,
  CheckCircle2,
  Clock,
  Info,
  ShieldCheck,
} from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Review & Spam Moderation Portal — SchoolDekho Admin",
  description: "Inspect flagged parent reviews, auto-blocked spam submissions, and moderate community feedback.",
};

interface AdminReviewsPageProps {
  searchParams: {
    status?: string;
    search?: string;
  };
}

export default async function AdminReviewsPage({ searchParams }: AdminReviewsPageProps) {
  const [metrics, reviews] = await Promise.all([
    getReviewModerationMetrics(),
    getReviewsForModeration(searchParams.status, searchParams.search),
  ]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-8">
      {/* Non-Production Demo Admin Notice */}
      <div className="rounded-2xl bg-amber-50 border border-amber-300 px-4 py-3 flex items-start gap-2.5 text-xs text-amber-950">
        <Info className="w-4 h-4 text-amber-700 flex-shrink-0 mt-0.5" />
        <p className="text-[11px] leading-relaxed">
          <strong>Development Demo Moderation Portal (Non-Production):</strong> Inspect automated Spam Guard quarantines and community-flagged parent reviews. Production deployment requires authenticated `PLATFORM_ADMIN` RBAC enforcement.
        </p>
      </div>

      {/* Title & Switcher */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-forest-800 uppercase tracking-wider mb-1">
            <ShieldAlert className="w-4 h-4 text-forest-700" />
            <span>Community Integrity & Anti-Spam Desk</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-charcoal-950">
            Parent Review & Spam Moderation
          </h1>
          <p className="text-xs sm:text-sm text-charcoal-600 mt-1 max-w-2xl">
            Audit community-flagged feedback, inspect automated spam risk signals, block promotional abuse, and approve legitimate parent reviews.
          </p>
        </div>

        <Link
          href="/admin/applications"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold border border-ivory-300 bg-ivory-50 text-charcoal-800 hover:bg-ivory-200 flex-shrink-0"
        >
          <ShieldCheck className="w-4 h-4 text-forest-700" />
          <span>School Applications Queue</span>
        </Link>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-ivory-50 border border-ivory-300 shadow-subtle space-y-1">
          <div className="flex items-center justify-between text-charcoal-500 text-xs">
            <span>Needs Moderation</span>
            <Clock className="w-4 h-4 text-forest-700" />
          </div>
          <div className="text-2xl font-bold font-serif text-charcoal-950">
            {metrics.attentionCount}
          </div>
          <span className="text-[11px] text-charcoal-500 block">
            {metrics.pending} pending, {metrics.flagged} flagged
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-ivory-50 border border-ivory-300 shadow-subtle space-y-1">
          <div className="flex items-center justify-between text-charcoal-500 text-xs">
            <span>Community Flagged</span>
            <Flag className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-bold font-serif text-amber-700">
            {metrics.flagged}
          </div>
          <span className="text-[11px] text-charcoal-500 block">
            Quarantined for review
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-ivory-50 border border-ivory-300 shadow-subtle space-y-1">
          <div className="flex items-center justify-between text-charcoal-500 text-xs">
            <span>Blocked Spam</span>
            <Ban className="w-4 h-4 text-red-600" />
          </div>
          <div className="text-2xl font-bold font-serif text-red-700">
            {metrics.spam}
          </div>
          <span className="text-[11px] text-charcoal-500 block">
            Hidden from public view
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-ivory-50 border border-ivory-300 shadow-subtle space-y-1">
          <div className="flex items-center justify-between text-charcoal-500 text-xs">
            <span>Approved & Public</span>
            <CheckCircle2 className="w-4 h-4 text-green-700" />
          </div>
          <div className="text-2xl font-bold font-serif text-green-800">
            {metrics.approved}
          </div>
          <span className="text-[11px] text-charcoal-500 block">
            Live across school dossiers
          </span>
        </div>
      </div>

      {/* Review Moderation Queue */}
      <ReviewModerationPanel reviews={reviews} />
    </div>
  );
}
