import React from "react";
import { MultiStepApplicationForm } from "@/components/application/MultiStepApplicationForm";
import { ShieldCheck, Award, FileText, ArrowRight, Building2, CheckCircle2 } from "lucide-react";

export const metadata = {
  title: "Apply for Institutional Accreditation — SchoolDekho",
  description: "Register your institution on SchoolDekho. 4-step statutory dossier submission for accredited schools.",
};

export default function SchoolRegisterPage() {
  return (
    <div className="py-12 sm:py-16 space-y-12">
      {/* Intro Header */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-forest-50 border border-forest-200 text-forest-900 shadow-subtle">
          <Building2 className="w-4 h-4 text-forest-700" />
          <span>Institutional Accreditation Gateway</span>
        </div>
        <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold text-charcoal-950">
          Apply for Listing on SchoolDekho
        </h1>
        <p className="text-sm sm:text-base text-charcoal-700 max-w-2xl mx-auto leading-relaxed">
          SchoolDekho showcases accredited campuses to discerning families. Complete your institutional dossier with statutory affiliation certificates and itemized fee schedules.
        </p>

        {/* Benefits bar */}
        <div className="pt-4 grid grid-cols-1 sm:grid-cols-3 gap-4 text-left max-w-3xl mx-auto text-xs text-charcoal-800">
          <div className="p-3.5 rounded-xl bg-ivory-50 border border-ivory-300 shadow-subtle space-y-1">
            <div className="flex items-center gap-1.5 font-bold text-forest-900">
              <ShieldCheck className="w-4 h-4 text-forest-700" />
              <span>Verified Institutional Badge</span>
            </div>
            <p className="text-[11px] text-charcoal-600">
              Stand out with an audited compliance mark trusted by prospective parents.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-ivory-50 border border-ivory-300 shadow-subtle space-y-1">
            <div className="flex items-center gap-1.5 font-bold text-forest-900">
              <Award className="w-4 h-4 text-forest-700" />
              <span>Zero Sponsored Interference</span>
            </div>
            <p className="text-[11px] text-charcoal-600">
              No competitor can pay to displace your school. Discoveries are merit-based.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-ivory-50 border border-ivory-300 shadow-subtle space-y-1">
            <div className="flex items-center gap-1.5 font-bold text-forest-900">
              <FileText className="w-4 h-4 text-forest-700" />
              <span>Direct Tour Requests</span>
            </div>
            <p className="text-[11px] text-charcoal-600">
              Pre-screened parents schedule 1-on-1 private tours directly with your admissions head.
            </p>
          </div>
        </div>
      </div>

      {/* Multi-Step Form */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <MultiStepApplicationForm />
      </div>
    </div>
  );
}
