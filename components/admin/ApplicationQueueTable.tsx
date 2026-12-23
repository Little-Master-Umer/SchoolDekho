"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ShieldCheck,
  Clock,
  AlertTriangle,
  XCircle,
  PauseCircle,
  Search,
  ArrowRight,
  FileText,
  User,
  Filter,
} from "lucide-react";
import { formatDate } from "@/lib/utils";
import type { ApplicationPortalSchool } from "@/lib/firebase/applicationPortalRepository";

interface ApplicationQueueTableProps {
  applications: ApplicationPortalSchool[];
}

export function ApplicationQueueTable({ applications }: ApplicationQueueTableProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const currentStatus = searchParams.get("status") || "ALL";
  const currentSearch = searchParams.get("search") || "";

  const [searchInput, setSearchInput] = useState(currentSearch);

  const setStatusFilter = (status: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (status === "ALL") {
      params.delete("status");
    } else {
      params.set("status", status);
    }
    router.push(`/admin/applications?${params.toString()}`);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams(searchParams.toString());
    if (searchInput.trim()) {
      params.set("search", searchInput.trim());
    } else {
      params.delete("search");
    }
    router.push(`/admin/applications?${params.toString()}`);
  };

  const tabs = [
    { id: "ALL", label: "All Dossiers" },
    { id: "UNDER_REVIEW", label: "Under Review" },
    { id: "SUBMITTED", label: "Submitted" },
    { id: "ACTION_REQUIRED", label: "Action Required" },
    { id: "APPROVED", label: "Approved (Public)" },
    { id: "REJECTED", label: "Rejected" },
    { id: "SUSPENDED", label: "Suspended" },
  ];

  return (
    <div className="space-y-6">
      {/* Search & Status Filters */}
      <div className="bg-ivory-50 rounded-2xl p-5 border border-ivory-300 shadow-subtle space-y-4">
        {/* Status Tabs */}
        <div className="flex flex-wrap gap-1.5 pb-2 border-b border-ivory-200">
          {tabs.map((tab) => {
            const isActive = currentStatus === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  isActive
                    ? "bg-forest-900 text-ivory-50 shadow-sm"
                    : "bg-ivory-100 text-charcoal-700 hover:bg-ivory-200"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Search Input Bar */}
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-3 w-4 h-4 text-forest-700" />
            <input
              type="text"
              placeholder="Search application by school name, city, curriculum, or email..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-ivory-100 border border-ivory-300 text-xs text-charcoal-900 focus:outline-none focus:border-forest-700"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-forest-900 text-ivory-50 hover:bg-forest-800 shadow-subtle transition-all"
          >
            Filter Queue
          </button>
        </form>
      </div>

      {/* Applications Table */}
      <div className="overflow-x-auto rounded-2xl border border-ivory-300 bg-ivory-50 shadow-subtle">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="bg-ivory-200/80 text-charcoal-700 font-semibold border-b border-ivory-300 uppercase tracking-wider text-[10px]">
              <th className="py-3.5 px-4">School Dossier</th>
              <th className="py-3.5 px-4">Curriculum & Format</th>
              <th className="py-3.5 px-4">Representative Contact</th>
              <th className="py-3.5 px-4">Statutory Evidence</th>
              <th className="py-3.5 px-4">Current Status</th>
              <th className="py-3.5 px-4 text-right">Review Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ivory-200">
            {applications.map((app) => {
              const rep = app.memberships[0]?.user;
              const docCount = app.documents?.length || 0;

              return (
                <tr key={app.id} className="hover:bg-ivory-100 transition-colors">
                  <td className="py-3.5 px-4">
                    <div className="font-serif font-bold text-charcoal-950 text-sm">
                      {app.name}
                    </div>
                    <div className="text-[11px] text-charcoal-500 mt-0.5">
                      {app.city}, {app.state} • Submitted {formatDate(app.createdAt)}
                    </div>
                  </td>

                  <td className="py-3.5 px-4">
                    <span className="font-semibold text-charcoal-800 block">
                      {app.boardCurriculum}
                    </span>
                    <span className="text-[11px] text-charcoal-500">
                      {app.schoolType.replace("_", " ")}
                    </span>
                  </td>

                  <td className="py-3.5 px-4">
                    {rep ? (
                      <div>
                        <span className="font-medium text-charcoal-900 block">{rep.name}</span>
                        <span className="text-[11px] text-charcoal-500 block">{rep.email}</span>
                      </div>
                    ) : (
                      <span className="text-charcoal-400">Institutional filing</span>
                    )}
                  </td>

                  <td className="py-3.5 px-4">
                    <span className="inline-flex items-center gap-1 font-semibold text-forest-900">
                      <FileText className="w-3.5 h-3.5 text-brass-600" />
                      {docCount} Vault Files
                    </span>
                  </td>

                  <td className="py-3.5 px-4">
                    {app.status === "APPROVED" && (
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-green-100 text-green-900 border border-green-200 inline-flex items-center gap-1">
                        <ShieldCheck className="w-3 h-3" /> Approved
                      </span>
                    )}
                    {app.status === "ACTION_REQUIRED" && (
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-200 inline-flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" /> Action Required
                      </span>
                    )}
                    {app.status === "REJECTED" && (
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-red-100 text-red-900 border border-red-200 inline-flex items-center gap-1">
                        <XCircle className="w-3 h-3" /> Rejected
                      </span>
                    )}
                    {app.status === "SUSPENDED" && (
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-gray-200 text-gray-800 border border-gray-300 inline-flex items-center gap-1">
                        <PauseCircle className="w-3 h-3" /> Suspended
                      </span>
                    )}
                    {(app.status === "SUBMITTED" || app.status === "UNDER_REVIEW") && (
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-forest-100 text-forest-900 border border-forest-200 inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {app.status.replace("_", " ")}
                      </span>
                    )}
                  </td>

                  <td className="py-3.5 px-4 text-right">
                    <Link
                      href={`/admin/applications/${app.id}?ownerUid=${encodeURIComponent(app.ownerUid)}`}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold bg-forest-900 text-ivory-50 hover:bg-forest-800 shadow-subtle transition-all"
                    >
                      <span>Audit Dossier</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {applications.length === 0 && (
          <div className="py-12 text-center text-xs text-charcoal-500">
            No institutional dossiers found matching the active status filter.
          </div>
        )}
      </div>
    </div>
  );
}
