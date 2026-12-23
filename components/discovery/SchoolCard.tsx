"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  Heart,
  MapPin,
  ShieldCheck,
  Users,
  ArrowRight,
  Star,
  GitCompare,
  Check,
} from "lucide-react";
import { formatCurrencyPKR } from "@/lib/utils";
import { useDemoAuth } from "@/components/layout/DemoRoleContext";

const FALLBACK_CAMPUS_IMAGE =
  "https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=1600&q=80";

export interface SchoolCardProps {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  schoolType: string;
  boardCurriculum: string;
  city: string;
  state: string;
  coverImage: string;
  minAnnualFee: number;
  maxAnnualFee: number;
  studentTeacherRatio: string;
  establishedYear: number;
  isFeatured?: boolean;
  averageRating?: number;
  reviewCount?: number;
  facilities?: { name: string; icon?: string | null }[];
}

export function SchoolCard({
  id,
  slug,
  name,
  tagline,
  schoolType,
  boardCurriculum,
  city,
  state,
  coverImage,
  minAnnualFee,
  maxAnnualFee,
  studentTeacherRatio,
  establishedYear,
  isFeatured,
  averageRating = 0,
  reviewCount = 0,
  facilities,
}: SchoolCardProps) {
  const { isFavorite, toggleFavorite, isCompared, toggleCompare } = useDemoAuth();
  const favorited = isFavorite(id);
  const compared = isCompared(id);
  const [imgSrc, setImgSrc] = useState(coverImage || FALLBACK_CAMPUS_IMAGE);

  const displayType = schoolType.replace("_", " ");

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="group bg-ivory-50 rounded-2xl overflow-hidden border border-ivory-300 hover:border-forest-700/40 transition-all duration-300 hover:shadow-hover flex flex-col h-full relative"
    >
      {/* Image Gallery Showcase */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-ivory-200">
        <Image
          src={imgSrc}
          alt={name}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          onError={() => setImgSrc(FALLBACK_CAMPUS_IMAGE)}
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal-950/60 via-transparent to-transparent opacity-60" />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 items-center z-10">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-forest-900/90 backdrop-blur-md text-ivory-100 border border-forest-700/50 shadow-sm">
            <ShieldCheck className="w-3.5 h-3.5 text-brass-400" />
            Verified Campus
          </span>
          {isFeatured && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-brass-500 text-charcoal-950 shadow-sm">
              Editor’s Choice
            </span>
          )}
        </div>

        {/* Top-Right Action Buttons: Compare & Favorite */}
        <div className="absolute top-3 right-3 flex items-center gap-1.5 z-10">
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleCompare(id);
            }}
            aria-label={compared ? "Remove from comparison" : "Add to side-by-side comparison"}
            title={compared ? "In comparison list" : "Compare school"}
            className={`px-2 py-1.5 rounded-full backdrop-blur-md transition-all shadow-sm inline-flex items-center gap-1 text-[10px] font-semibold ${
              compared
                ? "bg-forest-900 text-ivory-50 border border-forest-600"
                : "bg-ivory-50/85 hover:bg-ivory-50 text-charcoal-800"
            }`}
          >
            {compared ? (
              <Check className="w-3 h-3 text-brass-400" />
            ) : (
              <GitCompare className="w-3 h-3 text-forest-800" />
            )}
            <span className="hidden sm:inline">{compared ? "Comparing" : "Compare"}</span>
          </button>

          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleFavorite(id);
            }}
            aria-label={favorited ? "Remove from saved schools" : "Save school to shortlist"}
            className="p-2 rounded-full bg-ivory-50/85 hover:bg-ivory-50 backdrop-blur-md transition-all text-charcoal-800 hover:scale-110 shadow-sm"
          >
            <Heart
              className={`w-4 h-4 transition-colors ${
                favorited ? "fill-red-500 text-red-500" : "text-charcoal-700"
              }`}
            />
          </button>
        </div>

        {/* Location & Year Over Image */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs text-ivory-100 z-10">
          <div className="flex items-center gap-1 font-medium drop-shadow-sm">
            <MapPin className="w-3.5 h-3.5 text-brass-300" />
            <span>{city}, {state}</span>
          </div>
          <span className="text-[11px] bg-charcoal-900/60 backdrop-blur-sm px-2 py-0.5 rounded text-ivory-200">
            Est. {establishedYear}
          </span>
        </div>
      </div>

      {/* Content Area */}
      <div className="p-5 flex flex-col flex-grow justify-between gap-4">
        <div>
          {/* Attributes row */}
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-forest-50 text-forest-800 border border-forest-200">
                {boardCurriculum}
              </span>
              <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-ivory-200 text-charcoal-700">
                {displayType}
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium bg-ivory-200 text-charcoal-700">
                <Users className="w-3 h-3 text-forest-700" />
                {studentTeacherRatio}
              </span>
            </div>

            {reviewCount > 0 && (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-charcoal-900">
                <Star className="w-3.5 h-3.5 fill-brass-400 text-brass-500" />
                <span>{averageRating.toFixed(1)}</span>
                <span className="font-normal text-charcoal-500">({reviewCount})</span>
              </span>
            )}
          </div>

          {/* School Name & Tagline */}
          <Link href={`/schools/${slug}`} className="group-hover:text-forest-800 transition-colors">
            <h3 className="font-serif text-lg font-bold text-charcoal-900 leading-snug line-clamp-1">
              {name}
            </h3>
          </Link>
          <p className="text-xs text-charcoal-600 line-clamp-2 mt-1.5 leading-relaxed font-sans">
            {tagline}
          </p>

          {/* Key Facilities preview */}
          {facilities && facilities.length > 0 && (
            <div className="mt-3 pt-3 border-t border-ivory-200/80 flex flex-wrap gap-1.5">
              {facilities.slice(0, 3).map((f, i) => (
                <span
                  key={i}
                  className="text-[10px] text-charcoal-600 bg-ivory-100 px-2 py-0.5 rounded border border-ivory-300"
                >
                  {f.name}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Fee & Action Footer */}
        <div className="pt-3 border-t border-ivory-200 flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase tracking-wider text-charcoal-500 font-semibold block">
              Annual Tuition
            </span>
            <div className="text-sm font-bold text-forest-900">
              {minAnnualFee === maxAnnualFee ? (
                formatCurrencyPKR(minAnnualFee)
              ) : (
                <span>
                  {formatCurrencyPKR(minAnnualFee).split(" /")[0]} – {formatCurrencyPKR(maxAnnualFee)}
                </span>
              )}
            </div>
          </div>

          <Link
            href={`/schools/${slug}`}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold bg-forest-900 text-ivory-50 hover:bg-forest-800 transition-all shadow-subtle group/btn"
          >
            <span>Dossier</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover/btn:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
