import React from "react";

export default function SchoolsLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 animate-pulse">
      <div className="pb-6 border-b border-ivory-300 space-y-3 mb-8">
        <div className="h-9 w-80 bg-ivory-300 rounded-xl" />
        <div className="h-4 w-96 bg-ivory-200 rounded-lg" />
        <div className="h-11 w-full bg-ivory-200 rounded-xl mt-4" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="hidden lg:block lg:col-span-1 bg-ivory-50 rounded-2xl p-6 border border-ivory-300 h-96 space-y-4">
          <div className="h-5 w-32 bg-ivory-300 rounded" />
          <div className="h-10 w-full bg-ivory-200 rounded-xl" />
          <div className="h-10 w-full bg-ivory-200 rounded-xl" />
          <div className="h-28 w-full bg-ivory-200 rounded-xl" />
        </div>

        <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="bg-ivory-50 rounded-2xl overflow-hidden border border-ivory-300 h-80 flex flex-col"
            >
              <div className="h-44 bg-ivory-300" />
              <div className="p-5 space-y-3 flex-1">
                <div className="h-4 w-24 bg-ivory-200 rounded" />
                <div className="h-5 w-3/4 bg-ivory-300 rounded" />
                <div className="h-3 w-full bg-ivory-200 rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
