import React from "react";
import Link from "next/link";
import { Compass, ShieldCheck, Award, Heart, Mail, Phone, MapPin } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-forest-950 text-ivory-100 border-t border-forest-900/80 pt-16 pb-12 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-forest-900/60">
          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-forest-900 flex items-center justify-center border border-forest-800">
                <Compass className="w-5 h-5 text-brass-400" />
              </div>
              <span className="font-serif text-2xl font-bold tracking-tight text-ivory-50">
                School<span className="text-forest-400">Dekho</span>
              </span>
            </div>
            <p className="text-ivory-300 text-sm leading-relaxed max-w-sm">
              Pakistan’s premier school discovery and campus visit marketplace for discerning parents. Curating verified academic excellence, transparent PKR fee architectures, and bespoke campus tours.
            </p>
            <div className="flex items-center gap-4 pt-2 text-ivory-400 text-xs">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-brass-400" />
                PEIRA & Provincial NOC Audited
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Award className="w-4 h-4 text-brass-400" />
                No Sponsored Placements
              </span>
            </div>
          </div>

          {/* Curricula */}
          <div>
            <h4 className="font-serif text-sm font-semibold text-ivory-50 uppercase tracking-wider mb-4">
              Curricula
            </h4>
            <ul className="space-y-2.5 text-xs text-ivory-300">
              <li>
                <Link href="/schools?curriculum=CAMBRIDGE" className="hover:text-brass-300 transition-colors">
                  Cambridge (O & A Levels)
                </Link>
              </li>
              <li>
                <Link href="/schools?curriculum=IB" className="hover:text-brass-300 transition-colors">
                  International Baccalaureate (IB)
                </Link>
              </li>
              <li>
                <Link href="/schools?curriculum=FBISE" className="hover:text-brass-300 transition-colors">
                  Federal Board (FBISE)
                </Link>
              </li>
              <li>
                <Link href="/schools?curriculum=AKU_EB" className="hover:text-brass-300 transition-colors">
                  Aga Khan Board (AKU-EB)
                </Link>
              </li>
              <li>
                <Link href="/schools?schoolType=BOARDING" className="hover:text-brass-300 transition-colors">
                  Heritage Boarding Academies
                </Link>
              </li>
            </ul>
          </div>

          {/* Key Metros */}
          <div>
            <h4 className="font-serif text-sm font-semibold text-ivory-50 uppercase tracking-wider mb-4">
              Featured Cities
            </h4>
            <ul className="space-y-2.5 text-xs text-ivory-300">
              <li>
                <Link href="/schools?city=Lahore" className="hover:text-brass-300 transition-colors">
                  Lahore (Mall Road & DHA)
                </Link>
              </li>
              <li>
                <Link href="/schools?city=Karachi" className="hover:text-brass-300 transition-colors">
                  Karachi (Clifton & DHA)
                </Link>
              </li>
              <li>
                <Link href="/schools?city=Islamabad" className="hover:text-brass-300 transition-colors">
                  Islamabad (Capital Sectors)
                </Link>
              </li>
              <li>
                <Link href="/schools?city=Rawalpindi" className="hover:text-brass-300 transition-colors">
                  Rawalpindi Cantonment
                </Link>
              </li>
              <li>
                <Link href="/schools" className="hover:text-brass-300 transition-colors">
                  All Pakistan Campuses
                </Link>
              </li>
            </ul>
          </div>

          {/* Institutional Portal */}
          <div>
            <h4 className="font-serif text-sm font-semibold text-ivory-50 uppercase tracking-wider mb-4">
              Institutions
            </h4>
            <ul className="space-y-2.5 text-xs text-ivory-300">
              <li>
                <Link href="/school/register" className="hover:text-brass-300 transition-colors font-medium text-brass-300">
                  Apply for Institutional Listing
                </Link>
              </li>
              <li>
                <Link href="/school/application" className="hover:text-brass-300 transition-colors">
                  Representative Portal
                </Link>
              </li>
              <li>
                <Link href="/school/appointments" className="hover:text-brass-300 transition-colors">
                  School Visits & Reviews Panel
                </Link>
              </li>
              <li>
                <Link href="/admin/applications" className="hover:text-brass-300 transition-colors">
                  Platform Verification Queue
                </Link>
              </li>
              <li>
                <Link href="/admin/reviews" className="hover:text-brass-300 transition-colors">
                  Review & Spam Moderation
                </Link>
              </li>
              <li>
                <Link href="/my-visits" className="hover:text-brass-300 transition-colors">
                  Parent Visits & Shortlist
                </Link>
              </li>
              <li>
                <Link href="/compare" className="hover:text-brass-300 transition-colors">
                  Compare Schools
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-ivory-400">
          <p>© {new Date().getFullYear()} SchoolDekho Pakistan Marketplace. Designed for parents seeking verified excellence.</p>
          <div className="flex items-center gap-6">
            <span>Statutory Compliance Audited</span>
            <span>Zero Decorative Ads</span>
            <span>Private Document Vault</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
