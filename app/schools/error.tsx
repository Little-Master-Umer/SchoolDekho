"use client";

import React from "react";
import Link from "next/link";
import { AlertCircle, RotateCcw } from "lucide-react";

export default function SchoolsError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-5">
      <div className="w-14 h-14 rounded-2xl bg-red-100 text-red-700 flex items-center justify-center mx-auto">
        <AlertCircle className="w-7 h-7" />
      </div>
      <h2 className="font-serif text-3xl font-bold text-charcoal-950">
        Unable to load the school directory
      </h2>
      <p className="text-sm text-charcoal-600 leading-relaxed">
        {error.message || "An unexpected issue interrupted loading verified school records."}
      </p>
      <div className="flex items-center justify-center gap-3 pt-2">
        <button
          onClick={reset}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-forest-900 text-ivory-50 hover:bg-forest-800 transition-all"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Try Again</span>
        </button>
        <Link
          href="/"
          className="px-5 py-2.5 rounded-xl text-xs font-semibold border border-ivory-300 bg-ivory-50 text-charcoal-800 hover:bg-ivory-200 transition-all"
        >
          Return Home
        </Link>
      </div>
    </div>
  );
}
