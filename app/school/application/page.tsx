"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { StatusTimeline } from "@/components/application/StatusTimeline";
import { CorrectionBanner } from "@/components/application/CorrectionBanner";
import { PortalAccessGate } from "@/components/portals/PortalAccessGate";
import { useDemoAuth } from "@/components/layout/DemoRoleContext";
import {
  getRepresentativeApplications,
  type ApplicationPortalSchool,
} from "@/lib/firebase/applicationPortalRepository";
import {
  FileText,
  Building2,
  MapPin,
  ExternalLink,
  PlusCircle,
  Info,
  Lock,
  CalendarCheck,
} from "lucide-react";

export const dynamic = "force-dynamic";

interface SchoolApplicationPortalPageProps {
  searchParams: {
    schoolId?: string;
  };
}

export default function SchoolApplicationPortalPage({
  searchParams,
}: SchoolApplicationPortalPageProps) {
  const { authUser, currentUser, isLoading: authLoading } = useDemoAuth();
  const [schools, setSchools] = useState<ApplicationPortalSchool[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (
      authLoading ||
      !authUser ||
      currentUser.role !== "SCHOOL_REPRESENTATIVE"
    ) {
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);
    setError(null);
    getRepresentativeApplications()
      .then((records) => {
        if (active) setSchools(records);
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Your Firebase school applications could not be loaded."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [authLoading, authUser?.uid, currentUser.role]);

  if (
    authLoading ||
    !authUser ||
    currentUser.role !== "SCHOOL_REPRESENTATIVE"
  ) {
    return (
      <PortalAccessGate requiredRole="SCHOOL_REPRESENTATIVE">
        {null}
      </PortalAccessGate>
    );
  }

  if (loading) {
    return (
      <p className="py-20 text-center text-sm text-charcoal-600">
        Loading your Firebase school applications…
      </p>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center text-sm text-red-900">
        {error}
      </div>
    );
  }

  if (schools.length === 0) {
    return (
      <PortalAccessGate requiredRole="SCHOOL_REPRESENTATIVE">
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-6">
        <Building2 className="w-16 h-16 text-forest-800/40 mx-auto" />
        <h2 className="font-serif text-3xl font-bold text-charcoal-950">
          No Application on File
        </h2>
        <p className="text-sm text-charcoal-600 max-w-md mx-auto">
          You are signed in as <strong className="text-charcoal-900">{currentUser.name}</strong>. You have not yet submitted an institutional application.
        </p>
        <Link
          href="/school/register"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-xs sm:text-sm font-semibold bg-forest-900 text-ivory-50 hover:bg-forest-800 transition-all shadow-subtle"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Start School Registration</span>
        </Link>
      </div>
      </PortalAccessGate>
    );
  }

  const school =
    schools.find((s) => s.id === searchParams.schoolId) || schools[0];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
      {/* Development-Only Demo Banner */}
      <div className="rounded-2xl bg-forest-50 border border-forest-200 px-4 py-3 flex items-start gap-2.5 text-xs text-forest-900">
        <Info className="w-4 h-4 text-forest-700 flex-shrink-0 mt-0.5" />
        <p className="text-[11px] leading-relaxed">
          <strong>Firebase school representative portal:</strong> Viewing applications owned by the signed-in Firebase account.
        </p>
      </div>

      {/* Switcher if rep manages multiple applications */}
      {schools.length > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-3 bg-ivory-50 p-3.5 rounded-2xl border border-ivory-300">
          <span className="text-xs font-semibold text-charcoal-700">
            Your Institutional Filings ({schools.length}):
          </span>
          <div className="flex flex-wrap gap-2">
            {schools.map((item) => {
              const isSelected = item.id === school.id;
              return (
                <Link
                  key={item.id}
                  href={`/school/application?schoolId=${item.id}`}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border ${
                    isSelected
                      ? "bg-forest-900 text-ivory-50 border-forest-900 shadow-sm"
                      : "bg-ivory-100 text-charcoal-800 border-ivory-300 hover:bg-ivory-200"
                  }`}
                >
                  {item.name} ({item.status.replace("_", " ")})
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {/* Title & Representative Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-ivory-300">
        <div>
          <div className="flex items-center gap-2 text-xs text-charcoal-500 mb-1">
            <Building2 className="w-4 h-4 text-forest-700" />
            <span>School Representative Portal</span>
            <span>•</span>
            <span>Signed in as {currentUser.name}</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-charcoal-950">
            {school.name}
          </h1>
          <p className="text-xs text-charcoal-600 mt-1 flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-brass-600" />
            {school.address}, {school.city}, {school.state} • {school.boardCurriculum}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/school/appointments"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-brass-400 text-charcoal-950 hover:bg-brass-300 transition-all shadow-subtle"
          >
            <CalendarCheck className="w-3.5 h-3.5" />
            <span>Campus Visits & Inquiries Panel</span>
          </Link>

          <Link
            href="/school/register"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold border border-ivory-300 bg-ivory-50 text-charcoal-800 hover:bg-ivory-200 transition-all"
          >
            <PlusCircle className="w-3.5 h-3.5 text-forest-700" />
            <span>New Application</span>
          </Link>

          {school.status === "APPROVED" && (
            <Link
              href={`/schools/${school.slug}`}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-forest-900 text-ivory-50 hover:bg-forest-800 transition-all shadow-subtle"
            >
              <span>View Published Profile</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>
      </div>

      {/* Action Required Banner if committee requested updates */}
      {school.status === "ACTION_REQUIRED" && (
        <CorrectionBanner
          schoolId={school.id}
          userId={currentUser.id}
          initialTagline={school.tagline}
          initialMinFee={school.minAnnualFee}
          initialMaxFee={school.maxAnnualFee}
          reviewReason={school.actionReason}
        />
      )}

      {/* Status Stepper & Lifecycle History */}
      <StatusTimeline
        currentStatus={school.status}
        history={school.statusHistory}
      />

      {/* Verification Documents Checklist */}
      <div className="bg-ivory-50 rounded-2xl p-6 border border-ivory-300 shadow-subtle space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-ivory-200">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-forest-800 mb-0.5">
              <Lock className="w-3 h-3 text-brass-600" />
              <span>Private Statutory Vault</span>
            </div>
            <h3 className="font-serif font-bold text-charcoal-900 text-lg">
              Submitted Compliance Certificates
            </h3>
            <p className="text-xs text-charcoal-600">
              Private documents stored outside public hosting for verification committee audit.
            </p>
          </div>
          <span className="text-xs font-bold text-forest-900">
            {school.documents?.length || 0} Certificates Registered
          </span>
        </div>

        <div className="divide-y divide-ivory-200">
          {school.documents?.map((doc: any) => (
            <div key={doc.id} className="py-3.5 flex items-center justify-between gap-4 text-xs">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-forest-900 text-ivory-50 flex items-center justify-center flex-shrink-0">
                  <FileText className="w-4 h-4 text-brass-400" />
                </div>
                <div>
                  <h4 className="font-semibold text-charcoal-900">{doc.title}</h4>
                  <span className="text-[11px] text-charcoal-500">
                    {doc.fileName} • {doc.fileSizeKb} KB • {doc.documentType}
                  </span>
                  {doc.rejectionReason && (
                    <p className="text-[11px] text-red-600 mt-0.5 font-medium">
                      Auditor note: {doc.rejectionReason}
                    </p>
                  )}
                </div>
              </div>

              <div>
                {doc.verificationStatus === "VERIFIED" ? (
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-green-100 text-green-900 border border-green-200">
                    Verified
                  </span>
                ) : doc.verificationStatus === "REJECTED" ? (
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-red-100 text-red-900 border border-red-200">
                    Deficiency Flagged
                  </span>
                ) : (
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-forest-100 text-forest-900 border border-forest-200">
                    Pending Review
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
