import React from "react";
import Link from "next/link";
import Image from "next/image";
import { getFeaturedSchools, getDistinctCities, getPublishedSchools } from "@/lib/repositories/schoolRepository";
import { HeroSearch } from "@/components/discovery/HeroSearch";
import { SchoolCard } from "@/components/discovery/SchoolCard";
import { ShieldCheck, Compass, CheckCircle2, ArrowRight, Building, Sparkles, Award, Eye, FileText, Calendar } from "lucide-react";

export const revalidate = 60; // ISR cache

export default async function HomePage() {
  const [featuredSchools, cities, allApproved] = await Promise.all([
    getFeaturedSchools(3),
    getDistinctCities(),
    getPublishedSchools(6),
  ]);

  return (
    <div className="space-y-16 sm:space-y-24">
      {/* 1. Hero Search Section */}
      <HeroSearch cities={cities} />

      {/* 2. Featured / Curated Selection */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 pb-4 border-b border-ivory-300">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-forest-800 mb-1">
              <Sparkles className="w-4 h-4 text-brass-600" />
              <span>Curated Dossiers</span>
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl font-bold text-charcoal-950">
              Featured Accredited Campuses
            </h2>
            <p className="text-sm text-charcoal-600 mt-1 max-w-xl">
              Institutions exhibiting verified statutory standing, exceptional faculty-to-student ratios, and proven holistic development frameworks.
            </p>
          </div>
          <Link
            href="/schools"
            className="inline-flex items-center gap-1 text-sm font-semibold text-forest-900 hover:text-forest-700 underline underline-offset-4 group"
          >
            <span>View All {allApproved.length} Verified Schools</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        {/* School Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {featuredSchools.map((school) => (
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
      </section>

      {/* 3. Editorial Value Narrative: Why SchoolDekho */}
      <section id="why-schooldekho" className="bg-ivory-50 border-y border-ivory-300 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Narrative */}
            <div className="lg:col-span-6 space-y-6">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-forest-100 text-forest-900">
                <Compass className="w-3.5 h-3.5 text-brass-600" />
                The SchoolDekho Standard
              </span>

              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-charcoal-950 leading-tight">
                Designed for discerning parents who refuse generic education aggregators.
              </h2>

              <p className="text-charcoal-700 text-sm sm:text-base leading-relaxed">
                Most directories are filled with unverified claims, sponsored banner ads, and obscured fee schedules. SchoolDekho was founded on an unapologetic premise: parents deserve verified institutional facts, clear financial disclosures, and direct access to admissions leadership.
              </p>

              <div className="space-y-4 pt-2">
                <div className="flex items-start gap-3.5">
                  <div className="w-8 h-8 rounded-lg bg-forest-900 text-brass-400 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-serif font-semibold text-charcoal-900 text-sm">
                      Mandatory Statutory Document Audit
                    </h4>
                    <p className="text-xs text-charcoal-600 mt-0.5 leading-relaxed">
                      Every published school must furnish verified affiliation orders, PEIRA / Provincial Education NOCs, and Rescue 1122 fire safety clearance before publication.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-8 h-8 rounded-lg bg-forest-900 text-brass-400 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-serif font-semibold text-charcoal-900 text-sm">
                      Transparent Itemized PKR Fee Schedules
                    </h4>
                    <p className="text-xs text-charcoal-600 mt-0.5 leading-relaxed">
                      No surprise levies. We mandate annual tuition in Pakistani Rupees, one-time admission charges, security deposits, and transport fees itemized upfront.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-8 h-8 rounded-lg bg-forest-900 text-brass-400 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-serif font-semibold text-charcoal-900 text-sm">
                      Bespoke Campus Tour Concierge
                    </h4>
                    <p className="text-xs text-charcoal-600 mt-0.5 leading-relaxed">
                      Request private weekday and weekend campus visits directly through institutional admissions heads.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Editorial Image Cluster */}
            <div className="lg:col-span-6 relative">
              <div className="relative aspect-[4/3] rounded-3xl overflow-hidden shadow-card border border-ivory-300">
                <Image
                  src="https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=1200&q=80"
                  alt="Students engaged in outdoor learning"
                  fill
                  className="object-cover"
                />
              </div>

              {/* Floating Stat Card */}
              <div className="absolute -bottom-6 -left-6 bg-ivory-50 p-5 rounded-2xl border border-ivory-300 shadow-dropdown max-w-xs hidden sm:block">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-forest-900 flex items-center justify-center text-ivory-50">
                    <Award className="w-5 h-5 text-brass-400" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-forest-900 uppercase tracking-wider">Independent</div>
                    <div className="text-sm font-semibold text-charcoal-900">Zero Sponsored Positions</div>
                  </div>
                </div>
                <p className="text-[11px] text-charcoal-600 mt-2">
                  School rankings and editorial placement cannot be bought. Quality of infrastructure and pedagogy alone dictate visibility.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Curricula Matrix Guide */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-semibold uppercase tracking-wider text-forest-800">
            Educational Pathways
          </span>
          <h2 className="font-serif text-3xl font-bold text-charcoal-950 mt-1">
            Choosing the Right Curriculum
          </h2>
          <p className="text-sm text-charcoal-600 mt-2">
            Each framework shapes how children reason, problem-solve, and navigate global opportunities.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="p-6 rounded-2xl bg-ivory-50 border border-ivory-300 hover:border-forest-700/40 transition-all shadow-subtle flex flex-col justify-between">
            <div>
              <span className="px-2.5 py-1 rounded text-xs font-bold bg-forest-100 text-forest-900 inline-block mb-3">
                IB World
              </span>
              <h3 className="font-serif font-bold text-lg text-charcoal-900">International Baccalaureate</h3>
              <p className="text-xs text-charcoal-600 mt-2 leading-relaxed">
                Inquiry-led learning, global-mindedness, Theory of Knowledge, and internal assessments. Ideal for families targeting international university admissions.
              </p>
            </div>
            <Link
              href="/schools?curriculum=IB"
              className="mt-6 text-xs font-semibold text-forest-800 hover:text-forest-950 inline-flex items-center gap-1"
            >
              Explore IB Campuses <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="p-6 rounded-2xl bg-ivory-50 border border-ivory-300 hover:border-forest-700/40 transition-all shadow-subtle flex flex-col justify-between">
            <div>
              <span className="px-2.5 py-1 rounded text-xs font-bold bg-forest-100 text-forest-900 inline-block mb-3">
                Cambridge
              </span>
              <h3 className="font-serif font-bold text-lg text-charcoal-900">IGCSE & A-Levels</h3>
              <p className="text-xs text-charcoal-600 mt-2 leading-relaxed">
                Structured academic depth, subject specialization, and globally benchmarked external examinations recognized across 160+ countries.
              </p>
            </div>
            <Link
              href="/schools?curriculum=CAMBRIDGE"
              className="mt-6 text-xs font-semibold text-forest-800 hover:text-forest-950 inline-flex items-center gap-1"
            >
              Explore Cambridge Schools <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="p-6 rounded-2xl bg-ivory-50 border border-ivory-300 hover:border-forest-700/40 transition-all shadow-subtle flex flex-col justify-between">
            <div>
              <span className="px-2.5 py-1 rounded text-xs font-bold bg-forest-100 text-forest-900 inline-block mb-3">
                FBISE
              </span>
              <h3 className="font-serif font-bold text-lg text-charcoal-900">Federal Board (SSC / HSSC)</h3>
              <p className="text-xs text-charcoal-600 mt-2 leading-relaxed">
                Pakistan’s premier national curriculum aligned with MDCAT, ECAT, and NUST/GIKI university entry pathways, pairing strong STEM foundations with standardized assessment.
              </p>
            </div>
            <Link
              href="/schools?curriculum=FBISE"
              className="mt-6 text-xs font-semibold text-forest-800 hover:text-forest-950 inline-flex items-center gap-1"
            >
              Explore FBISE Schools <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="p-6 rounded-2xl bg-ivory-50 border border-ivory-300 hover:border-forest-700/40 transition-all shadow-subtle flex flex-col justify-between">
            <div>
              <span className="px-2.5 py-1 rounded text-xs font-bold bg-forest-100 text-forest-900 inline-block mb-3">
                AKU-EB / Matric
              </span>
              <h3 className="font-serif font-bold text-lg text-charcoal-900">Aga Khan & Provincial Boards</h3>
              <p className="text-xs text-charcoal-600 mt-2 leading-relaxed">
                Concept-driven Pakistani Matriculation and Higher Secondary streams emphasizing analytical reasoning, bilingual fluency, and national university readiness.
              </p>
            </div>
            <Link
              href="/schools?curriculum=AKU_EB"
              className="mt-6 text-xs font-semibold text-forest-800 hover:text-forest-950 inline-flex items-center gap-1"
            >
              Explore AKU-EB & Matric <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* 5. Institutional Partner Invitation */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-12">
        <div className="bg-forest-950 rounded-3xl p-8 sm:p-14 text-ivory-50 relative overflow-hidden border border-forest-900">
          <div className="relative z-10 max-w-2xl space-y-4">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-brass-400">
              <Building className="w-4 h-4" />
              For School Leadership & Admissions Heads
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-ivory-50">
              Present your institution to families seeking authentic excellence.
            </h2>
            <p className="text-ivory-300 text-sm sm:text-base leading-relaxed">
              Join an audited network of schools committed to transparency. Complete our 4-step accreditation dossier to publish your academic profile and receive private visit appointments.
            </p>
            <div className="pt-4 flex flex-wrap items-center gap-4">
              <Link
                href="/school/register"
                className="px-6 py-3 rounded-xl text-xs sm:text-sm font-semibold bg-brass-400 text-charcoal-950 hover:bg-brass-300 transition-all shadow-subtle inline-flex items-center gap-2"
              >
                <span>Submit Institutional Dossier</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/school/application"
                className="px-5 py-3 rounded-xl text-xs sm:text-sm font-semibold border border-ivory-400/40 text-ivory-100 hover:bg-forest-900 transition-all"
              >
                Access Representative Portal
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
