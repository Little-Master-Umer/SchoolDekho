"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ShieldCheck,
  ShieldAlert,
  Flag,
  Ban,
  XCircle,
  Search,
  Star,
  CheckCircle2,
  AlertTriangle,
  Clock,
} from "lucide-react";
import { formatDate } from "@/lib/utils";
import {
  moderateFirebaseSchoolReview,
  type ModerationReview,
} from "@/lib/firebase/reviewPortalRepository";

interface ReviewModerationPanelProps {
  reviews: ModerationReview[];
  onUpdated: () => void;
}

export function ReviewModerationPanel({
  reviews,
  onUpdated,
}: ReviewModerationPanelProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const currentStatus = searchParams.get("status") || "ALL";
  const currentSearch = searchParams.get("search") || "";
  const [searchInput, setSearchInput] = useState(currentSearch);
  const [notesById, setNotesById] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const setStatusFilter = (status: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (status === "ALL") {
      params.delete("status");
    } else {
      params.set("status", status);
    }
    router.push(`/admin/reviews?${params.toString()}`);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams(searchParams.toString());
    if (searchInput.trim()) {
      params.set("search", searchInput.trim());
    } else {
      params.delete("search");
    }
    router.push(`/admin/reviews?${params.toString()}`);
  };

  const handleDecision = async (
    review: ModerationReview,
    action: "APPROVED" | "FLAGGED" | "SPAM" | "REJECTED"
  ) => {
    setBusyId(review.id);
    setErrorMsg(null);

    try {
      await moderateFirebaseSchoolReview({
        userId: review.userId,
        schoolId: review.schoolId,
        reviewId: review.id,
        moderationStatus:
          action === "APPROVED"
            ? "PUBLISHED"
            : action === "FLAGGED"
              ? "FLAGGED"
              : "REMOVED",
        moderatorNote: notesById[review.id] || "",
      });
      onUpdated();
      router.refresh();
    } catch (error) {
      setErrorMsg(
        error instanceof Error
          ? error.message
          : "Failed to execute moderation action."
      );
    } finally {
      setBusyId(null);
    }
  };

  const tabs = [
    { id: "ALL", label: "All Reviews" },
    { id: "FLAGGED", label: "Flagged" },
    { id: "SPAM", label: "Blocked Spam" },
    { id: "APPROVED", label: "Published" },
    { id: "REJECTED", label: "Removed" },
  ];

  const statusPill = (status: string) => {
    switch (status) {
      case "APPROVED":
      case "PUBLISHED":
        return "bg-green-100 text-green-900 border-green-300";
      case "FLAGGED":
        return "bg-amber-100 text-amber-900 border-amber-300";
      case "SPAM":
        return "bg-red-100 text-red-900 border-red-300";
      case "REJECTED":
      case "REMOVED":
        return "bg-gray-200 text-gray-800 border-gray-300";
      default:
        return "bg-forest-100 text-forest-900 border-forest-300";
    }
  };

  return (
    <div className="space-y-6">
      {/* Filter & Search Bar */}
      <div className="bg-ivory-50 rounded-2xl p-5 border border-ivory-300 shadow-subtle space-y-4">
        <div className="flex flex-wrap gap-1.5 pb-2 border-b border-ivory-200">
          {tabs.map((tab) => {
            const isActive = currentStatus === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  isActive
                    ? "bg-forest-900 text-ivory-50 shadow-sm"
                    : "bg-ivory-100 text-charcoal-700 hover:bg-ivory-200"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-3 w-4 h-4 text-forest-700" />
            <input
              type="text"
              placeholder="Search reviews by school, author, spam signals, or comment text..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-ivory-100 border border-ivory-300 text-xs text-charcoal-900 focus:outline-none focus:border-forest-700"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-forest-900 text-ivory-50 hover:bg-forest-800 shadow-subtle"
          >
            Filter Reviews
          </button>
        </form>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-red-100 border border-red-300 text-xs text-red-900">
          {errorMsg}
        </div>
      )}

      {/* Moderation Queue Cards */}
      <div className="space-y-4">
        {reviews.length === 0 ? (
          <div className="bg-ivory-50 rounded-2xl p-12 text-center border border-ivory-300 text-xs text-charcoal-600">
            No parent reviews match the selected filter.
          </div>
        ) : (
          reviews.map((rev) => (
            <article
              key={rev.id}
              className="bg-ivory-50 rounded-2xl p-6 border border-ivory-300 shadow-subtle space-y-4"
            >
              {/* Top Meta Row */}
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-3 border-b border-ivory-200">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {rev.school.slug ? (
                      <Link
                        href={`/schools/${rev.school.slug}`}
                        className="text-xs font-bold text-forest-900 hover:underline"
                      >
                        {rev.school.name}
                        {rev.school.city ? ` (${rev.school.city})` : ""}
                      </Link>
                    ) : (
                      <span className="text-xs font-bold text-forest-900">
                        {rev.school.name}
                      </span>
                    )}
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${statusPill(
                        rev.status
                      )}`}
                    >
                      {rev.status}
                    </span>
                    {rev.flagCount > 0 && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300">
                        <Flag className="w-3 h-3" /> {rev.flagCount} Flag{rev.flagCount === 1 ? "" : "s"}
                      </span>
                    )}
                  </div>

                  <h3 className="font-serif text-lg font-bold text-charcoal-950">
                    {rev.title}
                  </h3>

                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-charcoal-600">
                    <span>
                      Author: <strong>{rev.authorName}</strong> ({rev.authorRelation})
                    </span>
                    {rev.childGrade && <span>• {rev.childGrade}</span>}
                    <span>•</span>
                    <span className="inline-flex items-center gap-0.5 font-semibold text-charcoal-800">
                      {rev.rating} <Star className="w-3 h-3 fill-brass-400 text-brass-500" />
                    </span>
                    <span>• {formatDate(rev.createdAt)}</span>
                  </div>
                </div>

                {/* Spam Risk Score Meter */}
                <div className="bg-ivory-100 border border-ivory-300 rounded-xl p-3 min-w-[190px] text-xs space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-charcoal-600">
                      Spam Risk Score
                    </span>
                    <span
                      className={`font-bold ${
                        rev.spamScore >= 70
                          ? "text-red-700"
                          : rev.spamScore >= 35
                          ? "text-amber-700"
                          : "text-green-800"
                      }`}
                    >
                      {rev.spamScore}/100
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-ivory-300 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        rev.spamScore >= 70
                          ? "bg-red-600"
                          : rev.spamScore >= 35
                          ? "bg-amber-500"
                          : "bg-green-600"
                      }`}
                      style={{ width: `${rev.spamScore}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Comment Content */}
              <p className="text-xs sm:text-sm text-charcoal-800 leading-relaxed bg-ivory-100/70 p-4 rounded-xl border border-ivory-200">
                {rev.comment}
              </p>

              {/* Automated Signals */}
              {rev.spamReasons && (
                <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                  <span className="font-semibold text-red-800 inline-flex items-center gap-1 mr-1">
                    <ShieldAlert className="w-3.5 h-3.5" /> Signals:
                  </span>
                  {rev.spamReasons.split(",").map((sig: string, i: number) => (
                    <span
                      key={i}
                      className="px-2 py-0.5 rounded-lg bg-red-50 border border-red-200 text-red-900"
                    >
                      {sig.trim()}
                    </span>
                  ))}
                </div>
              )}

              {/* Automated Review Signals */}
              {rev.flags && rev.flags.length > 0 && (
                <div className="rounded-xl bg-amber-50/70 border border-amber-200 p-3.5 space-y-2 text-xs">
                  <div className="font-bold text-amber-950 text-[11px] flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-700" />
                    <span>Automated Signals ({rev.flags.length})</span>
                  </div>
                  <div className="space-y-1.5">
                    {rev.flags.map((flag: any) => (
                      <div
                        key={flag.id}
                        className="flex flex-wrap items-center justify-between gap-2 text-[11px] bg-ivory-50 px-3 py-2 rounded-lg border border-amber-200/80"
                      >
                        <div>
                          <span className="font-bold text-charcoal-900">{flag.reason}</span>
                          <span className="text-charcoal-500">
                            {" "}
                            by {flag.reporterName || "Reader"}
                          </span>
                          {flag.details && (
                            <span className="text-charcoal-700"> — {flag.details}</span>
                          )}
                        </div>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            flag.resolved
                              ? "bg-green-100 text-green-900"
                              : "bg-amber-200 text-amber-950"
                          }`}
                        >
                          {flag.resolved ? "Resolved" : "Open"}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Moderation Controls */}
              <div className="pt-2 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <input
                  type="text"
                  placeholder="Optional moderation note (internal audit trail)..."
                  value={notesById[rev.id] ?? rev.moderationNotes ?? ""}
                  onChange={(e) =>
                    setNotesById((prev) => ({ ...prev, [rev.id]: e.target.value }))
                  }
                  className="flex-1 bg-ivory-100 border border-ivory-300 rounded-xl px-3 py-2 text-xs text-charcoal-900 focus:outline-none focus:border-forest-700"
                />

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={busyId === rev.id}
                    onClick={() => handleDecision(rev, "APPROVED")}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold bg-green-700 text-ivory-50 hover:bg-green-800 disabled:opacity-50"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Approve & Publish</span>
                  </button>

                  <button
                    type="button"
                    disabled={busyId === rev.id}
                    onClick={() => handleDecision(rev, "FLAGGED")}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold bg-amber-500 text-charcoal-950 hover:bg-amber-400 disabled:opacity-50"
                  >
                    <Flag className="w-3.5 h-3.5" />
                    <span>Flag</span>
                  </button>

                  <button
                    type="button"
                    disabled={busyId === rev.id}
                    onClick={() => handleDecision(rev, "SPAM")}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold bg-red-700 text-ivory-50 hover:bg-red-800 disabled:opacity-50"
                  >
                    <Ban className="w-3.5 h-3.5" />
                    <span>Block Spam</span>
                  </button>

                  <button
                    type="button"
                    disabled={busyId === rev.id}
                    onClick={() => handleDecision(rev, "REJECTED")}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold border border-charcoal-300 bg-ivory-200 text-charcoal-900 hover:bg-ivory-300 disabled:opacity-50"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Reject</span>
                  </button>
                </div>
              </div>
            </article>
          ))
        )}
      </div>
    </div>
  );
}
