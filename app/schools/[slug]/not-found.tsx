import React from "react";
import Link from "next/link";
import { Building2, ArrowLeft } from "lucide-react";

export default function SchoolNotFound() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-24 text-center space-y-5">
      <div className="w-14 h-14 rounded-2xl bg-forest-100 text-forest-800 flex items-center justify-center mx-auto">
        <Building2 className="w-7 h-7" />
      </div>
      <h1 className="font-serif text-3xl sm:text-4xl font-bold text-charcoal-950">
        Institution Dossier Unavailable
      </h1>
      <p className="text-sm text-charcoal-600 leading-relaxed max-w-md mx-auto">
        This school profile does not exist or has not yet completed statutory verification on SchoolDekho Pakistan.
      </p>
      <div className="pt-2">
        <Link
          href="/schools"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-xs font-semibold bg-forest-900 text-ivory-50 hover:bg-forest-800 transition-all shadow-subtle"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Explore Verified Campuses</span>
        </Link>
      </div>
    </div>
  );
}
