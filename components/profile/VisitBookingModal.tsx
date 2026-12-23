"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calendar,
  Sparkles,
  CheckCircle2,
  X,
  ShieldCheck,
  AlertCircle,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";
import { useDemoAuth } from "@/components/layout/DemoRoleContext";
import { bookCampusAppointmentAction } from "@/app/actions/communityActions";

interface VisitBookingModalProps {
  schoolId: string;
  schoolName: string;
  city: string;
  isOpen: boolean;
  onClose: () => void;
}

export function VisitBookingModal({
  schoolId,
  schoolName,
  city,
  isOpen,
  onClose,
}: VisitBookingModalProps) {
  const { currentUser } = useDemoAuth();
  const [preferredDay, setPreferredDay] = useState("Weekday Morning (10:00 AM - 12:00 PM)");
  const [preferredDate, setPreferredDate] = useState("2027-01-06");
  const [targetGrade, setTargetGrade] = useState("Prep / Middle School (Grade 6 - 8)");
  const [parentName, setParentName] = useState(currentUser.name);
  const [parentPhone, setParentPhone] = useState(currentUser.phone || "+92 300 845 1290");
  const [parentEmail, setParentEmail] = useState(currentUser.email);
  const [childName, setChildName] = useState("");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [referenceCode, setReferenceCode] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    const res = await bookCampusAppointmentAction(
      {
        schoolId,
        parentName,
        parentEmail,
        parentPhone,
        childName,
        targetGrade,
        preferredWindow: preferredDay,
        preferredDate,
        notes,
      },
      currentUser.role === "PARENT" ? currentUser.id : "user-parent-demo"
    );

    setIsSubmitting(false);

    if (res.success && res.referenceCode) {
      setReferenceCode(res.referenceCode);
    } else {
      setError(res.error || "Could not schedule campus tour.");
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal-950/70 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="bg-ivory-50 rounded-3xl max-w-lg w-full border border-ivory-300 shadow-modal overflow-hidden relative max-h-[92vh] overflow-y-auto"
        >
          {/* Header */}
          <div className="bg-forest-950 text-ivory-100 p-6 relative">
            <button
              aria-label="Close booking dialog"
              onClick={onClose}
              className="absolute top-5 right-5 p-1.5 rounded-full text-ivory-300 hover:text-white hover:bg-forest-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-brass-400 text-charcoal-950 mb-2">
              <Sparkles className="w-3 h-3 text-charcoal-900" />
              Private Campus Concierge
            </div>
            <h3 className="font-serif text-2xl font-bold text-ivory-50">
              Schedule a Campus Tour
            </h3>
            <p className="text-xs text-ivory-300 mt-1">
              {schoolName} • {city}, Pakistan
            </p>
          </div>

          {/* Body */}
          <div className="p-6">
            {referenceCode ? (
              <div className="text-center py-4 space-y-4">
                <div className="w-14 h-14 rounded-full bg-forest-100 text-forest-800 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8 text-forest-700" />
                </div>
                <div>
                  <span className="inline-block px-3 py-1 rounded-full text-[11px] font-mono font-bold bg-brass-100 text-brass-900 border border-brass-300 mb-2">
                    Ref: {referenceCode}
                  </span>
                  <h4 className="font-serif text-xl font-bold text-charcoal-900">
                    Campus Visit Request Sent
                  </h4>
                </div>
                <p className="text-xs text-charcoal-600 max-w-sm mx-auto leading-relaxed">
                  Thank you, <strong className="text-charcoal-900">{parentName}</strong>. Your visit request for{" "}
                  <strong className="text-charcoal-900">{preferredDate}</strong> ({preferredDay}) has been logged directly on the{" "}
                  <strong className="text-charcoal-900">{schoolName}</strong> Admissions Panel.
                </p>

                <div className="bg-ivory-200/80 rounded-xl p-3.5 text-left text-xs text-charcoal-700 space-y-1.5 border border-ivory-300">
                  <div className="flex items-center gap-2 font-medium text-forest-900">
                    <ShieldCheck className="w-4 h-4 text-forest-700" />
                    <span>Live Status Tracking</span>
                  </div>
                  <p className="text-[11px] text-charcoal-600">
                    Once the school admissions head confirms your gate and slot instructions, the update will appear in your My Visits dashboard.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-2 pt-2">
                  <Link
                    href="/my-visits"
                    onClick={onClose}
                    className="flex-1 py-2.5 rounded-xl text-xs font-semibold bg-forest-900 text-ivory-50 hover:bg-forest-800 transition-all shadow-subtle inline-flex items-center justify-center gap-1.5"
                  >
                    <span>Track in My Visits</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  <button
                    onClick={() => {
                      setReferenceCode(null);
                      onClose();
                    }}
                    className="flex-1 py-2.5 rounded-xl text-xs font-semibold border border-ivory-300 bg-ivory-100 text-charcoal-800 hover:bg-ivory-200 transition-all"
                  >
                    Back to Dossier
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="bg-forest-50 border border-forest-200 rounded-xl p-3 flex items-start gap-2.5 text-xs text-forest-900">
                  <ShieldCheck className="w-4 h-4 text-forest-700 flex-shrink-0 mt-0.5" />
                  <p className="text-[11px] leading-relaxed">
                    Requests go directly to the school’s verified Admissions Office panel for slot confirmation and gate security clearance.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-semibold text-charcoal-700 block mb-1">
                      Preferred Date *
                    </label>
                    <input
                      type="date"
                      required
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      className="w-full bg-ivory-100 border border-ivory-300 rounded-xl px-3 py-2 text-xs text-charcoal-900 focus:outline-none focus:border-forest-700"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-charcoal-700 block mb-1">
                      Preferred Window *
                    </label>
                    <select
                      value={preferredDay}
                      onChange={(e) => setPreferredDay(e.target.value)}
                      className="w-full bg-ivory-100 border border-ivory-300 rounded-xl px-3 py-2 text-xs font-medium text-charcoal-900 focus:outline-none focus:border-forest-700 cursor-pointer"
                    >
                      <option value="Weekday Morning (10:00 AM - 12:00 PM)">Weekday Morning (10 AM - 12 PM)</option>
                      <option value="Weekday Afternoon (02:00 PM - 04:00 PM)">Weekday Afternoon (2 PM - 4 PM)</option>
                      <option value="Saturday Open House (11:00 AM)">Saturday Open House (11 AM)</option>
                      <option value="Virtual Leadership Consultation">Virtual Leadership Consultation</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-semibold text-charcoal-700 block mb-1">
                      Target Grade *
                    </label>
                    <select
                      value={targetGrade}
                      onChange={(e) => setTargetGrade(e.target.value)}
                      className="w-full bg-ivory-100 border border-ivory-300 rounded-xl px-3 py-2 text-xs font-medium text-charcoal-900 focus:outline-none focus:border-forest-700 cursor-pointer"
                    >
                      <option value="Junior / Primary School (Grade 1 - 5)">Junior / Primary (Grades 1–5)</option>
                      <option value="Prep / Middle School (Grade 6 - 8)">Prep / Middle (Grades 6–8)</option>
                      <option value="Cambridge O-Levels / Matric (Grade 9 - 11)">O-Levels / Matric (Grades 9–11)</option>
                      <option value="Cambridge A-Levels / FSc / IBDP">A-Levels / FSc / IBDP</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-charcoal-700 block mb-1">
                      Student Name (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Zain Qureshi"
                      value={childName}
                      onChange={(e) => setChildName(e.target.value)}
                      className="w-full bg-ivory-100 border border-ivory-300 rounded-xl px-3 py-2 text-xs text-charcoal-900 focus:outline-none focus:border-forest-700"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-semibold text-charcoal-700 block mb-1">
                      Parent / Guardian Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={parentName}
                      onChange={(e) => setParentName(e.target.value)}
                      className="w-full bg-ivory-100 border border-ivory-300 rounded-xl px-3 py-2 text-xs text-charcoal-900 focus:outline-none focus:border-forest-700"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-charcoal-700 block mb-1">
                      Contact Phone (Pakistan) *
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="+92 300 1234567"
                      value={parentPhone}
                      onChange={(e) => setParentPhone(e.target.value)}
                      className="w-full bg-ivory-100 border border-ivory-300 rounded-xl px-3 py-2 text-xs text-charcoal-900 focus:outline-none focus:border-forest-700"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-charcoal-700 block mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={parentEmail}
                    onChange={(e) => setParentEmail(e.target.value)}
                    className="w-full bg-ivory-100 border border-ivory-300 rounded-xl px-3 py-2 text-xs text-charcoal-900 focus:outline-none focus:border-forest-700"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-charcoal-700 block mb-1">
                    Areas You’d Like to Tour (Optional)
                  </label>
                  <textarea
                    rows={2}
                    placeholder="e.g. Science labs, boarding houses, or meeting the PYP coordinator..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full bg-ivory-100 border border-ivory-300 rounded-xl p-2.5 text-xs text-charcoal-900 focus:outline-none focus:border-forest-700"
                  />
                </div>

                {error && (
                  <div className="p-3 rounded-xl bg-red-100 border border-red-300 text-xs text-red-900 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-red-700 flex-shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full mt-2 py-3 rounded-xl text-xs sm:text-sm font-semibold bg-forest-900 text-ivory-50 hover:bg-forest-800 transition-all shadow-subtle flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <Calendar className="w-4 h-4 text-brass-400" />
                  <span>{isSubmitting ? "Registering Tour Request..." : "Request Private Campus Tour"}</span>
                </button>
              </form>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
