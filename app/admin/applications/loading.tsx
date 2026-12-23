import React from "react";

export default function AdminApplicationsLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-8 animate-pulse">
      <div className="space-y-2">
        <div className="h-4 w-48 bg-ivory-300 rounded" />
        <div className="h-9 w-80 bg-ivory-300 rounded-xl" />
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-24 bg-ivory-200 rounded-2xl" />
        ))}
      </div>
      <div className="h-72 bg-ivory-200 rounded-2xl" />
    </div>
  );
}
