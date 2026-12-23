"use client";

import React from "react";
import Link from "next/link";
import { AlertCircle, RotateCcw } from "lucide-react";

export default function AdminApplicationsError({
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
        Unable to load verification queue
      </h2>
      <p className="text-sm text-charcoal-600">
        {error.message || "An error occurred while retrieving verification applications."}
      </p>
      <div className="flex items-center justify-center gap-3">
        <button
          onClick={reset}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-forest-900 text-ivory-50"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Retry</span>
        </button>
        <Link
          href="/"
          className="px-5 py-2.5 rounded-xl text-xs font-semibold border border-ivory-300 bg-ivory-50 text-charcoal-800"
        >
          Return Home
        </Link>
      </div>
    </div>
  );
}
