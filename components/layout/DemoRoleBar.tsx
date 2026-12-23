"use client";

import React from "react";
import Link from "next/link";
import { useDemoAuth } from "./DemoRoleContext";
import { UserRole } from "@/lib/auth/demo-auth";
import { ShieldCheck, School, Users, ArrowUpRight } from "lucide-react";

export function DemoRoleBar() {
  const { currentUser, setRole } = useDemoAuth();

  const roles: { role: UserRole; label: string; icon: React.ReactNode }[] = [
    {
      role: "PARENT",
      label: "Parent Persona",
      icon: <Users className="w-3.5 h-3.5 text-forest-700" />,
    },
    {
      role: "SCHOOL_REPRESENTATIVE",
      label: "School Representative",
      icon: <School className="w-3.5 h-3.5 text-brass-700" />,
    },
    {
      role: "PLATFORM_ADMIN",
      label: "Verification Officer (Admin)",
      icon: <ShieldCheck className="w-3.5 h-3.5 text-forest-800" />,
    },
  ];

  return (
    <aside aria-label="Demo Persona Switcher" className="bg-forest-950 text-ivory-100 text-xs py-1.5 px-4 border-b border-forest-800/60 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider bg-brass-400 text-charcoal-900">
            DEMO MODE
          </span>
          <span className="text-ivory-300 hidden sm:inline">
            Active Persona: <strong className="text-ivory-100 font-medium">{currentUser.name}</strong> ({currentUser.designation})
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <span className="text-ivory-400 text-[11px] hidden md:inline">Switch Persona:</span>
          {roles.map((item) => {
            const isActive = currentUser.role === item.role;
            return (
              <button
                key={item.role}
                onClick={() => setRole(item.role)}
                className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-medium transition-all ${
                  isActive
                    ? "bg-forest-700 text-ivory-50 shadow-sm border border-forest-500"
                    : "text-ivory-300 hover:text-white hover:bg-forest-900/80"
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}

          <div className="h-3 w-px bg-forest-800 hidden sm:block" />

          {currentUser.role === "PARENT" && (
            <Link
              href="/my-visits"
              className="inline-flex items-center gap-1 text-[11px] text-brass-300 hover:text-brass-200 underline underline-offset-2 ml-1"
            >
              My Visits & Shortlist <ArrowUpRight className="w-3 h-3" />
            </Link>
          )}

          {currentUser.role === "PLATFORM_ADMIN" && (
            <div className="flex items-center gap-2 ml-1">
              <Link
                href="/admin/applications"
                className="inline-flex items-center gap-1 text-[11px] text-brass-300 hover:text-brass-200 underline underline-offset-2"
              >
                Applications <ArrowUpRight className="w-3 h-3" />
              </Link>
              <Link
                href="/admin/reviews"
                className="inline-flex items-center gap-1 text-[11px] text-brass-300 hover:text-brass-200 underline underline-offset-2"
              >
                Review & Spam Moderation <ArrowUpRight className="w-3 h-3" />
              </Link>
            </div>
          )}

          {currentUser.role === "SCHOOL_REPRESENTATIVE" && (
            <div className="flex items-center gap-2 ml-1">
              <Link
                href="/school/application"
                className="inline-flex items-center gap-1 text-[11px] text-brass-300 hover:text-brass-200 underline underline-offset-2"
              >
                Application <ArrowUpRight className="w-3 h-3" />
              </Link>
              <Link
                href="/school/appointments"
                className="inline-flex items-center gap-1 text-[11px] text-brass-300 hover:text-brass-200 underline underline-offset-2"
              >
                Appointments & Reviews <ArrowUpRight className="w-3 h-3" />
              </Link>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
