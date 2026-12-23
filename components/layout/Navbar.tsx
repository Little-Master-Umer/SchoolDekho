"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Compass,
  Menu,
  X,
  ShieldCheck,
  Heart,
  Sparkles,
  Building2,
  GitCompare,
  CalendarCheck,
  ShieldAlert,
} from "lucide-react";
import { useDemoAuth } from "./DemoRoleContext";

export function Navbar() {
  const pathname = usePathname();
  const { currentUser, favorites, compareIds } = useDemoAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { href: "/schools", label: "Explore Schools" },
    { href: "/schools?curriculum=CAMBRIDGE", label: "Cambridge" },
    { href: "/schools?curriculum=IB", label: "IB World" },
    { href: "/schools?curriculum=FBISE", label: "FBISE" },
    { href: "/compare", label: `Compare${compareIds.length > 0 ? ` (${compareIds.length})` : ""}` },
  ];

  return (
    <header className="bg-ivory-50/95 backdrop-blur-md border-b border-ivory-300 sticky top-[29px] z-40 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-forest-900 flex items-center justify-center text-ivory-100 shadow-sm transition-transform group-hover:scale-105 border border-forest-800">
              <Compass className="w-5 h-5 text-brass-400" />
            </div>
            <div className="flex flex-col">
              <span className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-forest-950">
                School<span className="text-forest-700">Dekho</span>
              </span>
              <span className="text-[10px] uppercase tracking-widest text-charcoal-500 font-medium -mt-1">
                Verified Discovery & Visits • Pakistan
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => {
              const isActive = pathname === link.href.split("?")[0] && !link.href.includes("?");
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`text-sm font-medium transition-colors ${
                    isActive
                      ? "text-forest-900 border-b-2 border-forest-900 pb-1"
                      : "text-charcoal-700 hover:text-forest-900"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Action Cluster */}
          <div className="hidden sm:flex items-center gap-2.5">
            <Link
              href="/compare"
              className="p-2 text-charcoal-600 hover:text-forest-900 hover:bg-ivory-200 rounded-full transition-colors relative"
              title="Compare Schools Side-by-Side"
            >
              <GitCompare className="w-5 h-5" />
              {compareIds.length > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-forest-800 text-ivory-50 text-[10px] font-bold rounded-full flex items-center justify-center">
                  {compareIds.length}
                </span>
              )}
            </Link>

            <Link
              href="/my-visits"
              className="p-2 text-charcoal-600 hover:text-forest-900 hover:bg-ivory-200 rounded-full transition-colors relative"
              title="Saved Schools & Campus Visits"
            >
              <Heart className="w-5 h-5" />
              {favorites.length > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-brass-500 text-ivory-50 text-[10px] font-bold rounded-full flex items-center justify-center">
                  {favorites.length}
                </span>
              )}
            </Link>

            {currentUser.role === "PLATFORM_ADMIN" ? (
              <div className="flex items-center gap-2">
                <Link
                  href="/admin/applications"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-forest-900 text-ivory-50 hover:bg-forest-800 shadow-sm transition-all"
                >
                  <ShieldCheck className="w-4 h-4 text-brass-400" />
                  <span>Applications</span>
                </Link>
                <Link
                  href="/admin/reviews"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-forest-900/30 text-forest-950 hover:bg-forest-900 hover:text-ivory-50 transition-all"
                >
                  <ShieldAlert className="w-4 h-4 text-brass-600" />
                  <span>Reviews & Spam</span>
                </Link>
                <Link
                  href="/admin/firebase-publish"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-forest-900/30 text-forest-950 hover:bg-forest-900 hover:text-ivory-50 transition-all"
                >
                  <Building2 className="w-4 h-4 text-brass-600" />
                  <span>Publish Schools</span>
                </Link>
              </div>
            ) : currentUser.role === "SCHOOL_REPRESENTATIVE" ? (
              <div className="flex items-center gap-2">
                <Link
                  href="/school/appointments"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-forest-900 text-ivory-50 hover:bg-forest-800 shadow-sm transition-all"
                >
                  <CalendarCheck className="w-4 h-4 text-brass-400" />
                  <span>Visits Panel</span>
                </Link>
                <Link
                  href="/school/application"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-forest-900/30 text-forest-950 hover:bg-forest-900 hover:text-ivory-50 transition-all"
                >
                  <Building2 className="w-4 h-4 text-brass-600" />
                  <span>Portal</span>
                </Link>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/my-visits"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-forest-900 text-ivory-50 hover:bg-forest-800 transition-all shadow-subtle"
                >
                  <CalendarCheck className="w-3.5 h-3.5 text-brass-400" />
                  <span>My Visits</span>
                </Link>
                <Link
                  href="/school/register"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-forest-900/30 text-forest-950 hover:bg-forest-900 hover:text-ivory-50 transition-all shadow-subtle"
                >
                  <Sparkles className="w-3.5 h-3.5 text-brass-600" />
                  <span>List School</span>
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden items-center gap-2">
            <Link
              href="/my-visits"
              className="p-2 text-charcoal-600 hover:text-forest-900 relative"
            >
              <Heart className="w-5 h-5" />
              {favorites.length > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-brass-500 text-ivory-50 text-[10px] font-bold rounded-full flex items-center justify-center">
                  {favorites.length}
                </span>
              )}
            </Link>

            <button
              aria-label="Toggle navigation menu"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-charcoal-700 hover:text-forest-900 rounded-lg"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Panel */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-ivory-300 bg-ivory-50 px-4 pt-3 pb-6 space-y-3">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm font-medium text-charcoal-800 hover:text-forest-900"
            >
              {link.label}
            </Link>
          ))}
          <div className="pt-3 border-t border-ivory-300 flex flex-col gap-2">
            <Link
              href="/my-visits"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full text-center py-2.5 rounded-xl text-xs font-semibold bg-forest-900 text-ivory-50"
            >
              My Visits & Shortlist
            </Link>
            <Link
              href="/school/appointments"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full text-center py-2 rounded-xl text-xs font-semibold border border-forest-800 text-forest-900"
            >
              School Visits Panel
            </Link>
            <Link
              href="/admin/reviews"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full text-center py-2 rounded-xl text-xs font-semibold border border-ivory-300 text-charcoal-800"
            >
              Admin Review Moderation
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
