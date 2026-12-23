import React from "react";
import Link from "next/link";
import { getApplicationMetrics, getApplicationsForReview } from "@/lib/repositories/adminRepository";
import { ApplicationQueueTable } from "@/components/admin/ApplicationQueueTable";
import { ShieldCheck, Clock, AlertTriangle, CheckCircle2, XCircle, Info, ShieldAlert } from "lucide-react";

export const dynamic = "force-dynamic";

interface AdminApplicationsPageProps {
  searchParams: {
    status?: string;
    search?: string;
  };
}

export default async function AdminApplicationsPage({ searchParams }: AdminApplicationsPageProps) {
  const [metrics, applications] = await Promise.all([
    getApplicationMetrics(),
    getApplicationsForReview(searchParams.status, searchParams.search),
  ]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-8">
      {/* Non-Production Demo Admin Notice */}
      <div className="rounded-2xl bg-amber-50 border border-amber-300 px-4 py-3 flex items-start gap-2.5 text-xs text-amber-950">
        <Info className="w-4 h-4 text-amber-700 flex-shrink-0 mt-0.5" />
        <p className="text-[11px] leading-relaxed">
          <strong>Development Demo Admin Queue (Non-Production):</strong> This verification workspace is accessible via the Demo Persona Switcher for local review. Production deployment must enforce server-side session authentication and `PLATFORM_ADMIN` RBAC middleware.
        </p>
      </div>

      {/* Title */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-forest-800 uppercase tracking-wider mb-1">
            <ShieldCheck className="w-4 h-4 text-forest-700" />
            <span>Statutory Compliance & Review Committee</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-charcoal-950">
            Institutional Verification Queue
          </h1>
          <p className="text-xs sm:text-sm text-charcoal-600 mt-1 max-w-2xl">
            Audit statutory state affiliation grants, municipal fire safety certificates, and itemized fee schedules before authorizing public marketplace publication.
          </p>
        </div>

        <Link
          href="/admin/reviews"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-forest-900 text-ivory-50 hover:bg-forest-800 shadow-subtle flex-shrink-0"
        >
          <ShieldAlert className="w-4 h-4 text-brass-400" />
          <span>Review & Spam Moderation</span>
        </Link>
      </div>

      {/* Aggregate Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-ivory-50 border border-ivory-300 shadow-subtle space-y-1">
          <div className="flex items-center justify-between text-charcoal-500 text-xs">
            <span>Pending Action</span>
            <Clock className="w-4 h-4 text-forest-700" />
          </div>
          <div className="text-2xl font-bold font-serif text-charcoal-950">
            {metrics.pendingActionCount}
          </div>
          <span className="text-[11px] text-charcoal-500 block">
            {metrics.submitted} new, {metrics.underReview} in audit
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-ivory-50 border border-ivory-300 shadow-subtle space-y-1">
          <div className="flex items-center justify-between text-charcoal-500 text-xs">
            <span>Action Required</span>
            <AlertTriangle className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-bold font-serif text-amber-700">
            {metrics.actionRequired}
          </div>
          <span className="text-[11px] text-charcoal-500 block">
            Awaiting school corrections
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-ivory-50 border border-ivory-300 shadow-subtle space-y-1">
          <div className="flex items-center justify-between text-charcoal-500 text-xs">
            <span>Approved & Published</span>
            <CheckCircle2 className="w-4 h-4 text-green-700" />
          </div>
          <div className="text-2xl font-bold font-serif text-green-800">
            {metrics.approved}
          </div>
          <span className="text-[11px] text-charcoal-500 block">
            Live on public discovery
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-ivory-50 border border-ivory-300 shadow-subtle space-y-1">
          <div className="flex items-center justify-between text-charcoal-500 text-xs">
            <span>Rejected / Suspended</span>
            <XCircle className="w-4 h-4 text-red-600" />
          </div>
          <div className="text-2xl font-bold font-serif text-charcoal-800">
            {metrics.rejected + metrics.suspended}
          </div>
          <span className="text-[11px] text-charcoal-500 block">
            {metrics.rejected} rejected, {metrics.suspended} suspended
          </span>
        </div>
      </div>

      {/* Review Queue Table */}
      <ApplicationQueueTable applications={applications} />
    </div>
  );
}
