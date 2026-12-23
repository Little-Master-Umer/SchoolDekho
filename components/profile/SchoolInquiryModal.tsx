"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageSquare, X, CheckCircle2, AlertCircle, Send } from "lucide-react";
import Link from "next/link";
import { useDemoAuth } from "@/components/layout/DemoRoleContext";
import { createFirebaseSchoolInquiry } from "@/lib/firebase/bookingPortalRepository";

interface SchoolInquiryModalProps {
  schoolId: string;
  schoolName: string;
  isOpen: boolean;
  onClose: () => void;
}

export function SchoolInquiryModal({
  schoolId,
  schoolName,
  isOpen,
  onClose,
}: SchoolInquiryModalProps) {
  const { currentUser } = useDemoAuth();
  const [parentName, setParentName] = useState(currentUser.name);
  const [parentEmail, setParentEmail] = useState(currentUser.email);
  const [parentPhone, setParentPhone] = useState(currentUser.phone || "+92 300 845 1290");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      await createFirebaseSchoolInquiry({
        schoolId,
        parentName,
        parentEmail,
        parentPhone,
        subject,
        message,
      });
      setSent(true);
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Failed to send inquiry."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal-950/70 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 12 }}
          transition={{ duration: 0.2 }}
          className="bg-ivory-50 rounded-3xl max-w-lg w-full border border-ivory-300 shadow-modal overflow-hidden"
        >
          <div className="bg-forest-950 text-ivory-100 p-6 flex items-center justify-between">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-brass-400">
                Direct Admissions Desk
              </div>
              <h3 className="font-serif text-xl font-bold text-ivory-50 mt-0.5">
                Ask {schoolName}
              </h3>
            </div>
            <button
              aria-label="Close inquiry modal"
              onClick={onClose}
              className="p-1.5 rounded-full text-ivory-300 hover:text-white hover:bg-forest-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-6">
            {sent ? (
              <div className="text-center py-4 space-y-4">
                <div className="w-12 h-12 rounded-full bg-forest-100 text-forest-800 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-7 h-7 text-forest-700" />
                </div>
                <h4 className="font-serif text-lg font-bold text-charcoal-900">
                  Inquiry Delivered to Admissions Office
                </h4>
                <p className="text-xs text-charcoal-600 leading-relaxed">
                  Your question about <strong>&ldquo;{subject}&rdquo;</strong> has been routed to {schoolName}. Track their response in your My Visits & Inquiries hub.
                </p>
                <div className="flex gap-2 pt-2">
                  <Link
                    href="/my-visits"
                    onClick={onClose}
                    className="flex-1 py-2.5 rounded-xl text-xs font-semibold bg-forest-900 text-ivory-50 text-center"
                  >
                    View My Inquiries
                  </Link>
                  <button
                    onClick={() => {
                      setSent(false);
                      setSubject("");
                      setMessage("");
                      onClose();
                    }}
                    className="flex-1 py-2.5 rounded-xl text-xs font-semibold border border-ivory-300 text-charcoal-800"
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-semibold text-charcoal-700 block mb-1">
                      Your Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={parentName}
                      onChange={(e) => setParentName(e.target.value)}
                      className="w-full bg-ivory-100 border border-ivory-300 rounded-xl px-3 py-2 text-xs text-charcoal-900"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-charcoal-700 block mb-1">
                      Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={parentEmail}
                      onChange={(e) => setParentEmail(e.target.value)}
                      className="w-full bg-ivory-100 border border-ivory-300 rounded-xl px-3 py-2 text-xs text-charcoal-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-charcoal-700 block mb-1">
                    Subject *
                  </label>
                  <input
                    type="text"
                    required
                    minLength={4}
                    placeholder="e.g. Sibling tuition concession, bus route, or O-Level scholarships"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full bg-ivory-100 border border-ivory-300 rounded-xl px-3 py-2 text-xs text-charcoal-900"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-charcoal-700 block mb-1">
                    Your Question *
                  </label>
                  <textarea
                    required
                    minLength={15}
                    rows={4}
                    placeholder="Ask about admission assessment dates, fee installments, transport routes, or hostel availability..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full bg-ivory-100 border border-ivory-300 rounded-xl p-3 text-xs text-charcoal-900"
                  />
                </div>

                {error && (
                  <div className="p-2.5 rounded-xl bg-red-100 border border-red-300 text-xs text-red-800 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 rounded-xl text-xs font-semibold bg-forest-900 text-ivory-50 hover:bg-forest-800 flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5 text-brass-400" />
                  <span>{isSubmitting ? "Sending..." : "Send Inquiry to Admissions"}</span>
                </button>
              </form>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
