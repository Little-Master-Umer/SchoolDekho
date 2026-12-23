"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CalendarCheck,
  MessageSquare,
  Star,
  Clock,
  CheckCircle2,
  XCircle,
  Send,
  Building2,
  Phone,
  Mail,
  Info,
  AlertCircle,
} from "lucide-react";
import { formatDate } from "@/lib/utils";
import {
  formatTourSlot,
  respondToFirebaseInquiry,
  updateFirebaseTourBooking,
  type SchoolRepresentativeDashboardData,
} from "@/lib/firebase/bookingPortalRepository";
import { replyToFirebaseSchoolReview } from "@/lib/firebase/reviewPortalRepository";

interface SchoolAppointmentsPanelProps {
  repName: string;
  schools: SchoolRepresentativeDashboardData["schools"];
  selectedSchoolId?: string;
  appointments: SchoolRepresentativeDashboardData["appointments"];
  inquiries: SchoolRepresentativeDashboardData["inquiries"];
  reviews: SchoolRepresentativeDashboardData["reviews"];
  metrics: SchoolRepresentativeDashboardData["metrics"];
  onDataChanged: () => void;
}

export function SchoolAppointmentsPanel({
  repName,
  schools,
  selectedSchoolId,
  appointments,
  inquiries,
  reviews,
  metrics,
  onDataChanged,
}: SchoolAppointmentsPanelProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"appointments" | "inquiries" | "reviews">(
    "appointments"
  );

  // Appointment inline edit state
  const [editingAptId, setEditingAptId] = useState<string | null>(null);
  const [aptStatus, setAptStatus] = useState<"CONFIRMED" | "CANCELLED">(
    "CONFIRMED"
  );
  const [preferredDate, setPreferredDate] = useState("");
  const [preferredSlot, setPreferredSlot] = useState<
    "MORNING_0930" | "MIDDAY_1130" | "AFTERNOON_1400"
  >("MORNING_0930");
  const [savingApt, setSavingApt] = useState(false);

  // Inquiry inline reply state
  const [replyingInquiryId, setReplyingInquiryId] = useState<string | null>(null);
  const [inquiryResponse, setInquiryResponse] = useState("");
  const [savingInquiry, setSavingInquiry] = useState(false);

  // Review official reply state
  const [replyingReviewId, setReplyingReviewId] = useState<string | null>(null);
  const [reviewReplyText, setReviewReplyText] = useState("");
  const [savingReviewReply, setSavingReviewReply] = useState(false);

  const [actionError, setActionError] = useState<string | null>(null);

  const startEditingAppointment = (
    apt: SchoolRepresentativeDashboardData["appointments"][number]
  ) => {
    setActionError(null);
    setEditingAptId(apt.id);
    setAptStatus(apt.status === "CANCELLED" ? "CANCELLED" : "CONFIRMED");
    setPreferredDate(apt.preferredDate);
    setPreferredSlot(apt.preferredSlot);
  };

  const handleSaveAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAptId) return;
    setSavingApt(true);
    setActionError(null);

    try {
      const appointment = appointments.find((entry) => entry.id === editingAptId);
      if (!appointment) throw new Error("Campus visit request not found.");
      await updateFirebaseTourBooking({
        schoolId: appointment.school.id,
        bookingId: editingAptId,
        status: aptStatus,
        preferredDate,
        preferredSlot,
      });
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Could not update appointment."
      );
      setSavingApt(false);
      return;
    }

    setSavingApt(false);
    setEditingAptId(null);
    onDataChanged();
    router.refresh();
  };

  const handleSaveInquiryReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyingInquiryId) return;
    setSavingInquiry(true);
    setActionError(null);

    try {
      const inquiry = inquiries.find((entry) => entry.id === replyingInquiryId);
      if (!inquiry) throw new Error("Admissions inquiry not found.");
      await respondToFirebaseInquiry({
        schoolId: inquiry.school.id,
        inquiryId: replyingInquiryId,
        responseText: inquiryResponse,
        status: "RESPONDED",
      });
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "Failed to send inquiry response."
      );
      setSavingInquiry(false);
      return;
    }

    setSavingInquiry(false);
    setReplyingInquiryId(null);
    setInquiryResponse("");
    onDataChanged();
    router.refresh();
  };

  const handleSaveReviewReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyingReviewId) return;
    setSavingReviewReply(true);
    setActionError(null);

    try {
      const review = reviews.find((entry) => entry.id === replyingReviewId);
      if (!review) throw new Error("Published parent review not found.");
      await replyToFirebaseSchoolReview({
        schoolId: review.school.id,
        reviewId: replyingReviewId,
        schoolReply: reviewReplyText,
      });
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "Failed to post official response."
      );
      setSavingReviewReply(false);
      return;
    }

    setSavingReviewReply(false);
    setReplyingReviewId(null);
    setReviewReplyText("");
    onDataChanged();
    router.refresh();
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-8">
      {/* Banner */}
      <div className="rounded-2xl bg-forest-50 border border-forest-200 px-4 py-3 flex items-start gap-2.5 text-xs text-forest-900">
        <Info className="w-4 h-4 text-forest-700 flex-shrink-0 mt-0.5" />
        <p className="text-[11px] leading-relaxed">
          <strong>School Representative Admissions Panel ({repName}):</strong> Manage incoming parent campus visit appointments, answer admissions questions, and respond officially to verified parent reviews for your schools.
        </p>
      </div>

      {/* Header + School Filter */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-ivory-300">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-forest-800 uppercase tracking-wider mb-1">
            <Building2 className="w-4 h-4 text-forest-700" />
            <span>Campus Admissions Desk</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-charcoal-950">
            Appointments, Inquiries & Parent Reviews
          </h1>
        </div>

        <Link
          href="/school/application"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold border border-ivory-300 bg-ivory-50 text-charcoal-800 hover:bg-ivory-200"
        >
          <span>Verification Status Portal</span>
        </Link>
      </div>

      {/* Campus Switcher Pills */}
      {schools.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 bg-ivory-50 p-3.5 rounded-2xl border border-ivory-300">
          <span className="text-xs font-semibold text-charcoal-700 mr-1">
            Filter Campus:
          </span>
          <Link
            href="/school/appointments"
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
              !selectedSchoolId
                ? "bg-forest-900 text-ivory-50 border-forest-900"
                : "bg-ivory-100 text-charcoal-700 border-ivory-300 hover:bg-ivory-200"
            }`}
          >
            All My Campuses ({schools.length})
          </Link>
          {schools.map((s) => (
            <Link
              key={s.id}
              href={`/school/appointments?schoolId=${s.id}`}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                selectedSchoolId === s.id
                  ? "bg-forest-900 text-ivory-50 border-forest-900"
                  : "bg-ivory-100 text-charcoal-700 border-ivory-300 hover:bg-ivory-200"
              }`}
            >
              {s.name} ({s.city})
            </Link>
          ))}
        </div>
      )}

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-ivory-50 border border-ivory-300 shadow-subtle space-y-1">
          <div className="flex items-center justify-between text-charcoal-500 text-xs">
            <span>Total Campus Visits</span>
            <CalendarCheck className="w-4 h-4 text-forest-700" />
          </div>
          <div className="text-2xl font-bold font-serif text-charcoal-950">
            {metrics.totalAppointments}
          </div>
          <span className="text-[11px] text-charcoal-500 block">Across assigned schools</span>
        </div>

        <div className="p-4 rounded-2xl bg-ivory-50 border border-ivory-300 shadow-subtle space-y-1">
          <div className="flex items-center justify-between text-charcoal-500 text-xs">
            <span>Pending Confirmation</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-bold font-serif text-amber-700">
            {metrics.requestedAppointments}
          </div>
          <span className="text-[11px] text-charcoal-500 block">Awaiting slot assignment</span>
        </div>

        <div className="p-4 rounded-2xl bg-ivory-50 border border-ivory-300 shadow-subtle space-y-1">
          <div className="flex items-center justify-between text-charcoal-500 text-xs">
            <span>Confirmed Tours</span>
            <CheckCircle2 className="w-4 h-4 text-green-700" />
          </div>
          <div className="text-2xl font-bold font-serif text-green-800">
            {metrics.confirmedAppointments}
          </div>
          <span className="text-[11px] text-charcoal-500 block">Confirmed or rescheduled</span>
        </div>

        <div className="p-4 rounded-2xl bg-ivory-50 border border-ivory-300 shadow-subtle space-y-1">
          <div className="flex items-center justify-between text-charcoal-500 text-xs">
            <span>Open Parent Inquiries</span>
            <MessageSquare className="w-4 h-4 text-forest-700" />
          </div>
          <div className="text-2xl font-bold font-serif text-forest-950">
            {metrics.openInquiries}
          </div>
          <span className="text-[11px] text-charcoal-500 block">Need admissions reply</span>
        </div>
      </div>

      {/* Section Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-ivory-300 pb-3">
        <button
          onClick={() => setActiveTab("appointments")}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all inline-flex items-center gap-1.5 ${
            activeTab === "appointments"
              ? "bg-forest-900 text-ivory-50"
              : "bg-ivory-50 border border-ivory-300 text-charcoal-700 hover:bg-ivory-200"
          }`}
        >
          <CalendarCheck className="w-4 h-4" />
          <span>Campus Appointments ({appointments.length})</span>
        </button>

        <button
          onClick={() => setActiveTab("inquiries")}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all inline-flex items-center gap-1.5 ${
            activeTab === "inquiries"
              ? "bg-forest-900 text-ivory-50"
              : "bg-ivory-50 border border-ivory-300 text-charcoal-700 hover:bg-ivory-200"
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          <span>Parent Inquiries ({inquiries.length})</span>
        </button>

        <button
          onClick={() => setActiveTab("reviews")}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all inline-flex items-center gap-1.5 ${
            activeTab === "reviews"
              ? "bg-forest-900 text-ivory-50"
              : "bg-ivory-50 border border-ivory-300 text-charcoal-700 hover:bg-ivory-200"
          }`}
        >
          <Star className="w-4 h-4" />
          <span>Published Parent Reviews ({reviews.length})</span>
        </button>
      </div>

      {actionError && (
        <div className="p-3.5 rounded-xl bg-red-100 border border-red-300 text-xs text-red-900 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{actionError}</span>
        </div>
      )}

      {/* Tab 1: Campus Appointments */}
      {activeTab === "appointments" && (
        <div className="space-y-4">
          {appointments.length === 0 ? (
            <div className="bg-ivory-50 rounded-2xl p-10 text-center border border-ivory-300 text-xs text-charcoal-600">
              No campus visit appointments logged for the selected campus yet.
            </div>
          ) : (
            appointments.map((apt) => (
              <div
                key={apt.id}
                className="bg-ivory-50 rounded-2xl p-6 border border-ivory-300 shadow-subtle space-y-4"
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2 py-0.5 rounded font-mono text-[10px] font-bold bg-ivory-200 text-charcoal-800">
                        {apt.referenceCode}
                      </span>
                      <span className="text-xs font-bold text-forest-900">
                        {apt.school.name} ({apt.school.city})
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${statusBadge(
                          apt.status
                        )}`}
                      >
                        {apt.status}
                      </span>
                    </div>

                    <h3 className="font-serif text-lg font-bold text-charcoal-950">
                      {apt.parentName}
                      {apt.childName ? ` — Student: ${apt.childName}` : ""}
                    </h3>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-charcoal-600">
                      <span className="inline-flex items-center gap-1">
                        <Phone className="w-3.5 h-3.5 text-forest-700" />
                        {apt.parentPhone}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Mail className="w-3.5 h-3.5 text-forest-700" />
                        {apt.parentEmail}
                      </span>
                      <span>• Target Cohort: <strong>{apt.targetGrade}</strong></span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      editingAptId === apt.id
                        ? setEditingAptId(null)
                        : startEditingAppointment(apt)
                    }
                    className="px-4 py-2 rounded-xl text-xs font-semibold bg-forest-900 text-ivory-50 hover:bg-forest-800 flex-shrink-0"
                  >
                    {editingAptId === apt.id ? "Close Editor" : "Manage Visit Slot"}
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 p-3.5 rounded-xl bg-ivory-100 border border-ivory-200 text-xs">
                  <div>
                    <span className="text-charcoal-500 font-semibold block">Parent Requested</span>
                    <span className="font-medium text-charcoal-900">
                      {apt.preferredDate} • {apt.preferredWindow}
                    </span>
                    {apt.notes && (
                      <p className="text-[11px] text-charcoal-600 mt-1 italic">
                        &ldquo;{apt.notes}&rdquo;
                      </p>
                    )}
                  </div>
                  <div>
                    <span className="text-charcoal-500 font-semibold block">Confirmed Visit Slot</span>
                    <span className="font-medium text-forest-900 block">
                      {apt.status === "CONFIRMED"
                        ? `${apt.preferredDate} • ${formatTourSlot(apt.preferredSlot)}`
                        : "Pending slot confirmation"}
                    </span>
                  </div>
                </div>

                {/* Inline Slot Management Form */}
                {editingAptId === apt.id && (
                  <form
                    onSubmit={handleSaveAppointment}
                    className="p-4 rounded-2xl bg-forest-50 border border-forest-200 space-y-3"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-[11px] font-semibold text-charcoal-700 block mb-1">
                          Update Appointment Status *
                        </label>
                        <select
                          value={aptStatus}
                          onChange={(e) =>
                            setAptStatus(
                              e.target.value as "CONFIRMED" | "CANCELLED"
                            )
                          }
                          className="w-full bg-ivory-50 border border-ivory-300 rounded-xl px-3 py-2 text-xs text-charcoal-900"
                        >
                          <option value="CONFIRMED">Confirmed</option>
                          <option value="CANCELLED">Cancelled</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-[11px] font-semibold text-charcoal-700 block mb-1">
                          Confirmed Date *
                        </label>
                        <input
                          type="date"
                          required
                          value={preferredDate}
                          onChange={(e) => setPreferredDate(e.target.value)}
                          className="w-full bg-ivory-50 border border-ivory-300 rounded-xl px-3 py-2 text-xs text-charcoal-900"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-[11px] font-semibold text-charcoal-700 block mb-1">
                        Visit Slot *
                      </label>
                      <select
                        required
                        value={preferredSlot}
                        onChange={(e) =>
                          setPreferredSlot(
                            e.target.value as
                              | "MORNING_0930"
                              | "MIDDAY_1130"
                              | "AFTERNOON_1400"
                          )
                        }
                        className="w-full bg-ivory-50 border border-ivory-300 rounded-xl px-3 py-2 text-xs text-charcoal-900"
                      >
                        <option value="MORNING_0930">Morning (9:30 AM)</option>
                        <option value="MIDDAY_1130">Midday (11:30 AM)</option>
                        <option value="AFTERNOON_1400">Afternoon (2:00 PM)</option>
                      </select>
                    </div>

                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingAptId(null)}
                        className="px-3 py-1.5 rounded-xl text-xs font-semibold text-charcoal-600"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={savingApt}
                        className="px-4 py-2 rounded-xl text-xs font-semibold bg-forest-900 text-ivory-50 hover:bg-forest-800 disabled:opacity-50"
                      >
                        {savingApt ? "Saving..." : "Save Appointment Update"}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab 2: Parent Inquiries */}
      {activeTab === "inquiries" && (
        <div className="space-y-4">
          {inquiries.length === 0 ? (
            <div className="bg-ivory-50 rounded-2xl p-10 text-center border border-ivory-300 text-xs text-charcoal-600">
              No admissions inquiries received yet.
            </div>
          ) : (
            inquiries.map((inq) => (
              <div
                key={inq.id}
                className="bg-ivory-50 rounded-2xl p-6 border border-ivory-300 shadow-subtle space-y-3 text-xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <span className="font-bold text-forest-900 block">
                      {inq.school.name} ({inq.school.city})
                    </span>
                    <h3 className="font-serif text-base font-bold text-charcoal-950 mt-0.5">
                      {inq.subject}
                    </h3>
                    <span className="text-[11px] text-charcoal-500">
                      From {inq.parentName} ({inq.parentEmail}) • {formatDate(inq.createdAt)}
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

                <p className="text-charcoal-800 leading-relaxed bg-ivory-100 p-3.5 rounded-xl border border-ivory-200">
                  {inq.message}
                </p>

                {inq.responseText && (
                  <div className="p-3.5 rounded-xl bg-forest-50 border border-forest-200 text-forest-950">
                    <span className="font-bold block text-[11px] mb-0.5">
                      Your Official Reply:
                    </span>
                    <p>{inq.responseText}</p>
                  </div>
                )}

                {replyingInquiryId === inq.id ? (
                  <form onSubmit={handleSaveInquiryReply} className="space-y-2.5 pt-2">
                    <textarea
                      required
                      minLength={5}
                      rows={3}
                      placeholder="Write a clear response for the parent..."
                      value={inquiryResponse}
                      onChange={(e) => setInquiryResponse(e.target.value)}
                      className="w-full bg-ivory-100 border border-ivory-300 rounded-xl p-3 text-xs text-charcoal-900"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setReplyingInquiryId(null)}
                        className="px-3 py-1.5 rounded-xl text-xs font-semibold text-charcoal-600"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={savingInquiry}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-forest-900 text-ivory-50"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>{savingInquiry ? "Sending..." : "Send Response"}</span>
                      </button>
                    </div>
                  </form>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setReplyingInquiryId(inq.id);
                      setInquiryResponse(inq.responseText || "");
                    }}
                    className="px-4 py-2 rounded-xl text-xs font-semibold bg-forest-900 text-ivory-50 hover:bg-forest-800"
                  >
                    {inq.responseText ? "Update Reply" : "Reply to Parent"}
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab 3: Official School Replies to Parent Reviews */}
      {activeTab === "reviews" && (
        <div className="space-y-4">
          {reviews.length === 0 ? (
            <div className="bg-ivory-50 rounded-2xl p-10 text-center border border-ivory-300 text-xs text-charcoal-600">
              No published parent reviews on your managed campuses yet.
            </div>
          ) : (
            reviews.map((rev) => (
              <div
                key={rev.id}
                className="bg-ivory-50 rounded-2xl p-6 border border-ivory-300 shadow-subtle space-y-3 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-bold text-forest-900 block">
                      {rev.school.name} ({rev.school.city})
                    </span>
                    <h4 className="font-serif text-base font-bold text-charcoal-950">
                      {rev.title}
                    </h4>
                    <span className="text-[11px] text-charcoal-500">
                      By {rev.authorName} ({rev.rating}/5 ★) • {formatDate(rev.createdAt)}
                    </span>
                  </div>
                </div>

                <p className="text-charcoal-800">{rev.comment}</p>

                {rev.schoolReply && (
                  <div className="p-3.5 rounded-xl bg-forest-50 border border-forest-200 text-forest-950">
                    <span className="font-bold block text-[11px] mb-0.5">
                      Official School Response:
                    </span>
                    <p>{rev.schoolReply}</p>
                  </div>
                )}

                {replyingReviewId === rev.id ? (
                  <form onSubmit={handleSaveReviewReply} className="space-y-2.5 pt-2">
                    <textarea
                      required
                      minLength={5}
                      rows={3}
                      placeholder="Write an official institutional response..."
                      value={reviewReplyText}
                      onChange={(e) => setReviewReplyText(e.target.value)}
                      className="w-full bg-ivory-100 border border-ivory-300 rounded-xl p-3 text-xs text-charcoal-900"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setReplyingReviewId(null)}
                        className="px-3 py-1.5 rounded-xl text-xs font-semibold text-charcoal-600"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={savingReviewReply}
                        className="px-4 py-2 rounded-xl text-xs font-semibold bg-forest-900 text-ivory-50"
                      >
                        {savingReviewReply ? "Posting..." : "Post Official Reply"}
                      </button>
                    </div>
                  </form>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setReplyingReviewId(rev.id);
                      setReviewReplyText(rev.schoolReply || "");
                    }}
                    className="px-4 py-2 rounded-xl text-xs font-semibold border border-forest-900/30 text-forest-950 hover:bg-forest-900 hover:text-ivory-50 transition-all"
                  >
                    {rev.schoolReply ? "Edit Official Reply" : "Respond to Review"}
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
