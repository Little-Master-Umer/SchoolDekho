"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DecisionModal } from "./DecisionModal";
import { verifyDocumentAction } from "@/app/actions/applicationActions";
import {
  ShieldCheck,
  MapPin,
  Clock,
  AlertTriangle,
  XCircle,
  PauseCircle,
  FileText,
  ArrowLeft,
  Lock,
  CheckCircle2,
} from "lucide-react";
import { formatDate, formatExactPKR } from "@/lib/utils";

interface ApplicationDossierViewProps {
  application: any;
}

export function ApplicationDossierView({ application }: ApplicationDossierViewProps) {
  const router = useRouter();
  const [decisionModalOpen, setDecisionModalOpen] = useState(false);
  const [docUpdatingId, setDocUpdatingId] = useState<string | null>(null);
  const [docError, setDocError] = useState<string | null>(null);
  const rep = application.memberships?.[0]?.user;

  const handleDocStatus = async (
    documentId: string,
    status: "VERIFIED" | "REJECTED"
  ) => {
    setDocError(null);
    let reason: string | undefined;
    if (status === "REJECTED") {
      const entered = window.prompt(
        "Enter specific deficiency reason for this certificate (min 5 characters):"
      );
      if (!entered || entered.trim().length < 5) {
        setDocError("Flagging a document requires a specific reason (minimum 5 characters).");
        return;
      }
      reason = entered.trim();
    }

    setDocUpdatingId(documentId);
    const res = await verifyDocumentAction(documentId, application.id, status, reason);
    setDocUpdatingId(null);

    if (!res.success) {
      setDocError(res.error || "Failed to update document status.");
    } else {
      router.refresh();
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-8">
      {/* Back button & Breadcrumbs */}
      <div>
        <Link
          href="/admin/applications"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-charcoal-600 hover:text-forest-900 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Verification Queue</span>
        </Link>
      </div>

      {/* Main Header */}
      <div className="bg-ivory-50 rounded-3xl p-6 sm:p-8 border border-ivory-300 shadow-card flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-charcoal-500">
              Audit Dossier #{application.id.slice(0, 8)}
            </span>
            <span>•</span>
            <span className="text-xs text-charcoal-500">
              Submitted {formatDate(application.createdAt)}
            </span>
          </div>

          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-charcoal-950">
            {application.name}
          </h1>

          <p className="text-xs text-charcoal-600 mt-1 flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5 text-brass-600" />
            <span>
              {application.address}, {application.city}, {application.state} - {application.pincode}
            </span>
          </p>
        </div>

        {/* Status & Decision Button */}
        <div className="flex flex-col sm:items-end gap-3 flex-shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-xs text-charcoal-500">Status:</span>
            {application.status === "APPROVED" && (
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-green-100 text-green-900 border border-green-200 inline-flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> Approved & Public
              </span>
            )}
            {application.status === "ACTION_REQUIRED" && (
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-200 inline-flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5" /> Action Required
              </span>
            )}
            {application.status === "REJECTED" && (
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-red-100 text-red-900 border border-red-200 inline-flex items-center gap-1">
                <XCircle className="w-3.5 h-3.5" /> Rejected
              </span>
            )}
            {application.status === "SUSPENDED" && (
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-gray-200 text-gray-800 border border-gray-300 inline-flex items-center gap-1">
                <PauseCircle className="w-3.5 h-3.5" /> Suspended
              </span>
            )}
            {(application.status === "SUBMITTED" || application.status === "UNDER_REVIEW") && (
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-forest-100 text-forest-900 border border-forest-200 inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> {application.status.replace("_", " ")}
              </span>
            )}
          </div>

          <button
            onClick={() => setDecisionModalOpen(true)}
            className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-forest-900 text-ivory-50 hover:bg-forest-800 shadow-subtle transition-all flex items-center gap-2"
          >
            <ShieldCheck className="w-4 h-4 text-brass-400" />
            <span>Execute Audit Decision</span>
          </button>
        </div>
      </div>

      {/* Grid of details */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left 2 Cols: Institutional Details */}
        <div className="md:col-span-2 space-y-6">
          {/* Section 1: Overview */}
          <div className="bg-ivory-50 rounded-2xl p-6 border border-ivory-300 shadow-subtle space-y-4">
            <h3 className="font-serif font-bold text-charcoal-900 text-base pb-2 border-b border-ivory-200">
              1. Institutional Ethos & Affiliation
            </h3>
            <p className="text-xs text-charcoal-800 leading-relaxed font-sans">
              {application.description}
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-2 text-xs">
              <div>
                <span className="text-charcoal-500 font-semibold block">Curriculum Board</span>
                <span className="font-bold text-forest-950">{application.boardCurriculum}</span>
              </div>
              <div>
                <span className="text-charcoal-500 font-semibold block">Format</span>
                <span className="font-bold text-charcoal-900">{application.schoolType.replace("_", " ")}</span>
              </div>
              <div>
                <span className="text-charcoal-500 font-semibold block">Gender Policy</span>
                <span className="font-bold text-charcoal-900">{application.genderPolicy.replace("_", " ")}</span>
              </div>
              <div>
                <span className="text-charcoal-500 font-semibold block">Established</span>
                <span className="font-bold text-charcoal-900">{application.establishedYear}</span>
              </div>
              <div>
                <span className="text-charcoal-500 font-semibold block">Faculty Ratio</span>
                <span className="font-bold text-charcoal-900">{application.studentTeacherRatio}</span>
              </div>
              <div>
                <span className="text-charcoal-500 font-semibold block">Campus Area</span>
                <span className="font-bold text-charcoal-900">{application.campusSizeAcres} Acres</span>
              </div>
            </div>
          </div>

          {/* Section 2: Statutory Compliance Vault */}
          <div className="bg-ivory-50 rounded-2xl p-6 border border-ivory-300 shadow-subtle space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-ivory-200">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-forest-800">
                  <Lock className="w-3.5 h-3.5 text-brass-600" />
                  <span>Private Statutory Vault</span>
                </div>
                <h3 className="font-serif font-bold text-charcoal-900 text-base">
                  Submitted Evidence Certificates
                </h3>
              </div>
              <span className="text-[11px] text-charcoal-500">
                Restricted to Verification Committee
              </span>
            </div>

            {docError && (
              <div className="p-3 rounded-xl bg-red-100 border border-red-300 text-xs text-red-900">
                {docError}
              </div>
            )}

            <div className="space-y-3">
              {application.documents?.map((doc: any) => (
                <div
                  key={doc.id}
                  className="p-4 rounded-xl bg-ivory-100 border border-ivory-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-forest-900 text-ivory-50 flex items-center justify-center flex-shrink-0">
                      <FileText className="w-4 h-4 text-brass-400" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-charcoal-900">{doc.title}</h4>
                      <span className="text-[10px] text-charcoal-500 block">
                        {doc.fileName} • {doc.fileSizeKb} KB • {doc.documentType}
                      </span>
                      <div className="text-[10px] text-forest-800 mt-0.5">
                        Storage Ref: <code className="font-mono bg-ivory-200 px-1 rounded">{doc.fileUrl}</code>
                      </div>
                      {doc.rejectionReason && (
                        <p className="text-[11px] text-red-700 mt-1 font-medium">
                          Deficiency Note: {doc.rejectionReason}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 flex-shrink-0">
                    {doc.verificationStatus === "VERIFIED" ? (
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-green-100 text-green-900 border border-green-200">
                        Verified
                      </span>
                    ) : doc.verificationStatus === "REJECTED" ? (
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-red-100 text-red-900 border border-red-200">
                        Deficiency
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-forest-100 text-forest-900 border border-forest-200">
                        Pending Check
                      </span>
                    )}

                    <button
                      type="button"
                      disabled={docUpdatingId === doc.id}
                      onClick={() => handleDocStatus(doc.id, "VERIFIED")}
                      className="px-2 py-1 rounded-lg text-[10px] font-semibold border border-green-300 bg-green-50 text-green-900 hover:bg-green-100 disabled:opacity-50 inline-flex items-center gap-1"
                    >
                      <CheckCircle2 className="w-3 h-3" /> Verify
                    </button>
                    <button
                      type="button"
                      disabled={docUpdatingId === doc.id}
                      onClick={() => handleDocStatus(doc.id, "REJECTED")}
                      className="px-2 py-1 rounded-lg text-[10px] font-semibold border border-red-300 bg-red-50 text-red-900 hover:bg-red-100 disabled:opacity-50 inline-flex items-center gap-1"
                    >
                      <XCircle className="w-3 h-3" /> Flag
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section 3: Fee Schedule Overview */}
          <div className="bg-ivory-50 rounded-2xl p-6 border border-ivory-300 shadow-subtle space-y-3">
            <h3 className="font-serif font-bold text-charcoal-900 text-base pb-2 border-b border-ivory-200">
              3. Declared Annual Tuition Bracket (PKR)
            </h3>
            <div className="text-sm font-bold text-forest-900">
              Rs. {application.minAnnualFee?.toLocaleString()} – Rs. {application.maxAnnualFee?.toLocaleString()} / yr
            </div>
            <div className="divide-y divide-ivory-200 text-xs">
              {application.fees?.map((fee: any) => (
                <div key={fee.id} className="py-2 flex items-center justify-between">
                  <span className="text-charcoal-800">{fee.gradeLevel}</span>
                  <span className="font-bold text-forest-900">{formatExactPKR(fee.annualTuition)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right 1 Col: Applicant Contacts, Private Notes & Audit Trail */}
        <div className="space-y-6">
          {/* Applicant Info */}
          <div className="bg-ivory-50 rounded-2xl p-5 border border-ivory-300 shadow-subtle space-y-3 text-xs">
            <h4 className="font-serif font-bold text-charcoal-900 text-sm pb-2 border-b border-ivory-200">
              Filing Representative
            </h4>
            {rep ? (
              <div className="space-y-1.5">
                <span className="font-bold text-charcoal-900 text-sm block">{rep.name}</span>
                <span className="text-charcoal-600 block">{rep.designation || "School Administrator"}</span>
                <span className="text-charcoal-600 block">{rep.email}</span>
                {rep.phone && <span className="text-charcoal-600 block">{rep.phone}</span>}
              </div>
            ) : (
              <p className="text-charcoal-500">Institutional contact: {application.email}</p>
            )}
          </div>

          {/* Private Internal Reviews */}
          {application.reviews && application.reviews.length > 0 && (
            <div className="bg-ivory-50 rounded-2xl p-5 border border-ivory-300 shadow-subtle space-y-3 text-xs">
              <div className="flex items-center gap-1.5 pb-2 border-b border-ivory-200">
                <Lock className="w-3.5 h-3.5 text-brass-600" />
                <h4 className="font-serif font-bold text-charcoal-900 text-sm">
                  Internal Auditor Notes (Private)
                </h4>
              </div>
              <div className="space-y-2.5">
                {application.reviews.map((rev: any) => (
                  <div key={rev.id} className="p-3 rounded-xl bg-ivory-100 border border-ivory-300 space-y-1">
                    <div className="flex items-center justify-between text-[10px] text-charcoal-500">
                      <span>{rev.reviewer?.name || "Officer"}</span>
                      <span>{formatDate(rev.createdAt)}</span>
                    </div>
                    <div className="font-bold text-forest-950">{rev.decision}</div>
                    {rev.reason && <p className="text-[11px] text-charcoal-700">{rev.reason}</p>}
                    {rev.internalNotes && (
                      <p className="text-[11px] text-amber-900 bg-amber-50 px-2 py-1 rounded border border-amber-200 mt-1">
                        Internal: {rev.internalNotes}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Audit History Timeline */}
          <div className="bg-ivory-50 rounded-2xl p-5 border border-ivory-300 shadow-subtle space-y-3 text-xs">
            <h4 className="font-serif font-bold text-charcoal-900 text-sm pb-2 border-b border-ivory-200">
              Committee Review Trail
            </h4>

            <div className="space-y-3">
              {application.statusHistory?.map((item: any) => (
                <div key={item.id} className="p-3 rounded-xl bg-ivory-100 border border-ivory-300 space-y-1">
                  <div className="flex items-center justify-between text-[10px] text-charcoal-500">
                    <span>{item.changedBy ? item.changedBy.name : "Platform Engine"}</span>
                    <span>{formatDate(item.createdAt)}</span>
                  </div>
                  <div className="font-bold text-charcoal-900">
                    Changed to <span className="text-forest-900">{item.toStatus}</span>
                  </div>
                  {item.reason && (
                    <p className="text-[11px] text-charcoal-600 italic">&ldquo;{item.reason}&rdquo;</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Decision Modal */}
      <DecisionModal
        schoolId={application.id}
        schoolName={application.name}
        currentStatus={application.status}
        isOpen={decisionModalOpen}
        onClose={() => setDecisionModalOpen(false)}
      />
    </div>
  );
}
