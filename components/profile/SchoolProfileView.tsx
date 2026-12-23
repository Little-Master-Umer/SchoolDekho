"use client";

import React, { useState } from "react";
import Link from "next/link";
import { PhotoMosaic } from "./PhotoMosaic";
import { FeeTable } from "./FeeTable";
import { FacilityGrid } from "./FacilityGrid";
import { VisitBookingModal } from "./VisitBookingModal";
import { SchoolInquiryModal } from "./SchoolInquiryModal";
import { SchoolReviewsSection } from "./SchoolReviewsSection";
import { SchoolCard } from "@/components/discovery/SchoolCard";
import {
  MapPin,
  ShieldCheck,
  Calendar,
  Phone,
  Mail,
  Globe,
  Heart,
  Star,
  GitCompare,
  Check,
  MessageSquare,
} from "lucide-react";
import { formatCurrencyPKR, formatDate } from "@/lib/utils";
import { useDemoAuth } from "@/components/layout/DemoRoleContext";

interface SchoolProfileViewProps {
  school: any;
  relatedSchools: any[];
  reviews: any[];
  reviewSummary: {
    averageRating: number;
    totalReviews: number;
    distribution: Record<1 | 2 | 3 | 4 | 5, number>;
  };
}

export function SchoolProfileView({
  school,
  relatedSchools,
  reviews,
  reviewSummary,
}: SchoolProfileViewProps) {
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [inquiryModalOpen, setInquiryModalOpen] = useState(false);
  const { isFavorite, toggleFavorite, isCompared, toggleCompare } = useDemoAuth();
  const favorited = isFavorite(school.id);
  const compared = isCompared(school.id);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      {/* 1. Header Meta Bar */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-4 mb-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-forest-900 text-ivory-100 shadow-sm">
              <ShieldCheck className="w-4 h-4 text-brass-400" />
              Verified Institutional Dossier (Pakistan)
            </span>
            <span className="text-xs text-charcoal-500 font-medium">
              Last audited {formatDate(school.updatedAt)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => toggleCompare(school.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all ${
                compared
                  ? "bg-forest-900 text-ivory-50 border-forest-900"
                  : "border-ivory-300 bg-ivory-50 text-charcoal-800 hover:bg-ivory-200"
              }`}
            >
              {compared ? (
                <Check className="w-4 h-4 text-brass-400" />
              ) : (
                <GitCompare className="w-4 h-4 text-forest-700" />
              )}
              <span>{compared ? "In Comparison" : "Compare"}</span>
            </button>

            <button
              onClick={() => toggleFavorite(school.id)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-ivory-300 bg-ivory-50 text-xs font-semibold text-charcoal-800 hover:bg-ivory-200 transition-all"
            >
              <Heart
                className={`w-4 h-4 ${
                  favorited ? "fill-red-500 text-red-500" : "text-charcoal-700"
                }`}
              />
              <span>{favorited ? "Saved in Shortlist" : "Save School"}</span>
            </button>
          </div>
        </div>

        <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold text-charcoal-950 leading-tight">
          {school.name}
        </h1>

        <div className="mt-2 flex flex-wrap items-center gap-4 text-xs sm:text-sm text-charcoal-700">
          <span className="inline-flex items-center gap-1 font-medium text-forest-900">
            <MapPin className="w-4 h-4 text-brass-600" />
            {school.address}, {school.city}, {school.state} - {school.pincode}
          </span>
          <span>•</span>
          <span>Curriculum: <strong>{school.boardCurriculum}</strong></span>
          <span>•</span>
          <span>Established {school.establishedYear}</span>
          {reviewSummary.totalReviews > 0 && (
            <>
              <span>•</span>
              <a href="#reviews" className="inline-flex items-center gap-1 font-semibold text-charcoal-900 hover:text-forest-800">
                <Star className="w-4 h-4 fill-brass-400 text-brass-500" />
                <span>{reviewSummary.averageRating.toFixed(1)}</span>
                <span className="text-charcoal-500 font-normal">({reviewSummary.totalReviews} reviews)</span>
              </a>
            </>
          )}
        </div>
      </div>

      {/* 2. Photo Mosaic Gallery */}
      <PhotoMosaic images={school.images || []} schoolName={school.name} />

      {/* Section Quick Anchor Bar */}
      <nav aria-label="Profile sections" className="flex flex-wrap items-center gap-2 border-b border-ivory-300 pb-3 text-xs font-semibold">
        {[
          { href: "#overview", label: "Overview" },
          { href: "#academics", label: "Admissions & Grades" },
          { href: "#fees", label: "PKR Fee Structure" },
          { href: "#facilities", label: "Campus Facilities" },
          { href: "#reviews", label: `Parent Reviews (${reviewSummary.totalReviews})` },
          { href: "#location", label: "Location" },
        ].map((item) => (
          <a
            key={item.href}
            href={item.href}
            className="px-3 py-1.5 rounded-xl bg-ivory-50 border border-ivory-300 text-charcoal-700 hover:text-forest-900 hover:border-forest-600 transition-colors"
          >
            {item.label}
          </a>
        ))}
      </nav>

      {/* 3. Main Dossier Layout: Content (2/3) + Sticky Action Bar (1/3) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left Column (8 cols) */}
        <div className="lg:col-span-8 space-y-12">
          {/* Institutional Overview */}
          <section id="overview" className="space-y-4">
            <h2 className="font-serif text-2xl font-bold text-charcoal-950 pb-2 border-b border-ivory-300">
              Institutional Overview & Ethos
            </h2>
            <p className="text-sm sm:text-base text-charcoal-800 leading-relaxed font-sans">
              {school.description}
            </p>

            {/* Core Stats Row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4">
              <div className="p-4 rounded-xl bg-ivory-50 border border-ivory-300 shadow-subtle">
                <span className="text-[10px] uppercase tracking-wider text-charcoal-500 font-semibold block">
                  Curriculum
                </span>
                <span className="text-base font-bold font-serif text-forest-950 mt-0.5 block">
                  {school.boardCurriculum}
                </span>
                <span className="text-[11px] text-charcoal-600">Accredited Board</span>
              </div>

              <div className="p-4 rounded-xl bg-ivory-50 border border-ivory-300 shadow-subtle">
                <span className="text-[10px] uppercase tracking-wider text-charcoal-500 font-semibold block">
                  Faculty Ratio
                </span>
                <span className="text-base font-bold font-serif text-forest-950 mt-0.5 block">
                  {school.studentTeacherRatio}
                </span>
                <span className="text-[11px] text-charcoal-600">Individual Focus</span>
              </div>

              <div className="p-4 rounded-xl bg-ivory-50 border border-ivory-300 shadow-subtle">
                <span className="text-[10px] uppercase tracking-wider text-charcoal-500 font-semibold block">
                  Campus Area
                </span>
                <span className="text-base font-bold font-serif text-forest-950 mt-0.5 block">
                  {school.campusSizeAcres} Acres
                </span>
                <span className="text-[11px] text-charcoal-600">Dedicated Estate</span>
              </div>

              <div className="p-4 rounded-xl bg-ivory-50 border border-ivory-300 shadow-subtle">
                <span className="text-[10px] uppercase tracking-wider text-charcoal-500 font-semibold block">
                  Format
                </span>
                <span className="text-base font-bold font-serif text-forest-950 mt-0.5 block">
                  {school.schoolType.replace("_", " ")}
                </span>
                <span className="text-[11px] text-charcoal-600">
                  {school.genderPolicy?.replace("_", " ") ?? "Not specified"}
                </span>
              </div>
            </div>
          </section>

          {/* Academic Offerings & Grades */}
          <section id="academics" className="space-y-4">
            <h2 className="font-serif text-2xl font-bold text-charcoal-950 pb-2 border-b border-ivory-300">
              Grade Cohorts, Seat Availability & Admissions
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {school.gradeOfferings?.map((grade: any) => (
                <div
                  key={grade.id}
                  className="p-3.5 rounded-xl bg-ivory-50 border border-ivory-300 flex items-center justify-between shadow-subtle"
                >
                  <div>
                    <h4 className="text-xs font-bold text-charcoal-900">{grade.gradeLevel}</h4>
                    <div className="text-[10px] text-charcoal-500 flex flex-wrap gap-2 mt-0.5">
                      {grade.minAgeYears && <span>Min age: {grade.minAgeYears} yrs</span>}
                      {typeof grade.seatsAvailable === "number" && (
                        <span>• Est. {grade.seatsAvailable} seats</span>
                      )}
                    </div>
                  </div>
                  <div>
                    {grade.admissionStatus === "OPEN" ? (
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-green-100 text-green-800 border border-green-200">
                        Admissions Open
                      </span>
                    ) : grade.admissionStatus === "WAITLIST" ? (
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                        Waitlist Active
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-gray-100 text-gray-700">
                        Admissions Closed
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <div className="p-4 rounded-xl bg-ivory-50 border border-ivory-300 text-xs text-charcoal-700 space-y-1.5">
              <div className="font-semibold text-charcoal-900">
                Standard Admission Requirements ({school.academicSession})
              </div>
              <p className="text-[11px] text-charcoal-600 leading-relaxed">
                Applicants typically submit previous academic transcripts (2 years), Nadra B-Form / birth certificate, and complete an age-appropriate readiness assessment alongside a parent interaction with the Admissions Panel.
              </p>
            </div>
          </section>

          {/* Transparent Fee Structure */}
          <section id="fees" className="space-y-4">
            <h2 className="font-serif text-2xl font-bold text-charcoal-950 pb-2 border-b border-ivory-300">
              Transparent PKR Fee Architecture
            </h2>
            <FeeTable fees={school.fees || []} />
          </section>

          {/* Campus Infrastructure & Facilities */}
          <section id="facilities" className="space-y-4">
            <h2 className="font-serif text-2xl font-bold text-charcoal-950 pb-2 border-b border-ivory-300">
              Campus Infrastructure & Sports Grounds
            </h2>
            {school.campus && (
              <div className="bg-ivory-50 rounded-2xl p-5 border border-ivory-300 space-y-3 mb-6 shadow-subtle text-xs text-charcoal-700">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pb-3 border-b border-ivory-200">
                  <div>
                    <span className="font-semibold block text-charcoal-900">Smart Classrooms</span>
                    <span>{school.campus.smartClassrooms || "40+"} fully equipped interactive suites</span>
                  </div>
                  <div>
                    <span className="font-semibold block text-charcoal-900">Laboratories</span>
                    <span>{school.campus.laboratoriesCount || "6"} specialized STEM & computer labs</span>
                  </div>
                  <div>
                    <span className="font-semibold block text-charcoal-900">Resource Library</span>
                    <span>{school.campus.libraryBookCount?.toLocaleString() || "20,000+"} cataloged volumes</span>
                  </div>
                </div>
                {school.campus.sportsGrounds && (
                  <div>
                    <strong className="text-charcoal-900">Athletics & Sports Grounds: </strong>
                    <span>{school.campus.sportsGrounds}</span>
                  </div>
                )}
                {school.campus.medicalFacility && (
                  <div>
                    <strong className="text-charcoal-900">Medical Facility: </strong>
                    <span>{school.campus.medicalFacility}</span>
                  </div>
                )}
                {school.campus.securityDetails && (
                  <div>
                    <strong className="text-charcoal-900">Safety & Security: </strong>
                    <span>{school.campus.securityDetails}</span>
                  </div>
                )}
              </div>
            )}
            <FacilityGrid facilities={school.facilities || []} />
          </section>

          {/* Parent Reviews & Spam-Protected Feedback */}
          <SchoolReviewsSection
            schoolId={school.id}
            schoolName={school.name}
            reviews={reviews}
            summary={reviewSummary}
          />

          {/* Campus Map & Location Placeholder */}
          <section id="location" className="space-y-4">
            <h2 className="font-serif text-2xl font-bold text-charcoal-950 pb-2 border-b border-ivory-300">
              Location & Campus Environs
            </h2>
            <div className="rounded-2xl border border-ivory-300 overflow-hidden bg-ivory-200 relative aspect-[21/9] flex items-center justify-center">
              <div className="text-center p-6 space-y-2 z-10 bg-ivory-50/90 backdrop-blur-md rounded-2xl border border-ivory-300 shadow-card max-w-md">
                <MapPin className="w-8 h-8 text-forest-800 mx-auto" />
                <h4 className="font-serif font-bold text-charcoal-900 text-sm">
                  {school.name} Campus
                </h4>
                <p className="text-xs text-charcoal-600">
                  {school.address}, {school.city}, {school.state} - {school.pincode}, Pakistan
                </p>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    `${school.name} ${school.city} Pakistan`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest-800 hover:underline pt-1"
                >
                  <span>Open in Google Maps</span>
                  <Globe className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </section>
        </div>

        {/* Right Sticky Action Card (4 cols) */}
        <div className="lg:col-span-4 sticky top-28 space-y-6">
          <div className="bg-ivory-50 rounded-3xl p-6 sm:p-7 border border-ivory-300 shadow-card space-y-6">
            {/* Fee summary banner */}
            <div>
              <span className="text-xs uppercase tracking-wider text-charcoal-500 font-semibold block">
                Annual Tuition Bracket (PKR)
              </span>
              <div className="text-2xl font-bold text-forest-950 font-serif mt-1">
                {school.minAnnualFee === school.maxAnnualFee ? (
                  formatCurrencyPKR(school.minAnnualFee)
                ) : (
                  <span>
                    {formatCurrencyPKR(school.minAnnualFee).split(" /")[0]} – {formatCurrencyPKR(school.maxAnnualFee)}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-charcoal-500 mt-1">
                Disclosed in Pakistani Rupees • Excludes optional door-to-door transport
              </p>
            </div>

            <div className="h-px bg-ivory-200" />

            {/* Visit Booking & Inquiry Trigger Buttons */}
            <div className="space-y-2.5">
              <button
                onClick={() => setBookingModalOpen(true)}
                className="w-full py-3.5 px-4 rounded-xl text-sm font-semibold bg-forest-900 text-ivory-50 hover:bg-forest-800 transition-all shadow-subtle flex items-center justify-center gap-2"
              >
                <Calendar className="w-4 h-4 text-brass-400" />
                <span>Book a Private Campus Tour</span>
              </button>
              <button
                onClick={() => setInquiryModalOpen(true)}
                className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold border border-forest-900/30 text-forest-950 hover:bg-forest-900 hover:text-ivory-50 transition-all flex items-center justify-center gap-2"
              >
                <MessageSquare className="w-3.5 h-3.5 text-brass-600" />
                <span>Ask Admissions a Question</span>
              </button>
              <p className="text-[10px] text-center text-charcoal-500">
                Direct coordination with Head of Admissions • Track status in My Visits
              </p>
            </div>

            {/* Institutional Contacts */}
            <div className="space-y-3 pt-3 border-t border-ivory-200 text-xs">
              <h4 className="font-semibold text-charcoal-900 uppercase tracking-wider text-[10px]">
                Admissions Registry
              </h4>

              <div className="flex items-center gap-2.5 text-charcoal-700">
                <Phone className="w-4 h-4 text-forest-700 flex-shrink-0" />
                <span>{school.phone}</span>
              </div>

              <div className="flex items-center gap-2.5 text-charcoal-700">
                <Mail className="w-4 h-4 text-forest-700 flex-shrink-0" />
                <a href={`mailto:${school.email}`} className="hover:underline">
                  {school.email}
                </a>
              </div>

              {school.website && (
                <div className="flex items-center gap-2.5 text-charcoal-700">
                  <Globe className="w-4 h-4 text-forest-700 flex-shrink-0" />
                  <a
                    href={school.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline truncate"
                  >
                    {school.website.replace("https://", "")}
                  </a>
                </div>
              )}
            </div>

            {/* Trust check list */}
            <div className="bg-forest-50 rounded-2xl p-4 border border-forest-100 text-[11px] text-forest-950 space-y-2">
              <div className="flex items-center gap-2 font-semibold">
                <ShieldCheck className="w-4 h-4 text-forest-700" />
                <span>SchoolDekho Pakistan Verification Audit</span>
              </div>
              <ul className="space-y-1.5 text-charcoal-700 pl-6 list-disc">
                <li>PEIRA / Provincial Education Dept verified</li>
                <li>Cambridge / FBISE affiliation confirmed</li>
                <li>Rescue 1122 fire safety clearance on file</li>
                <li>Zero sponsored placement bias guarantee</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Related Schools Recommendations */}
      {relatedSchools && relatedSchools.length > 0 && (
        <section className="pt-16 border-t border-ivory-300">
          <div className="flex items-center justify-between mb-8">
            <div>
              <span className="text-xs uppercase tracking-wider font-semibold text-forest-800">
                Similar Institutions
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal-950 mt-1">
                Other Verified Campuses in {school.city}
              </h2>
            </div>
            <Link
              href={`/schools?city=${school.city}`}
              className="text-xs font-semibold text-forest-800 hover:text-forest-950 underline underline-offset-4"
            >
              Explore All in {school.city}
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {relatedSchools.map((item) => (
              <SchoolCard
                key={item.id}
                id={item.id}
                slug={item.slug}
                name={item.name}
                tagline={item.tagline}
                schoolType={item.schoolType}
                boardCurriculum={item.boardCurriculum}
                city={item.city}
                state={item.state}
                coverImage={item.coverImage}
                minAnnualFee={item.minAnnualFee}
                maxAnnualFee={item.maxAnnualFee}
                studentTeacherRatio={item.studentTeacherRatio}
                establishedYear={item.establishedYear}
                isFeatured={item.isFeatured}
                averageRating={item.averageRating}
                reviewCount={item.reviewCount}
              />
            ))}
          </div>
        </section>
      )}

      {/* Visit Booking Modal */}
      <VisitBookingModal
        schoolId={school.id}
        schoolName={school.name}
        city={school.city}
        isOpen={bookingModalOpen}
        onClose={() => setBookingModalOpen(false)}
      />

      {/* Direct Admissions Inquiry Modal */}
      <SchoolInquiryModal
        schoolId={school.id}
        schoolName={school.name}
        isOpen={inquiryModalOpen}
        onClose={() => setInquiryModalOpen(false)}
      />
    </div>
  );
}
