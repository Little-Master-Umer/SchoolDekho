import React from "react";
import { CheckCircle2, Clock, AlertTriangle, XCircle, ShieldCheck } from "lucide-react";
import { formatDate } from "@/lib/utils";

interface StatusTimelineProps {
  currentStatus: string;
  history?: {
    id: string;
    fromStatus?: string | null;
    toStatus: string;
    reason?: string | null;
    createdAt: Date | string;
    changedBy?: { name: string; role: string } | null;
  }[];
}

export function StatusTimeline({ currentStatus, history }: StatusTimelineProps) {
  const steps = [
    { key: "SUBMITTED", label: "Dossier Submitted" },
    { key: "UNDER_REVIEW", label: "Statutory Verification" },
    {
      key: currentStatus === "ACTION_REQUIRED" ? "ACTION_REQUIRED" : currentStatus === "REJECTED" ? "REJECTED" : "APPROVED",
      label: currentStatus === "ACTION_REQUIRED" ? "Action Required" : currentStatus === "REJECTED" ? "Application Rejected" : "Accredited & Published",
    },
  ];

  const getStepIndex = (status: string) => {
    switch (status) {
      case "SUBMITTED":
        return 0;
      case "UNDER_REVIEW":
        return 1;
      case "ACTION_REQUIRED":
      case "REJECTED":
      case "APPROVED":
        return 2;
      default:
        return 0;
    }
  };

  const currentIndex = getStepIndex(currentStatus);

  return (
    <div className="bg-ivory-50 rounded-2xl p-6 border border-ivory-300 shadow-subtle space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-ivory-200">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-charcoal-500">
            Lifecycle Progress
          </span>
          <h3 className="font-serif font-bold text-charcoal-900 text-lg">
            Application Status:{" "}
            <span
              className={`font-sans font-bold ${
                currentStatus === "APPROVED"
                  ? "text-green-700"
                  : currentStatus === "ACTION_REQUIRED"
                  ? "text-amber-700"
                  : currentStatus === "REJECTED"
                  ? "text-red-700"
                  : "text-forest-800"
              }`}
            >
              {currentStatus.replace("_", " ")}
            </span>
          </h3>
        </div>

        {/* Status Badge */}
        <div className="flex items-center gap-1.5">
          {currentStatus === "APPROVED" && (
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-green-100 text-green-900 border border-green-200 inline-flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> Published
            </span>
          )}
          {currentStatus === "ACTION_REQUIRED" && (
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-200 inline-flex items-center gap-1">
              <AlertTriangle className="w-3.5 h-3.5" /> Action Required
            </span>
          )}
          {currentStatus === "REJECTED" && (
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-red-100 text-red-900 border border-red-200 inline-flex items-center gap-1">
              <XCircle className="w-3.5 h-3.5" /> Rejected
            </span>
          )}
          {(currentStatus === "SUBMITTED" || currentStatus === "UNDER_REVIEW") && (
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-forest-100 text-forest-900 border border-forest-200 inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" /> In Review
            </span>
          )}
        </div>
      </div>

      {/* Progress Track */}
      <div className="grid grid-cols-3 gap-2 relative">
        {steps.map((step, idx) => {
          const isDone = idx < currentIndex || (idx === currentIndex && currentStatus === "APPROVED");
          const isCurrent = idx === currentIndex && currentStatus !== "APPROVED";

          return (
            <div key={step.key} className="flex flex-col items-center text-center">
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs mb-2 transition-colors ${
                  isDone
                    ? "bg-forest-900 text-ivory-50"
                    : isCurrent
                    ? currentStatus === "ACTION_REQUIRED"
                      ? "bg-amber-500 text-charcoal-950 ring-4 ring-amber-100"
                      : currentStatus === "REJECTED"
                      ? "bg-red-600 text-ivory-50 ring-4 ring-red-100"
                      : "bg-forest-700 text-ivory-50 ring-4 ring-forest-100"
                    : "bg-ivory-200 text-charcoal-400"
                }`}
              >
                {isDone ? (
                  <CheckCircle2 className="w-5 h-5 text-brass-400" />
                ) : (
                  <span>{idx + 1}</span>
                )}
              </div>
              <span className="text-xs font-semibold text-charcoal-800 leading-tight">
                {step.label}
              </span>
            </div>
          );
        })}
      </div>

      {/* Auditable Event History */}
      {history && history.length > 0 && (
        <div className="pt-4 border-t border-ivory-200 space-y-3">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-charcoal-700">
            Audit Event History
          </h4>
          <div className="space-y-2">
            {history.map((item) => (
              <div
                key={item.id}
                className="text-xs p-3 rounded-xl bg-ivory-100 border border-ivory-300 space-y-1"
              >
                <div className="flex items-center justify-between text-charcoal-500 text-[11px]">
                  <span>{item.changedBy ? `${item.changedBy.name} (${item.changedBy.role})` : "System"}</span>
                  <span>{formatDate(item.createdAt)}</span>
                </div>
                <div className="font-semibold text-charcoal-900">
                  Status transitioned to <span className="text-forest-900">{item.toStatus}</span>
                </div>
                {item.reason && (
                  <p className="text-[11px] text-charcoal-600 italic">"{item.reason}"</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
