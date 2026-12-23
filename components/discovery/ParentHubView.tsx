"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDemoAuth } from "@/components/layout/DemoRoleContext";
import { SchoolCard, SchoolCardProps } from "@/components/discovery/SchoolCard";
import { cancelFirebaseTourBooking } from "@/lib/firebase/bookingPortalRepository";
import { formatDate } from "@/lib/utils";
import {
  CalendarCheck,
  Heart,
  MessageSquare,
  MapPin,
  Clock,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Info,
} from "lucide-react";

interface ParentHubViewProps {
  appointments: {
    id: string;
    referenceCode: string;
    school: { id: string; name: string; slug: string; city: string };
    targetGrade: string;
    preferredDate: string;
    preferredWindow: string;
    confirmedSlot: string | null;
    schoolResponseNote: string | null;
    status: string;
  }[];
  inquiries: {
    id: string;
    school: { id: string; name: string; slug: string; city: string };
    createdAt: Date;
    status: string;
    subject: string;
    message: string;
    responseText?: string;
  }[];
  allApprovedSchools: SchoolCardProps[];
  onDataChanged: () => void;
}

export function ParentHubView({
  appointments,
  inquiries,
  allApprovedSchools,
  onDataChanged,
}: ParentHubViewProps) {
  const router = useRouter();
  const { currentUser, favorites } = useDemoAuth();
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const shortlistedSchools = allApprovedSchools.filter((s) =>
    favorites.includes(s.id)
  );

  const handleCancel = async (appointmentId: string) => {
    setCancellingId(appointmentId);
    setActionError(null);
    try {
      await cancelFirebaseTourBooking(appointmentId);
      onDataChanged();
      router.refresh();
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Could not cancel this visit."
      );
    } finally {
      setCancellingId(null);
    }
  };

  const statusBadge = (status: string) => {
    switch (status) {
      case "CONFIRMED":
        return "bg-green-100 text-green-900 border-green-300";
      case "RESCHEDULED":
        return "bg-amber-100 text-amber-900 border-amber-300";
      case "COMPLETED":
        return "bg-forest-100 text-forest-900 border-forest-300";
      case "CANCELLED":
        return "bg-gray-200 text-gray-700 border-gray-300";
      default:
        return "bg-brass-100 text-brass-900 border-brass-300";
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-12">
      {/* Header */}
      <div className="space-y-3 pb-6 border-b border-ivory-300">
        <div className="rounded-2xl bg-forest-50 border border-forest-200 px-4 py-3 flex items-start gap-2.5 text-xs text-forest-900">
          <Info className="w-4 h-4 text-forest-700 flex-shrink-0 mt-0.5" />
          <p className="text-[11px] leading-relaxed">
            <strong>Parent Hub (Demo Persona: {currentUser.name}):</strong> Track your scheduled campus tours, direct admissions inquiries, and saved shortlist in one place.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-2">
          <div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-charcoal-950">
              My Campus Visits, Inquiries & Shortlist
            </h1>
            <p className="text-sm text-charcoal-600 mt-1">
              Coordinate campus tour confirmations directly with verified school admissions offices.
            </p>
          </div>
          <Link
            href="/schools"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold bg-forest-900 text-ivory-50 hover:bg-forest-800"
          >
            <span>Explore More Schools</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Section 1: Campus Tour Appointments */}
      <section className="space-y-4">
        {actionError && (
          <div className="rounded-xl border border-red-300 bg-red-100 p-3 text-xs text-red-900">
            {actionError}
          </div>
        )}
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-2xl font-bold text-charcoal-950 flex items-center gap-2">
            <CalendarCheck className="w-5 h-5 text-forest-700" />
            <span>Scheduled Campus Tours ({appointments.length})</span>
          </h2>
        </div>

        {appointments.length === 0 ? (
          <div className="bg-ivory-50 rounded-2xl p-8 border border-ivory-300 text-center text-xs text-charcoal-600">
            You haven’t booked any campus visits yet. Open any verified school dossier and click &ldquo;Book a Private Campus Tour&rdquo;.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {appointments.map((apt) => (
              <div
                key={apt.id}
                className="bg-ivory-50 rounded-2xl p-5 border border-ivory-300 shadow-subtle space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-charcoal-500 block">
                      {apt.referenceCode}
                    </span>
                    <Link
                      href={`/schools/${apt.school.slug}`}
                      className="font-serif text-lg font-bold text-charcoal-950 hover:text-forest-800"
                    >
                      {apt.school.name}
                    </Link>
                    <p className="text-[11px] text-charcoal-600 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3 text-brass-600" />
                      {apt.school.city} • {apt.targetGrade}
                    </p>
                  </div>

                  <span
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${statusBadge(
                      apt.status
                    )}`}
                  >
                    {apt.status}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-ivory-100 border border-ivory-200 text-xs space-y-1">
                  <div className="flex items-center gap-1.5 text-charcoal-800 font-medium">
                    <Clock className="w-3.5 h-3.5 text-forest-700" />
                    <span>
                      Requested: {apt.preferredDate} ({apt.preferredWindow})
                    </span>
                  </div>
                  {apt.confirmedSlot && (
                    <div className="flex items-center gap-1.5 text-green-900 font-bold">
                      <CheckCircle2 className="w-3.5 h-3.5 text-green-700" />
                      <span>Confirmed Slot: {apt.confirmedSlot}</span>
                    </div>
                  )}
                  {apt.schoolResponseNote && (
                    <p className="text-[11px] text-charcoal-700 pt-1 border-t border-ivory-200">
                      <strong>Admissions Note:</strong> {apt.schoolResponseNote}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between pt-1 text-xs">
                  <Link
                    href={`/schools/${apt.school.slug}`}
                    className="font-semibold text-forest-800 hover:underline"
                  >
                    Open Campus Dossier
                  </Link>
                  {(apt.status === "REQUESTED" || apt.status === "CONFIRMED" || apt.status === "RESCHEDULED") && (
                    <button
                      type="button"
                      disabled={cancellingId === apt.id}
                      onClick={() => handleCancel(apt.id)}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-700 hover:text-red-900 disabled:opacity-50"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>{cancellingId === apt.id ? "Cancelling..." : "Cancel Visit"}</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Section 2: Admissions Inquiries */}
      <section className="space-y-4">
        <h2 className="font-serif text-2xl font-bold text-charcoal-950 flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-forest-700" />
          <span>Direct Admissions Inquiries ({inquiries.length})</span>
        </h2>

        {inquiries.length === 0 ? (
          <div className="bg-ivory-50 rounded-2xl p-8 border border-ivory-300 text-center text-xs text-charcoal-600">
            No admissions questions sent yet. Use &ldquo;Ask Admissions a Question&rdquo; on any school profile.
          </div>
        ) : (
          <div className="space-y-3">
            {inquiries.map((inq) => (
              <div
                key={inq.id}
                className="bg-ivory-50 rounded-2xl p-5 border border-ivory-300 shadow-subtle space-y-2.5 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <Link
                      href={`/schools/${inq.school.slug}`}
                      className="font-serif font-bold text-base text-charcoal-950 hover:text-forest-800"
                    >
                      {inq.school.name}
                    </Link>
                    <span className="text-[11px] text-charcoal-500 ml-2">
                      • {formatDate(inq.createdAt)}
                    </span>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                      inq.status === "RESPONDED"
                        ? "bg-green-100 text-green-900 border-green-300"
                        : "bg-amber-100 text-amber-900 border-amber-300"
                    }`}
                  >
                    {inq.status}
                  </span>
                </div>

                <div>
                  <div className="font-semibold text-charcoal-900">{inq.subject}</div>
                  <p className="text-charcoal-700 mt-0.5">{inq.message}</p>
                </div>

                {inq.responseText && (
                  <div className="p-3.5 rounded-xl bg-forest-50 border border-forest-200 text-forest-950">
                    <span className="font-bold block text-[11px] mb-0.5">
                      Official School Response:
                    </span>
                    <p>{inq.responseText}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Section 3: Saved / Shortlisted Schools */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-2xl font-bold text-charcoal-950 flex items-center gap-2">
            <Heart className="w-5 h-5 text-brass-600" />
            <span>Shortlisted Campuses ({shortlistedSchools.length})</span>
          </h2>
          <Link
            href="/compare"
            className="text-xs font-semibold text-forest-800 hover:underline"
          >
            Compare Shortlisted Schools →
          </Link>
        </div>

        {shortlistedSchools.length === 0 ? (
          <div className="bg-ivory-50 rounded-2xl p-8 border border-ivory-300 text-center text-xs text-charcoal-600">
            Your shortlist is currently empty. Tap the heart icon on any campus card to save it here.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {shortlistedSchools.map((school) => (
              <SchoolCard key={school.id} {...school} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
