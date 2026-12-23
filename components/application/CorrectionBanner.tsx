"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Send, CheckCircle2, RotateCcw, Upload, FileText, AlertCircle } from "lucide-react";
import { resubmitCorrectionsAction } from "@/app/actions/applicationActions";

interface CorrectionBannerProps {
  schoolId: string;
  userId: string;
  initialTagline: string;
  initialMinFee: number;
  initialMaxFee: number;
  reviewReason?: string | null;
}

export function CorrectionBanner({
  schoolId,
  userId,
  initialTagline,
  initialMinFee,
  initialMaxFee,
  reviewReason,
}: CorrectionBannerProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [notes, setNotes] = useState("");
  const [tagline, setTagline] = useState(initialTagline);
  const [minAnnualFee, setMinAnnualFee] = useState(initialMinFee);
  const [maxAnnualFee, setMaxAnnualFee] = useState(initialMaxFee);
  const [uploadedDoc, setUploadedDoc] = useState<{
    documentType: string;
    title: string;
    fileName: string;
    fileSizeKb: number;
    fileUrl: string;
    mimeType: string;
  } | null>(null);
  const [uploading, setUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("documentType", "FIRE_SAFETY_CERT");
      formData.append("title", `Updated Compliance Document - ${file.name}`);

      const res = await fetch("/api/documents/upload", {
        method: "POST",
        body: formData,
      });
      const payload = await res.json();
      if (!res.ok) throw new Error(payload.error || "Upload failed");

      setUploadedDoc(payload.document);
    } catch (err: any) {
      setError(err.message || "Failed to upload replacement certificate.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleResubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    const res = await resubmitCorrectionsAction(
      {
        schoolId,
        notes,
        tagline,
        minAnnualFee: Number(minAnnualFee),
        maxAnnualFee: Number(maxAnnualFee),
        newDocument: uploadedDoc || undefined,
      },
      userId
    );
    setIsSubmitting(false);

    if (res.success) {
      setSuccess(true);
      setOpen(false);
      router.refresh();
    } else {
      setError(res.error || "Resubmission failed");
    }
  };

  return (
    <div className="bg-amber-50 rounded-2xl p-6 border border-amber-300 shadow-card space-y-4">
      <div className="flex items-start gap-3.5">
        <div className="w-9 h-9 rounded-xl bg-amber-500 text-charcoal-950 flex items-center justify-center flex-shrink-0 mt-0.5">
          <AlertTriangle className="w-5 h-5" />
        </div>
        <div className="flex-1 space-y-1">
          <h4 className="font-serif font-bold text-charcoal-950 text-base">
            Action Required: Verification Committee Feedback
          </h4>
          <p className="text-xs text-charcoal-800 leading-relaxed font-medium">
            {reviewReason ||
              "The verification committee noted deficiencies in statutory compliance or document validity. Please update your dossier and resubmit."}
          </p>
        </div>
      </div>

      {success ? (
        <div className="p-3.5 rounded-xl bg-green-100 border border-green-300 text-xs text-green-900 flex items-center gap-2 font-medium">
          <CheckCircle2 className="w-4 h-4 text-green-700" />
          <span>Corrections submitted successfully! Application has re-entered the verification queue.</span>
        </div>
      ) : open ? (
        <form onSubmit={handleResubmit} className="space-y-4 pt-2 border-t border-amber-200/80">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-3">
              <label className="text-[11px] font-semibold text-charcoal-700 block mb-1">
                Updated Tagline / Overview Note
              </label>
              <input
                type="text"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                className="w-full bg-ivory-50 border border-amber-300 rounded-xl px-3 py-2 text-xs text-charcoal-900 focus:outline-none focus:border-forest-700"
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold text-charcoal-700 block mb-1">
                Min Annual Fee (PKR)
              </label>
              <input
                type="number"
                value={minAnnualFee}
                onChange={(e) => setMinAnnualFee(Number(e.target.value))}
                className="w-full bg-ivory-50 border border-amber-300 rounded-xl px-3 py-2 text-xs text-charcoal-900 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold text-charcoal-700 block mb-1">
                Max Annual Fee (PKR)
              </label>
              <input
                type="number"
                value={maxAnnualFee}
                onChange={(e) => setMaxAnnualFee(Number(e.target.value))}
                className="w-full bg-ivory-50 border border-amber-300 rounded-xl px-3 py-2 text-xs text-charcoal-900 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold text-charcoal-700 block mb-1">
                Attach Corrected Certificate
              </label>
              <label className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-ivory-50 border border-amber-400 text-charcoal-900 hover:bg-ivory-100 cursor-pointer">
                <Upload className="w-3.5 h-3.5 text-forest-700" />
                <span>{uploading ? "Uploading..." : "Select PDF/Image"}</span>
                <input
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg"
                  disabled={uploading}
                  onChange={handleFileUpload}
                  className="sr-only"
                />
              </label>
            </div>
          </div>

          {uploadedDoc && (
            <div className="p-2.5 rounded-xl bg-ivory-50 border border-forest-300 text-xs text-forest-900 flex items-center gap-2">
              <FileText className="w-4 h-4 text-forest-700" />
              <span>Attached: <strong>{uploadedDoc.fileName}</strong> ({uploadedDoc.fileSizeKb} KB)</span>
            </div>
          )}

          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-charcoal-700 block mb-1">
              Response & Clarification Notes *
            </label>
            <textarea
              required
              minLength={5}
              rows={3}
              placeholder="Describe the updated certificates or clarifications provided to address the committee's feedback..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-ivory-50 border border-amber-300 rounded-xl p-3 text-xs text-charcoal-900 focus:outline-none focus:border-forest-700"
            />
          </div>

          {error && (
            <div className="p-2.5 rounded-xl bg-red-100 border border-red-300 text-xs text-red-800 flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex items-center gap-2">
            <button
              type="submit"
              disabled={isSubmitting || uploading}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-forest-900 text-ivory-50 hover:bg-forest-800 transition-all flex items-center gap-1.5 shadow-subtle disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{isSubmitting ? "Resubmitting..." : "Resubmit for Committee Review"}</span>
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="px-3 py-2 rounded-xl text-xs font-medium text-charcoal-600 hover:text-charcoal-900"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <button
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-charcoal-900 text-ivory-50 hover:bg-charcoal-800 transition-all shadow-subtle"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Update Application & Upload Corrections</span>
        </button>
      )}
    </div>
  );
}
