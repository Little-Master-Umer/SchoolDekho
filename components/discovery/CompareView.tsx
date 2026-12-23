"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { useDemoAuth } from "@/components/layout/DemoRoleContext";
import { formatCurrencyPKR } from "@/lib/utils";
import {
  GitCompare,
  Star,
  X,
  PlusCircle,
  ArrowRight,
  ShieldCheck,
  MapPin,
} from "lucide-react";

interface CompareViewProps {
  allSchools: any[];
}

export function CompareView({ allSchools }: CompareViewProps) {
  const { compareIds, toggleCompare, clearCompare } = useDemoAuth();

  const selectedSchools = compareIds
    .map((id) => allSchools.find((s) => s.id === id))
    .filter(Boolean);

  const unselectedSchools = allSchools.filter((s) => !compareIds.includes(s.id));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-ivory-300">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-forest-800 mb-1">
            <GitCompare className="w-4 h-4 text-brass-600" />
            <span>Side-by-Side Decision Matrix</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-charcoal-950">
            Compare Verified Pakistani Schools
          </h1>
          <p className="text-xs sm:text-sm text-charcoal-600 mt-1">
            Evaluate up to 3 accredited campuses side-by-side on PKR fee brackets, student-teacher ratios, facilities, and verified parent ratings.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {unselectedSchools.length > 0 && selectedSchools.length < 3 && (
            <div className="flex items-center gap-2 bg-ivory-50 border border-ivory-300 rounded-xl px-3 py-2 text-xs">
              <PlusCircle className="w-4 h-4 text-forest-700" />
              <select
                aria-label="Add school to comparison"
                defaultValue=""
                onChange={(e) => {
                  if (e.target.value) {
                    toggleCompare(e.target.value);
                    e.target.value = "";
                  }
                }}
                className="bg-transparent font-medium text-charcoal-800 focus:outline-none cursor-pointer"
              >
                <option value="" disabled>
                  + Add school to compare...
                </option>
                {unselectedSchools.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.city})
                  </option>
                ))}
              </select>
            </div>
          )}

          {selectedSchools.length > 0 && (
            <button
              onClick={clearCompare}
              className="px-4 py-2 rounded-xl text-xs font-semibold border border-ivory-300 bg-ivory-50 text-charcoal-700 hover:bg-ivory-200"
            >
              Clear All
            </button>
          )}
        </div>
      </div>

      {selectedSchools.length === 0 ? (
        <div className="bg-ivory-50 rounded-3xl p-12 text-center border border-ivory-300 max-w-xl mx-auto space-y-4">
          <GitCompare className="w-12 h-12 text-forest-800/40 mx-auto" />
          <h2 className="font-serif text-2xl font-bold text-charcoal-950">
            No Schools Selected for Comparison
          </h2>
          <p className="text-xs text-charcoal-600 leading-relaxed">
            Pick up to 3 schools from the dropdown above or click &ldquo;Compare&rdquo; on any campus card in the directory.
          </p>
          <Link
            href="/schools"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-xs font-semibold bg-forest-900 text-ivory-50 hover:bg-forest-800"
          >
            <span>Browse School Directory</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-3xl border border-ivory-300 bg-ivory-50 shadow-card">
          <table className="w-full text-left text-xs min-w-[680px]">
            <thead>
              <tr className="border-b border-ivory-300 bg-ivory-100/70 align-top">
                <th className="p-5 w-48 font-serif text-sm font-bold text-charcoal-900">
                  Comparison Criteria
                </th>
                {selectedSchools.map((s) => (
                  <th key={s.id} className="p-5 min-w-[220px] border-l border-ivory-200">
                    <div className="relative aspect-[16/9] rounded-xl overflow-hidden mb-3 bg-ivory-200">
                      <Image
                        src={s.coverImage}
                        alt={s.name}
                        fill
                        sizes="280px"
                        className="object-cover"
                      />
                      <button
                        aria-label={`Remove ${s.name}`}
                        onClick={() => toggleCompare(s.id)}
                        className="absolute top-2 right-2 p-1.5 rounded-full bg-charcoal-950/75 text-ivory-50 hover:bg-charcoal-950"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <Link
                      href={`/schools/${s.slug}`}
                      className="font-serif text-base font-bold text-charcoal-950 hover:text-forest-800 block"
                    >
                      {s.name}
                    </Link>
                    <span className="inline-flex items-center gap-1 text-[11px] font-normal text-charcoal-600 mt-1">
                      <MapPin className="w-3 h-3 text-brass-600" />
                      {s.city}, {s.state}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-ivory-200">
              <tr>
                <td className="p-4 font-semibold text-charcoal-700 bg-ivory-100/40">
                  Verification Status
                </td>
                {selectedSchools.map((s) => (
                  <td key={s.id} className="p-4 border-l border-ivory-200">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-forest-100 text-forest-900">
                      <ShieldCheck className="w-3.5 h-3.5 text-forest-700" />
                      Verified Campus
                    </span>
                  </td>
                ))}
              </tr>

              <tr>
                <td className="p-4 font-semibold text-charcoal-700 bg-ivory-100/40">
                  Parent Rating
                </td>
                {selectedSchools.map((s) => (
                  <td key={s.id} className="p-4 border-l border-ivory-200 font-semibold text-charcoal-900">
                    {s.reviewCount > 0 ? (
                      <span className="inline-flex items-center gap-1">
                        <Star className="w-4 h-4 fill-brass-400 text-brass-500" />
                        <span>{s.averageRating.toFixed(1)}</span>
                        <span className="font-normal text-charcoal-500">({s.reviewCount} reviews)</span>
                      </span>
                    ) : (
                      <span className="text-charcoal-500 font-normal">No reviews yet</span>
                    )}
                  </td>
                ))}
              </tr>

              <tr>
                <td className="p-4 font-semibold text-charcoal-700 bg-ivory-100/40">
                  Annual Tuition (PKR)
                </td>
                {selectedSchools.map((s) => (
                  <td key={s.id} className="p-4 border-l border-ivory-200 font-bold text-forest-900">
                    {formatCurrencyPKR(s.minAnnualFee).split(" /")[0]} – {formatCurrencyPKR(s.maxAnnualFee)}
                  </td>
                ))}
              </tr>

              <tr>
                <td className="p-4 font-semibold text-charcoal-700 bg-ivory-100/40">
                  Curriculum Board
                </td>
                {selectedSchools.map((s) => (
                  <td key={s.id} className="p-4 border-l border-ivory-200 font-semibold text-charcoal-900">
                    {s.boardCurriculum}
                  </td>
                ))}
              </tr>

              <tr>
                <td className="p-4 font-semibold text-charcoal-700 bg-ivory-100/40">
                  Format & Gender
                </td>
                {selectedSchools.map((s) => (
                  <td key={s.id} className="p-4 border-l border-ivory-200 text-charcoal-800">
                    {s.schoolType.replace("_", " ")} •{" "}
                    {s.genderPolicy?.replace("_", " ") ?? "Not specified"}
                  </td>
                ))}
              </tr>

              <tr>
                <td className="p-4 font-semibold text-charcoal-700 bg-ivory-100/40">
                  Faculty-Student Ratio
                </td>
                {selectedSchools.map((s) => (
                  <td key={s.id} className="p-4 border-l border-ivory-200 font-semibold text-charcoal-900">
                    {s.studentTeacherRatio}
                  </td>
                ))}
              </tr>

              <tr>
                <td className="p-4 font-semibold text-charcoal-700 bg-ivory-100/40">
                  Campus Acreage & Year
                </td>
                {selectedSchools.map((s) => (
                  <td key={s.id} className="p-4 border-l border-ivory-200 text-charcoal-800">
                    {s.campusSizeAcres} Acres • Est. {s.establishedYear}
                  </td>
                ))}
              </tr>

              <tr>
                <td className="p-4 font-semibold text-charcoal-700 bg-ivory-100/40">
                  Key Facilities
                </td>
                {selectedSchools.map((s) => (
                  <td key={s.id} className="p-4 border-l border-ivory-200">
                    <div className="flex flex-wrap gap-1.5">
                      {(s.facilities || []).slice(0, 4).map((f: any) => (
                        <span
                          key={f.id}
                          className="px-2 py-0.5 rounded bg-ivory-100 border border-ivory-300 text-[10px] text-charcoal-700"
                        >
                          {f.name}
                        </span>
                      ))}
                    </div>
                  </td>
                ))}
              </tr>

              <tr>
                <td className="p-4 font-semibold text-charcoal-700 bg-ivory-100/40">
                  Next Step
                </td>
                {selectedSchools.map((s) => (
                  <td key={s.id} className="p-4 border-l border-ivory-200">
                    <Link
                      href={`/schools/${s.slug}`}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-forest-900 text-ivory-50 hover:bg-forest-800"
                    >
                      <span>View Dossier</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
