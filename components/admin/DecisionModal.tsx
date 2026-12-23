"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { executeFirebaseApplicationDecision } from "@/lib/firebase/applicationPortalRepository";
import {
  ShieldCheck,
  AlertTriangle,
  XCircle,
  PauseCircle,
  Clock,
  X,
  AlertCircle,
} from "lucide-react";
import { useDemoAuth } from "@/components/layout/DemoRoleContext";

interface DecisionModalProps {
  schoolId: string;
  schoolName: string;
  currentStatus: string;
  isOpen: boolean;
  onClose: () => void;
  onUpdated: () => void;
}

export function DecisionModal({
  schoolId,
  schoolName,
  currentStatus,
  isOpen,
  onClose,
  onUpdated,
}: DecisionModalProps) {
  const { currentUser } = useDemoAuth();

  const [decision, setDecision] = useState<
    "UNDER_REVIEW" | "APPROVED" | "ACTION_REQUIRED" | "REJECTED" | "SUSPENDED"
  >(
    currentStatus === "APPROVED"
      ? "SUSPENDED"
      : currentStatus === "SUBMITTED"
      ? "UNDER_REVIEW"
      : "APPROVED"
  );
  const [reason, setReason] = useState("");
  const [internalNotes, setInternalNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showConfirm, setShowConfirm] = useState(false);

  if (!isOpen) return null;

  const requiresReason =
    decision === "REJECTED" ||
    decision === "ACTION_REQUIRED" ||
    decision === "SUSPENDED";

  const handleReviewClick = () => {
    setError(null);
    if (requiresReason && (!reason || reason.trim().length < 5)) {
      setError("A specific, detailed justification (min 5 characters) is mandatory.");
      return;
    }
    setShowConfirm(true);
  };

  const handleApply = async () => {
    if (requiresReason && (!reason || reason.trim().length < 5)) {
      setError("A specific, detailed justification (min 5 characters) is mandatory.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      await executeFirebaseApplicationDecision({
        schoolId,
        decision,
        reason: reason.trim() || undefined,
        internalNotes: internalNotes.trim() || undefined,
      });
      setShowConfirm(false);
      onClose();
      onUpdated();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to record review decision."
      );
      setShowConfirm(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal-950/75 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          transition={{ duration: 0.2 }}
          className="bg-ivory-50 rounded-3xl max-w-lg w-full border border-ivory-300 shadow-modal overflow-hidden"
        >
          {/* Header */}
          <div className="bg-forest-950 text-ivory-100 p-6 flex items-center justify-between">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-brass-400">
                Statutory Verification Committee ({currentUser.name})
              </div>
              <h3 className="font-serif text-xl font-bold text-ivory-50 mt-0.5">
                Record Audit Decision
              </h3>
              <p className="text-xs text-ivory-300">{schoolName}</p>
            </div>
            <button
              aria-label="Close decision modal"
              onClick={onClose}
              className="p-1.5 rounded-full text-ivory-300 hover:text-white hover:bg-forest-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6 space-y-5">
            {showConfirm ? (
              <div className="space-y-4 py-2">
                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 text-xs text-amber-950 space-y-2">
                  <div className="flex items-center gap-2 font-bold text-sm text-amber-900">
                    <AlertTriangle className="w-4 h-4 text-amber-700" />
                    <span>Confirm Consequential Action</span>
                  </div>
                  <p>
                    You are about to transition <strong className="font-semibold">{schoolName}</strong> from{" "}
                    <strong>{currentStatus}</strong> to <strong className="text-forest-950">{decision}</strong>.
                  </p>
                  {decision === "APPROVED" && (
                    <p className="text-[11px] text-green-900 font-medium">
                      This school will immediately appear in public search results and profile discovery.
                    </p>
                  )}
                  {(decision === "REJECTED" || decision === "SUSPENDED" || decision === "ACTION_REQUIRED") && (
                    <p className="text-[11px] text-red-900 font-medium">
                      This school will remain hidden from public discovery.
                    </p>
                  )}
                  {reason && (
                    <p className="text-[11px] italic text-charcoal-800 border-t border-amber-200 pt-2">
                      Recorded Reason: &ldquo;{reason}&rdquo;
                    </p>
                  )}
                </div>

                {error && (
                  <div className="p-3 rounded-xl bg-red-100 border border-red-300 text-xs text-red-900 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-red-700 flex-shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowConfirm(false)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-charcoal-700 hover:bg-ivory-200"
                  >
                    Back to Edits
                  </button>
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={handleApply}
                    className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-forest-900 text-ivory-50 hover:bg-forest-800 shadow-subtle disabled:opacity-50"
                  >
                    {isSubmitting ? "Recording Decision..." : "Confirm & Execute Decision"}
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Select Decision Action */}
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-charcoal-700 block mb-2">
                    Decision Outcome *
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setDecision("UNDER_REVIEW")}
                      className={`p-3 rounded-xl border text-left text-xs font-bold transition-all flex items-center gap-2 col-span-2 ${
                        decision === "UNDER_REVIEW"
                          ? "bg-forest-50 border-forest-600 text-forest-900 ring-2 ring-forest-200"
                          : "bg-ivory-100 border-ivory-300 text-charcoal-700 hover:border-forest-400"
                      }`}
                    >
                      <Clock className="w-4 h-4 text-forest-700" />
                      <span>Assign / Mark Under Review</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setDecision("APPROVED")}
                      className={`p-3 rounded-xl border text-left text-xs font-bold transition-all flex items-center gap-2 ${
                        decision === "APPROVED"
                          ? "bg-green-50 border-green-600 text-green-900 ring-2 ring-green-200"
                          : "bg-ivory-100 border-ivory-300 text-charcoal-700 hover:border-green-400"
                      }`}
                    >
                      <ShieldCheck className="w-4 h-4 text-green-700" />
                      <span>Approve & Publish</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setDecision("ACTION_REQUIRED")}
                      className={`p-3 rounded-xl border text-left text-xs font-bold transition-all flex items-center gap-2 ${
                        decision === "ACTION_REQUIRED"
                          ? "bg-amber-50 border-amber-600 text-amber-900 ring-2 ring-amber-200"
                          : "bg-ivory-100 border-ivory-300 text-charcoal-700 hover:border-amber-400"
                      }`}
                    >
                      <AlertTriangle className="w-4 h-4 text-amber-700" />
                      <span>Request Corrections</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setDecision("REJECTED")}
                      className={`p-3 rounded-xl border text-left text-xs font-bold transition-all flex items-center gap-2 ${
                        decision === "REJECTED"
                          ? "bg-red-50 border-red-600 text-red-900 ring-2 ring-red-200"
                          : "bg-ivory-100 border-ivory-300 text-charcoal-700 hover:border-red-400"
                      }`}
                    >
                      <XCircle className="w-4 h-4 text-red-700" />
                      <span>Reject Dossier</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setDecision("SUSPENDED")}
                      className={`p-3 rounded-xl border text-left text-xs font-bold transition-all flex items-center gap-2 ${
                        decision === "SUSPENDED"
                          ? "bg-gray-100 border-gray-600 text-gray-900 ring-2 ring-gray-200"
                          : "bg-ivory-100 border-ivory-300 text-charcoal-700 hover:border-gray-400"
                      }`}
                    >
                      <PauseCircle className="w-4 h-4 text-gray-700" />
                      <span>Suspend Listing</span>
                    </button>
                  </div>
                </div>

                {/* Mandatory Reason */}
                <div>
                  <label className="text-xs font-semibold text-charcoal-700 block mb-1">
                    Formal Reason {requiresReason && <span className="text-red-600">* (Mandatory)</span>}
                  </label>
                  <textarea
                    rows={3}
                    required={requiresReason}
                    placeholder={
                      decision === "APPROVED"
                        ? "Optional remarks confirming PEIRA / provincial NOC compliance..."
                        : decision === "UNDER_REVIEW"
                        ? "Optional audit note when claiming dossier for statutory verification..."
                        : "Provide specific details on why the application is rejected, suspended, or which certificates must be re-uploaded..."
                    }
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    className="w-full bg-ivory-100 border border-ivory-300 rounded-xl p-3 text-xs text-charcoal-900 focus:outline-none focus:border-forest-700"
                  />
                </div>

                {/* Internal Auditor Notes */}
                <div>
                  <label className="text-xs font-semibold text-charcoal-700 block mb-1">
                    Private Auditor Notes (Internal Only)
                  </label>
                  <input
                    type="text"
                    placeholder="Confidential notes visible only to platform verification officers..."
                    value={internalNotes}
                    onChange={(e) => setInternalNotes(e.target.value)}
                    className="w-full bg-ivory-100 border border-ivory-300 rounded-xl px-3 py-2 text-xs text-charcoal-900 focus:outline-none focus:border-forest-700"
                  />
                </div>

                {error && (
                  <div className="p-3 rounded-xl bg-red-100 border border-red-300 text-xs text-red-900 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-red-700 flex-shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="pt-2 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-charcoal-700 hover:bg-ivory-200"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleReviewClick}
                    className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-forest-900 text-ivory-50 hover:bg-forest-800 shadow-subtle"
                  >
                    Review Confirmation & Apply
                  </button>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
