"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Search, MapPin, Sparkles, ShieldCheck, ArrowRight } from "lucide-react";

interface HeroSearchProps {
  cities: string[];
}

export function HeroSearch({ cities }: HeroSearchProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [selectedCity, setSelectedCity] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set("query", query.trim());
    if (selectedCity && selectedCity !== "ALL") params.set("city", selectedCity);
    router.push(`/schools?${params.toString()}`);
  };

  const quickFilters = [
    { label: "Cambridge (O/A Levels)", href: "/schools?curriculum=CAMBRIDGE" },
    { label: "IB World Schools", href: "/schools?curriculum=IB" },
    { label: "Federal Board (FBISE)", href: "/schools?curriculum=FBISE" },
    { label: "Heritage Boarding", href: "/schools?schoolType=BOARDING" },
    { label: "Day Schools", href: "/schools?schoolType=DAY" },
  ];

  return (
    <section className="relative pt-12 pb-20 md:pt-20 md:pb-28 overflow-hidden bg-gradient-to-b from-ivory-50 via-ivory-100 to-ivory-200 border-b border-ivory-300">
      {/* Subtle organic background grid */}
      <div className="absolute inset-0 bg-[radial-gradient(#183A2D_0.75px,transparent_0.75px)] [background-size:24px_24px] opacity-[0.035] pointer-events-none" />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
        {/* Verification Pill */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-forest-50 border border-forest-200 text-forest-900 shadow-subtle mb-6"
        >
          <ShieldCheck className="w-4 h-4 text-forest-700" />
          <span>Statutory Accreditation & Campus Visit Concierge in Pakistan</span>
        </motion.div>

        {/* Editorial Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="font-serif text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight text-charcoal-950 leading-[1.15]"
        >
          Discover Pakistan’s premier campuses where your child will{" "}
          <span className="italic font-normal text-forest-800 underline decoration-brass-400 decoration-wavy underline-offset-8">
            thrive
          </span>
          .
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-6 text-base sm:text-lg text-charcoal-700 max-w-2xl mx-auto font-sans leading-relaxed"
        >
          An independent discovery marketplace for discerning parents across Pakistan. Explore verified campus photography, transparent PKR fee schedules, and coordinate private tours with admissions leadership.
        </motion.p>

        {/* Integrated Search Bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-10 max-w-3xl mx-auto"
        >
          <form
            onSubmit={handleSearch}
            className="p-2 sm:p-2.5 rounded-2xl bg-ivory-50 border border-ivory-300 shadow-card hover:border-forest-700/50 transition-all flex flex-col sm:flex-row items-center gap-2"
          >
            {/* Search Input */}
            <div className="flex-1 flex items-center gap-3 px-3.5 py-2 w-full">
              <Search className="w-5 h-5 text-forest-700 flex-shrink-0" />
              <input
                type="text"
                placeholder="Search by school (e.g. Aitchison, KGS, Roots), area, or ethos..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full bg-transparent text-sm text-charcoal-900 placeholder:text-charcoal-400 focus:outline-none"
              />
            </div>

            <div className="h-8 w-px bg-ivory-300 hidden sm:block" />

            {/* City Selector */}
            <div className="flex items-center gap-2 px-3 py-2 w-full sm:w-auto min-w-[180px] border-t sm:border-t-0 border-ivory-200">
              <MapPin className="w-4 h-4 text-brass-600 flex-shrink-0" />
              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                className="w-full bg-transparent text-sm font-medium text-charcoal-800 focus:outline-none cursor-pointer"
              >
                <option value="ALL">All Pakistan Metros</option>
                {cities.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full sm:w-auto px-6 py-3 rounded-xl text-xs sm:text-sm font-semibold bg-forest-900 text-ivory-50 hover:bg-forest-800 transition-all shadow-subtle flex items-center justify-center gap-2 group flex-shrink-0"
            >
              <span>Explore</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </button>
          </form>

          {/* Quick Filter Pills */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <span className="text-xs text-charcoal-500 font-medium mr-1">Popular pathways:</span>
            {quickFilters.map((pill) => (
              <a
                key={pill.label}
                href={pill.href}
                className="text-xs font-medium text-charcoal-700 bg-ivory-50 hover:bg-forest-50 hover:text-forest-900 hover:border-forest-300 px-3 py-1 rounded-full border border-ivory-300 transition-all shadow-sm"
              >
                {pill.label}
              </a>
            ))}
          </div>
        </motion.div>

        {/* Editorial Trust Badges */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="mt-14 pt-8 border-t border-ivory-300/80 grid grid-cols-2 sm:grid-cols-3 gap-6 text-left max-w-2xl mx-auto"
        >
          <div className="space-y-1">
            <span className="text-xl font-bold font-serif text-forest-950">Statutory Audited</span>
            <p className="text-xs text-charcoal-600">Every campus verified against PEIRA / provincial registrations and Rescue 1122 fire safety.</p>
          </div>
          <div className="space-y-1">
            <span className="text-xl font-bold font-serif text-forest-950">Transparent PKR Fees</span>
            <p className="text-xs text-charcoal-600">Full annual tuition, one-time admission dues, and transport fees itemized upfront.</p>
          </div>
          <div className="col-span-2 sm:col-span-1 space-y-1">
            <span className="text-xl font-bold font-serif text-forest-950">Curated Visits</span>
            <p className="text-xs text-charcoal-600">Direct campus tours coordinated with admissions heads across Lahore, Karachi & Islamabad.</p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
