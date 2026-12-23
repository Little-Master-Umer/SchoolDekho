"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Star,
  ThumbsUp,
  Flag,
  ShieldCheck,
  MessageSquare,
  AlertTriangle,
  CheckCircle2,
  X,
  ShieldAlert,
  Send,
} from "lucide-react";
import { formatDate } from "@/lib/utils";
import { useDemoAuth } from "@/components/layout/DemoRoleContext";
import {
  submitParentReviewAction,
  markReviewHelpfulAction,
  flagReviewAction,
} from "@/app/actions/communityActions";

interface ReviewItem {
  id: string;
  authorName: string;
  authorRelation: string;
  childGrade?: string | null;
  rating: number;
  title: string;
  comment: string;
  isVerifiedParent: boolean;
  helpfulCount: number;
  schoolReply?: string | null;
  schoolRepliedAt?: Date | string | null;
  createdAt: Date | string;
}

interface SchoolReviewsSectionProps {
  schoolId: string;
  schoolSlug: string;
  schoolName: string;
  reviews: ReviewItem[];
  summary: {
    averageRating: number;
    totalReviews: number;
    distribution: Record<1 | 2 | 3 | 4 | 5, number>;
  };
}

export function SchoolReviewsSection({
  schoolId,
  schoolSlug,
  schoolName,
  reviews,
  summary,
}: SchoolReviewsSectionProps) {
  const router = useRouter();
  const { currentUser } = useDemoAuth();

  // Write review form state
  const [formOpen, setFormOpen] = useState(false);
  const [authorName, setAuthorName] = useState(currentUser.name);
  const [authorRelation, setAuthorRelation] = useState<"PARENT" | "ALUMNI" | "GUARDIAN">("PARENT");
  const [childGrade, setChildGrade] = useState("");
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitFeedback, setSubmitFeedback] = useState<{
    type: "published" | "blocked" | "error";
    message: string;
    signals?: string[];
  } | null>(null);

  // Helpful clicked tracker
  const [votedIds, setVotedIds] = useState<string[]>([]);

  // Flag review modal state
  const [flaggingReviewId, setFlaggingReviewId] = useState<string | null>(null);
  const [flagReason, setFlagReason] = useState<"SPAM" | "FAKE_REVIEW" | "OFFENSIVE" | "ADVERTISING" | "INACCURATE">("SPAM");
  const [flagDetails, setFlagDetails] = useState("");
  const [flagSubmitting, setFlagSubmitting] = useState(false);
  const [flagSuccessMsg, setFlagSuccessMsg] = useState<string | null>(null);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitFeedback(null);

    const res = await submitParentReviewAction(
      {
        schoolId,
        authorName,
        authorRelation,
        childGrade,
        rating,
        title,
        comment,
      },
      currentUser.id,
      schoolSlug
    );

    setSubmitting(false);

    if (!res.success) {
      setSubmitFeedback({
        type: "error",
        message: res.error || "Could not submit your review.",
      });
      return;
    }

    if (res.isBlocked) {
      setSubmitFeedback({
        type: "blocked",
        message:
          res.status === "SPAM"
            ? "Blocked by Automated Spam Guard: this submission triggered commercial/spam policy rules and has been quarantined for Admin Moderation."
            : "Held for Moderation: your review was queued for verification committee review before public display.",
        signals: res.signals,
      });
    } else {
      setSubmitFeedback({
        type: "published",
        message: "Thank you! Your parent review passed authenticity checks and is now published.",
      });
      setTitle("");
      setComment("");
      setChildGrade("");
      setFormOpen(false);
    }

    router.refresh();
  };

  const handleHelpful = async (reviewId: string) => {
    if (votedIds.includes(reviewId)) return;
    setVotedIds((prev) => [...prev, reviewId]);
    await markReviewHelpfulAction(reviewId, schoolSlug);
    router.refresh();
  };

  const handleFlagSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!flaggingReviewId) return;
    setFlagSubmitting(true);

    const res = await flagReviewAction(
      {
        reviewId: flaggingReviewId,
        reason: flagReason,
        details: flagDetails,
      },
      currentUser.id,
      currentUser.name,
      schoolSlug
    );

    setFlagSubmitting(false);
    setFlaggingReviewId(null);
    setFlagDetails("");

    if (res.success) {
      setFlagSuccessMsg(
        res.quarantined
          ? "Report submitted. Multiple community flags triggered automatic quarantine pending admin review."
          : "Report logged in the Admin Moderation Queue. Thank you for keeping SchoolDekho spam-free."
      );
      router.refresh();
    }
  };

  return (
    <section id="reviews" className="space-y-6 pt-4">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-3 border-b border-ivory-300">
        <div>
          <span className="text-xs uppercase tracking-wider font-semibold text-forest-800">
            Community Feedback & Trust
          </span>
          <h2 className="font-serif text-2xl font-bold text-charcoal-950 mt-0.5">
            Parent & Alumni Reviews
          </h2>
        </div>

        <button
          type="button"
          onClick={() => {
            setFormOpen(!formOpen);
            setSubmitFeedback(null);
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-forest-900 text-ivory-50 hover:bg-forest-800 transition-all shadow-subtle"
        >
          <Star className="w-3.5 h-3.5 text-brass-400" />
          <span>{formOpen ? "Close Review Form" : "Write a Parent Review"}</span>
        </button>
      </div>

      {/* Rating Summary Card */}
      <div className="bg-ivory-50 rounded-2xl p-6 border border-ivory-300 shadow-subtle grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        <div className="md:col-span-4 text-center md:text-left md:border-r border-ivory-200 md:pr-6">
          <div className="flex items-center justify-center md:justify-start gap-2">
            <span className="font-serif text-4xl font-bold text-charcoal-950">
              {summary.totalReviews > 0 ? summary.averageRating.toFixed(1) : "—"}
            </span>
            <div className="flex items-center gap-0.5">
              {[1, 2, 3, 4, 5].map((n) => (
                <Star
                  key={n}
                  className={`w-4 h-4 ${
                    n <= Math.round(summary.averageRating)
                      ? "fill-brass-400 text-brass-500"
                      : "text-ivory-400"
                  }`}
                />
              ))}
            </div>
          </div>
          <p className="text-xs text-charcoal-600 mt-1">
            Based on <strong>{summary.totalReviews}</strong> moderated community review{summary.totalReviews === 1 ? "" : "s"}
          </p>
          <div className="inline-flex items-center gap-1.5 mt-2 px-2.5 py-1 rounded-full bg-forest-50 border border-forest-200 text-[10px] font-semibold text-forest-900">
            <ShieldCheck className="w-3.5 h-3.5 text-forest-700" />
            Protected by Automated Spam Guard
          </div>
        </div>

        <div className="md:col-span-8 space-y-1.5">
          {([5, 4, 3, 2, 1] as const).map((star) => {
            const count = summary.distribution[star] || 0;
            const pct = summary.totalReviews > 0 ? Math.round((count / summary.totalReviews) * 100) : 0;
            return (
              <div key={star} className="flex items-center gap-3 text-xs">
                <span className="w-10 font-semibold text-charcoal-700">{star} ★</span>
                <div className="flex-1 h-2 bg-ivory-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-forest-800 rounded-full transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="w-8 text-right text-charcoal-500 text-[11px]">{count}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Feedback banners */}
      {submitFeedback && (
        <div
          className={`p-4 rounded-2xl border text-xs space-y-1.5 ${
            submitFeedback.type === "published"
              ? "bg-green-50 border-green-300 text-green-950"
              : submitFeedback.type === "blocked"
              ? "bg-amber-50 border-amber-300 text-amber-950"
              : "bg-red-50 border-red-300 text-red-950"
          }`}
        >
          <div className="flex items-center gap-2 font-bold">
            {submitFeedback.type === "published" ? (
              <CheckCircle2 className="w-4 h-4 text-green-700" />
            ) : (
              <ShieldAlert className="w-4 h-4 text-amber-700" />
            )}
            <span>{submitFeedback.message}</span>
          </div>
          {submitFeedback.signals && submitFeedback.signals.length > 0 && (
            <p className="text-[11px] pl-6">
              Detection signals: {submitFeedback.signals.join(" • ")}
            </p>
          )}
        </div>
      )}

      {flagSuccessMsg && (
        <div className="p-3.5 rounded-xl bg-forest-50 border border-forest-200 text-xs text-forest-900 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Flag className="w-4 h-4 text-forest-700" />
            <span>{flagSuccessMsg}</span>
          </div>
          <button
            onClick={() => setFlagSuccessMsg(null)}
            className="text-charcoal-500 hover:text-charcoal-900"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Write Review Form */}
      {formOpen && (
        <form
          onSubmit={handleReviewSubmit}
          className="bg-ivory-50 rounded-2xl p-6 border border-forest-700/30 shadow-card space-y-4"
        >
          <div className="flex items-center justify-between pb-2 border-b border-ivory-200">
            <h3 className="font-serif font-bold text-charcoal-950 text-base">
              Share Your Experience with {schoolName}
            </h3>
            <span className="text-[10px] text-charcoal-500">
              Links, phone numbers & promotional spam are auto-blocked
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-[11px] font-semibold text-charcoal-700 block mb-1">
                Your Name *
              </label>
              <input
                type="text"
                required
                minLength={2}
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                className="w-full bg-ivory-100 border border-ivory-300 rounded-xl px-3 py-2 text-xs text-charcoal-900"
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold text-charcoal-700 block mb-1">
                Relation to School *
              </label>
              <select
                value={authorRelation}
                onChange={(e) => setAuthorRelation(e.target.value as any)}
                className="w-full bg-ivory-100 border border-ivory-300 rounded-xl px-3 py-2 text-xs text-charcoal-900"
              >
                <option value="PARENT">Current / Former Parent</option>
                <option value="GUARDIAN">Guardian</option>
                <option value="ALUMNI">Alumni</option>
              </select>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-charcoal-700 block mb-1">
                Child Grade / Cohort (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. Prep School (Grade 7)"
                value={childGrade}
                onChange={(e) => setChildGrade(e.target.value)}
                className="w-full bg-ivory-100 border border-ivory-300 rounded-xl px-3 py-2 text-xs text-charcoal-900"
              />
            </div>
          </div>

          {/* Interactive Star Picker */}
          <div>
            <span className="text-[11px] font-semibold text-charcoal-700 block mb-1.5">
              Overall Campus Rating *
            </span>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  type="button"
                  key={star}
                  onClick={() => setRating(star)}
                  className="p-1 rounded-lg hover:bg-ivory-200 transition-colors"
                >
                  <Star
                    className={`w-6 h-6 ${
                      star <= rating
                        ? "fill-brass-400 text-brass-500"
                        : "text-ivory-400"
                    }`}
                  />
                </button>
              ))}
              <span className="text-xs font-semibold text-charcoal-700 ml-2">
                {rating} out of 5
              </span>
            </div>
          </div>

          <div>
            <label className="text-[11px] font-semibold text-charcoal-700 block mb-1">
              Headline Summary *
            </label>
            <input
              type="text"
              required
              minLength={5}
              placeholder="e.g. Thoughtful faculty mentoring and transparent PKR billing"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-ivory-100 border border-ivory-300 rounded-xl px-3 py-2 text-xs text-charcoal-900"
            />
          </div>

          <div>
            <label className="text-[11px] font-semibold text-charcoal-700 block mb-1">
              Detailed Review (min 20 characters) *
            </label>
            <textarea
              required
              minLength={20}
              rows={4}
              placeholder="Share specific observations about academics, faculty responsiveness, safety, and campus facilities..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="w-full bg-ivory-100 border border-ivory-300 rounded-xl p-3 text-xs text-charcoal-900"
            />
          </div>

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-charcoal-600 hover:bg-ivory-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-semibold bg-forest-900 text-ivory-50 hover:bg-forest-800 disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5 text-brass-400" />
              <span>{submitting ? "Running Spam Check..." : "Publish Review"}</span>
            </button>
          </div>
        </form>
      )}

      {/* Approved Reviews List */}
      <div className="space-y-4">
        {reviews.length === 0 ? (
          <div className="bg-ivory-50 rounded-2xl p-8 border border-ivory-300 text-center text-xs text-charcoal-600">
            No approved parent reviews published yet for this institution. Be the first parent to share an authentic review.
          </div>
        ) : (
          reviews.map((rev) => (
            <article
              key={rev.id}
              className="bg-ivory-50 rounded-2xl p-5 sm:p-6 border border-ivory-300 shadow-subtle space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-serif font-bold text-charcoal-950 text-sm">
                      {rev.authorName}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-ivory-200 text-charcoal-700">
                      {rev.authorRelation}
                    </span>
                    {rev.isVerifiedParent && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-forest-100 text-forest-900 border border-forest-200">
                        <ShieldCheck className="w-3 h-3 text-forest-700" /> Verified Parent
                      </span>
                    )}
                    {rev.childGrade && (
                      <span className="text-[11px] text-charcoal-500">
                        • {rev.childGrade}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1 mt-1">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`w-3.5 h-3.5 ${
                          s <= rev.rating
                            ? "fill-brass-400 text-brass-500"
                            : "text-ivory-400"
                        }`}
                      />
                    ))}
                    <span className="text-[11px] text-charcoal-500 ml-2">
                      {formatDate(rev.createdAt)}
                    </span>
                  </div>
                </div>

                {/* Actions: Helpful & Flag */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleHelpful(rev.id)}
                    disabled={votedIds.includes(rev.id)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors ${
                      votedIds.includes(rev.id)
                        ? "bg-forest-100 border-forest-300 text-forest-900"
                        : "bg-ivory-100 border-ivory-300 text-charcoal-700 hover:bg-ivory-200"
                    }`}
                  >
                    <ThumbsUp className="w-3 h-3" />
                    <span>Helpful ({rev.helpfulCount})</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setFlaggingReviewId(rev.id)}
                    title="Report spam or policy violation"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium border border-ivory-300 bg-ivory-100 text-charcoal-600 hover:text-red-700 hover:border-red-300 hover:bg-red-50 transition-colors"
                  >
                    <Flag className="w-3 h-3" />
                    <span>Flag</span>
                  </button>
                </div>
              </div>

              <div>
                <h4 className="font-serif font-bold text-charcoal-900 text-base">
                  {rev.title}
                </h4>
                <p className="text-xs sm:text-sm text-charcoal-700 leading-relaxed mt-1">
                  {rev.comment}
                </p>
              </div>

              {/* Official School Reply */}
              {rev.schoolReply && (
                <div className="mt-3 p-4 rounded-xl bg-forest-50 border border-forest-200 space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-bold text-forest-950">
                    <span className="inline-flex items-center gap-1.5">
                      <MessageSquare className="w-3.5 h-3.5 text-forest-700" />
                      Official Response from {schoolName}
                    </span>
                    {rev.schoolRepliedAt && (
                      <span className="font-normal text-charcoal-500">
                        {formatDate(rev.schoolRepliedAt)}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-charcoal-800 leading-relaxed">
                    {rev.schoolReply}
                  </p>
                </div>
              )}
            </article>
          ))
        )}
      </div>

      {/* Report / Flag Modal */}
      {flaggingReviewId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal-950/70 backdrop-blur-sm">
          <div className="bg-ivory-50 rounded-3xl max-w-md w-full border border-ivory-300 shadow-modal overflow-hidden">
            <div className="bg-forest-950 text-ivory-100 p-5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-brass-400" />
                <h4 className="font-serif text-lg font-bold">Flag Review for Moderation</h4>
              </div>
              <button
                aria-label="Close flag dialog"
                onClick={() => setFlaggingReviewId(null)}
                className="p-1 rounded-full text-ivory-300 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleFlagSubmit} className="p-5 space-y-4">
              <div>
                <label className="text-xs font-semibold text-charcoal-700 block mb-1.5">
                  Reason for Flagging *
                </label>
                <select
                  value={flagReason}
                  onChange={(e) => setFlagReason(e.target.value as any)}
                  className="w-full bg-ivory-100 border border-ivory-300 rounded-xl px-3 py-2 text-xs text-charcoal-900"
                >
                  <option value="SPAM">Commercial Spam / Bot Content</option>
                  <option value="ADVERTISING">Unauthorized Tuition / Third-Party Ad</option>
                  <option value="FAKE_REVIEW">Fake / Non-Parent Hearsay Review</option>
                  <option value="INACCURATE">Fabricated Fee or Policy Claims</option>
                  <option value="OFFENSIVE">Abusive or Offensive Language</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-charcoal-700 block mb-1">
                  Additional Context (Optional)
                </label>
                <textarea
                  rows={3}
                  placeholder="Provide specific details for the admin moderation team..."
                  value={flagDetails}
                  onChange={(e) => setFlagDetails(e.target.value)}
                  className="w-full bg-ivory-100 border border-ivory-300 rounded-xl p-2.5 text-xs text-charcoal-900"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setFlaggingReviewId(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-charcoal-600 hover:bg-ivory-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={flagSubmitting}
                  className="px-5 py-2 rounded-xl text-xs font-semibold bg-red-700 text-ivory-50 hover:bg-red-800 disabled:opacity-50"
                >
                  {flagSubmitting ? "Reporting..." : "Submit Flag to Admin"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
