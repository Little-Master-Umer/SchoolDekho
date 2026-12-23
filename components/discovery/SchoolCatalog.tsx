"use client";

import React, { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { SchoolCard, SchoolCardProps } from "./SchoolCard";
import { useDemoAuth } from "@/components/layout/DemoRoleContext";
import { Search, X, SlidersHorizontal, ArrowUpDown, RotateCcw, Building2, Heart, GitCompare, ArrowRight } from "lucide-react";
import { formatCurrencyPKR } from "@/lib/utils";

interface SchoolCatalogProps {
  initialSchools: SchoolCardProps[];
  cities: string[];
}

const GRADE_OPTIONS = [
  { id: "EARLY_YEARS", label: "Early Years / Kindergarten" },
  { id: "PRIMARY", label: "Primary / Junior (Grades 1–5)" },
  { id: "MIDDLE", label: "Middle / Prep (Grades 6–8)" },
  { id: "SECONDARY", label: "O-Levels / IGCSE / Matric" },
  { id: "SENIOR", label: "A-Levels / FSc / IBDP" },
];

const CURRICULUM_OPTIONS = [
  { id: "CAMBRIDGE", label: "Cambridge (O/A Levels & IGCSE)" },
  { id: "IB", label: "IB (International Baccalaureate)" },
  { id: "FBISE", label: "Federal Board (FBISE)" },
  { id: "AKU_EB", label: "Aga Khan Board (AKU-EB)" },
  { id: "MATRIC_FSC", label: "Provincial Boards (Matric / FSc)" },
];

const SCHOOL_TYPE_OPTIONS = [
  { id: "DAY", label: "Day School" },
  { id: "BOARDING", label: "Residential Boarding" },
  { id: "DAY_BOARDING", label: "Day-Boarding" },
];

export function SchoolCatalog({ initialSchools, cities }: SchoolCatalogProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { favorites, compareIds, clearCompare } = useDemoAuth();

  // Read current filters from URL params
  const currentQuery = searchParams.get("query") || "";
  const currentCity = searchParams.get("city") || "ALL";
  const currentGrade = searchParams.get("grade") || "";
  const currentCurriculum = searchParams.getAll("curriculum");
  const currentSchoolType = searchParams.getAll("schoolType");
  const currentSort = searchParams.get("sort") || "recommended";
  const currentMaxFee = searchParams.get("maxFee") ? Number(searchParams.get("maxFee")) : 1200000;

  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [searchInput, setSearchInput] = useState(currentQuery);
  const [maxFeeInput, setMaxFeeInput] = useState(currentMaxFee);
  const [savedOnly, setSavedOnly] = useState(false);

  const updateFilters = (key: string, value: string | string[] | number | null) => {
    const params = new URLSearchParams(searchParams.toString());

    if (value === null || value === "" || value === "ALL") {
      params.delete(key);
    } else if (Array.isArray(value)) {
      params.delete(key);
      value.forEach((v) => params.append(key, v));
    } else {
      params.set(key, String(value));
    }

    router.push(`/schools?${params.toString()}`);
  };

  const toggleArrayFilter = (key: string, item: string) => {
    const current = searchParams.getAll(key);
    const updated = current.includes(item)
      ? current.filter((x) => x !== item)
      : [...current, item];
    updateFilters(key, updated.length > 0 ? updated : null);
  };

  const clearAllFilters = () => {
    setSearchInput("");
    setMaxFeeInput(1200000);
    setSavedOnly(false);
    router.push("/schools");
  };

  const displayedSchools = savedOnly
    ? initialSchools.filter((s) => favorites.includes(s.id))
    : initialSchools;

  const hasActiveFilters =
    currentQuery ||
    (currentCity && currentCity !== "ALL") ||
    currentGrade ||
    currentCurriculum.length > 0 ||
    currentSchoolType.length > 0 ||
    searchParams.has("maxFee") ||
    currentSort !== "recommended" ||
    savedOnly;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Search Header Banner */}
      <div className="mb-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-ivory-300">
          <div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-charcoal-950">
              Verified Institutional Directory — Pakistan
            </h1>
            <p className="text-sm text-charcoal-600 mt-1">
              Explore accredited Cambridge, IB, Federal Board (FBISE), and AKU-EB campuses with transparent PKR fee schedules.
            </p>
          </div>

          {/* Quick Search & Mobile Filter Toggle */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setSavedOnly(!savedOnly)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-semibold transition-all ${
                savedOnly
                  ? "bg-forest-900 text-ivory-50 border-forest-900 shadow-sm"
                  : "bg-ivory-50 text-charcoal-800 border-ivory-300 hover:bg-ivory-200"
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${savedOnly ? "fill-brass-400 text-brass-400" : "text-forest-700"}`} />
              <span>Shortlisted ({favorites.length})</span>
            </button>

            <button
              onClick={() => setMobileFilterOpen(true)}
              className="lg:hidden inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-ivory-300 bg-ivory-50 text-xs font-semibold text-charcoal-800 shadow-sm"
            >
              <SlidersHorizontal className="w-4 h-4 text-forest-700" />
              <span>Filters</span>
              {hasActiveFilters && (
                <span className="w-2 h-2 rounded-full bg-brass-500" />
              )}
            </button>

            {/* Sorting */}
            <div className="flex items-center gap-2 bg-ivory-50 border border-ivory-300 rounded-xl px-3 py-2 text-xs">
              <ArrowUpDown className="w-3.5 h-3.5 text-forest-700" />
              <select
                aria-label="Sort schools"
                value={currentSort}
                onChange={(e) => updateFilters("sort", e.target.value)}
                className="bg-transparent font-medium text-charcoal-800 focus:outline-none cursor-pointer"
              >
                <option value="recommended">Recommended & Featured</option>
                <option value="fee_asc">Fee: Low to High (PKR)</option>
                <option value="fee_desc">Fee: High to Low (PKR)</option>
                <option value="established">Heritage (Oldest First)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Search Bar Input */}
        <div className="mt-4 flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-3 w-4 h-4 text-forest-700" />
            <input
              type="text"
              aria-label="Search schools by name, city, or facilities"
              placeholder="Search by school name, area, city (e.g. Lahore, Karachi, Islamabad), or facilities..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  updateFilters("query", searchInput.trim() || null);
                }
              }}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-ivory-50 border border-ivory-300 text-sm text-charcoal-900 placeholder:text-charcoal-400 focus:outline-none focus:border-forest-700 shadow-sm"
            />
          </div>
          <button
            onClick={() => updateFilters("query", searchInput.trim() || null)}
            className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-forest-900 text-ivory-50 hover:bg-forest-800 shadow-subtle transition-all"
          >
            Apply
          </button>
        </div>
      </div>

      {/* Main Grid Layout: Sidebar + School Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
        {/* Desktop Filter Sidebar */}
        <aside className="hidden lg:block lg:col-span-1 bg-ivory-50 rounded-2xl p-6 border border-ivory-300 shadow-subtle space-y-6 sticky top-28">
          <div className="flex items-center justify-between pb-4 border-b border-ivory-200">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-forest-800" />
              <h3 className="font-serif font-bold text-charcoal-900 text-base">Filter Dossiers</h3>
            </div>
            {hasActiveFilters && (
              <button
                onClick={clearAllFilters}
                className="text-xs text-charcoal-500 hover:text-forest-900 inline-flex items-center gap-1 font-medium"
              >
                <RotateCcw className="w-3 h-3" /> Reset
              </button>
            )}
          </div>

          {/* City / Metro Filter */}
          <div>
            <label htmlFor="desktop-city-filter" className="text-xs font-semibold uppercase tracking-wider text-charcoal-700 block mb-2">
              Pakistan Metro / Region
            </label>
            <select
              id="desktop-city-filter"
              value={currentCity}
              onChange={(e) => updateFilters("city", e.target.value === "ALL" ? null : e.target.value)}
              className="w-full bg-ivory-100 border border-ivory-300 rounded-xl px-3 py-2 text-xs font-medium text-charcoal-800 focus:outline-none cursor-pointer"
            >
              <option value="ALL">All Pakistan Metros</option>
              {cities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Offered Grades Filter */}
          <div>
            <label htmlFor="desktop-grade-filter" className="text-xs font-semibold uppercase tracking-wider text-charcoal-700 block mb-2">
              Offered Grade Level
            </label>
            <select
              id="desktop-grade-filter"
              value={currentGrade}
              onChange={(e) => updateFilters("grade", e.target.value || null)}
              className="w-full bg-ivory-100 border border-ivory-300 rounded-xl px-3 py-2 text-xs font-medium text-charcoal-800 focus:outline-none cursor-pointer"
            >
              <option value="">All Grade Levels</option>
              {GRADE_OPTIONS.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.label}
                </option>
              ))}
            </select>
          </div>

          {/* Curriculum Filter */}
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-charcoal-700 block mb-2">
              Curriculum Board
            </span>
            <div className="space-y-2">
              {CURRICULUM_OPTIONS.map((curr) => {
                const checked = currentCurriculum.includes(curr.id);
                return (
                  <label
                    key={curr.id}
                    className="flex items-center gap-2 text-xs text-charcoal-800 cursor-pointer hover:text-forest-900"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleArrayFilter("curriculum", curr.id)}
                      className="rounded border-ivory-400 text-forest-800 focus:ring-forest-700"
                    />
                    <span>{curr.label}</span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* School Type */}
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-charcoal-700 block mb-2">
              Institution Format
            </span>
            <div className="space-y-2">
              {SCHOOL_TYPE_OPTIONS.map((type) => {
                const checked = currentSchoolType.includes(type.id);
                return (
                  <label
                    key={type.id}
                    className="flex items-center gap-2 text-xs text-charcoal-800 cursor-pointer hover:text-forest-900"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleArrayFilter("schoolType", type.id)}
                      className="rounded border-ivory-400 text-forest-800 focus:ring-forest-700"
                    />
                    <span>{type.label}</span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Maximum Annual Fee Slider in PKR */}
          <div>
            <div className="flex items-center justify-between text-xs mb-1">
              <label htmlFor="desktop-fee-slider" className="font-semibold uppercase tracking-wider text-charcoal-700">
                Max Annual Tuition
              </label>
              <span className="font-bold text-forest-900">
                {maxFeeInput >= 1200000 ? "Any Budget" : formatCurrencyPKR(maxFeeInput)}
              </span>
            </div>
            <input
              id="desktop-fee-slider"
              type="range"
              min="150000"
              max="1200000"
              step="50000"
              value={maxFeeInput}
              onChange={(e) => setMaxFeeInput(Number(e.target.value))}
              onMouseUp={() => updateFilters("maxFee", maxFeeInput < 1200000 ? maxFeeInput : null)}
              onTouchEnd={() => updateFilters("maxFee", maxFeeInput < 1200000 ? maxFeeInput : null)}
              className="w-full accent-forest-800 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-charcoal-500 mt-1">
              <span>Rs. 1.5 Lakh</span>
              <span>Rs. 6 Lakh</span>
              <span>Rs. 12 Lakh+</span>
            </div>
          </div>
        </aside>

        {/* Results Column */}
        <main className="lg:col-span-3">
          {/* Active Filter Tags */}
          <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
            <span className="text-xs font-semibold text-charcoal-600">
              Showing <strong className="text-charcoal-900">{displayedSchools.length}</strong> verified Pakistani institutions
            </span>

            {hasActiveFilters && (
              <button
                onClick={clearAllFilters}
                className="text-xs text-forest-800 hover:text-forest-950 font-semibold underline underline-offset-2"
              >
                Clear all filters
              </button>
            )}
          </div>

          {/* School Cards Grid */}
          {displayedSchools.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {displayedSchools.map((school) => (
                <SchoolCard
                  key={school.id}
                  id={school.id}
                  slug={school.slug}
                  name={school.name}
                  tagline={school.tagline}
                  schoolType={school.schoolType}
                  boardCurriculum={school.boardCurriculum}
                  city={school.city}
                  state={school.state}
                  coverImage={school.coverImage}
                  minAnnualFee={school.minAnnualFee}
                  maxAnnualFee={school.maxAnnualFee}
                  studentTeacherRatio={school.studentTeacherRatio}
                  establishedYear={school.establishedYear}
                  isFeatured={school.isFeatured}
                  averageRating={school.averageRating}
                  reviewCount={school.reviewCount}
                  facilities={school.facilities}
                />
              ))}
            </div>
          ) : (
            <div className="bg-ivory-50 rounded-2xl p-12 text-center border border-ivory-300 max-w-lg mx-auto my-8">
              <Building2 className="w-12 h-12 text-forest-800/40 mx-auto mb-3" />
              <h3 className="font-serif text-lg font-bold text-charcoal-900">
                No matching institutions found
              </h3>
              <p className="text-xs text-charcoal-600 mt-1.5 leading-relaxed">
                {savedOnly
                  ? "None of your shortlisted schools match the active search filters."
                  : "We couldn’t find verified campuses matching your active filters. Try broadening your tuition range or selecting all curricula."}
              </p>
              <button
                onClick={clearAllFilters}
                className="mt-5 px-5 py-2.5 rounded-xl text-xs font-semibold bg-forest-900 text-ivory-50 hover:bg-forest-800 shadow-subtle transition-all"
              >
                Reset All Filters
              </button>
            </div>
          )}
        </main>
      </div>

      {/* Floating Comparison Tray */}
      {compareIds.length > 0 && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 bg-forest-950 text-ivory-50 px-5 py-3 rounded-2xl shadow-modal border border-forest-800 flex items-center gap-4 text-xs">
          <div className="flex items-center gap-2">
            <GitCompare className="w-4 h-4 text-brass-400" />
            <span>
              <strong>{compareIds.length}</strong> of 3 schools selected to compare
            </span>
          </div>
          <Link
            href="/compare"
            className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-brass-400 text-charcoal-950 font-bold hover:bg-brass-300 transition-colors"
          >
            <span>Compare Now</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <button
            onClick={clearCompare}
            className="text-ivory-300 hover:text-white underline underline-offset-2"
          >
            Clear
          </button>
        </div>
      )}

      {/* Mobile Filter Drawer */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 flex bg-charcoal-950/50 backdrop-blur-sm lg:hidden">
          <div className="w-full max-w-xs bg-ivory-50 h-full p-6 overflow-y-auto space-y-6 flex flex-col justify-between">
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-ivory-300">
                <h3 className="font-serif font-bold text-charcoal-900 text-lg">Filter Dossiers</h3>
                <button
                  aria-label="Close filters"
                  onClick={() => setMobileFilterOpen(false)}
                  className="p-1 rounded-lg text-charcoal-700 hover:bg-ivory-200"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Metro selector */}
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-charcoal-700 block mb-2">
                  Pakistan Metro
                </label>
                <select
                  value={currentCity}
                  onChange={(e) => updateFilters("city", e.target.value === "ALL" ? null : e.target.value)}
                  className="w-full bg-ivory-100 border border-ivory-300 rounded-xl px-3 py-2 text-xs font-medium text-charcoal-800"
                >
                  <option value="ALL">All Pakistan Metros</option>
                  {cities.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              {/* Grade Level */}
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-charcoal-700 block mb-2">
                  Offered Grade Level
                </label>
                <select
                  value={currentGrade}
                  onChange={(e) => updateFilters("grade", e.target.value || null)}
                  className="w-full bg-ivory-100 border border-ivory-300 rounded-xl px-3 py-2 text-xs font-medium text-charcoal-800"
                >
                  <option value="">All Grade Levels</option>
                  {GRADE_OPTIONS.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Curriculum options */}
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-charcoal-700 block mb-2">
                  Curriculum
                </span>
                <div className="space-y-2">
                  {CURRICULUM_OPTIONS.map((curr) => (
                    <label key={curr.id} className="flex items-center gap-2 text-xs text-charcoal-800">
                      <input
                        type="checkbox"
                        checked={currentCurriculum.includes(curr.id)}
                        onChange={() => toggleArrayFilter("curriculum", curr.id)}
                        className="rounded border-ivory-400 text-forest-800"
                      />
                      <span>{curr.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Institution Format */}
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-charcoal-700 block mb-2">
                  Institution Format
                </span>
                <div className="space-y-2">
                  {SCHOOL_TYPE_OPTIONS.map((type) => (
                    <label key={type.id} className="flex items-center gap-2 text-xs text-charcoal-800">
                      <input
                        type="checkbox"
                        checked={currentSchoolType.includes(type.id)}
                        onChange={() => toggleArrayFilter("schoolType", type.id)}
                        className="rounded border-ivory-400 text-forest-800"
                      />
                      <span>{type.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Max Annual Fee */}
              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-semibold uppercase tracking-wider text-charcoal-700">
                    Max Annual Fee
                  </span>
                  <span className="font-bold text-forest-900">
                    {maxFeeInput >= 1200000 ? "Any" : formatCurrencyPKR(maxFeeInput)}
                  </span>
                </div>
                <input
                  type="range"
                  min="150000"
                  max="1200000"
                  step="50000"
                  value={maxFeeInput}
                  onChange={(e) => setMaxFeeInput(Number(e.target.value))}
                  onTouchEnd={() => updateFilters("maxFee", maxFeeInput < 1200000 ? maxFeeInput : null)}
                  onMouseUp={() => updateFilters("maxFee", maxFeeInput < 1200000 ? maxFeeInput : null)}
                  className="w-full accent-forest-800 cursor-pointer"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-ivory-300 space-y-2">
              <button
                onClick={() => setMobileFilterOpen(false)}
                className="w-full py-2.5 rounded-xl text-xs font-semibold bg-forest-900 text-ivory-50"
              >
                Apply Filters
              </button>
              <button
                onClick={() => {
                  clearAllFilters();
                  setMobileFilterOpen(false);
                }}
                className="w-full py-2 rounded-xl text-xs font-medium text-charcoal-600 hover:text-charcoal-900"
              >
                Reset All
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
