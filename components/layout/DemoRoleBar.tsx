"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useDemoAuth } from "./DemoRoleContext";

export function DemoRoleBar() {
  const {
    currentUser,
    isLoading,
    authError,
    signIn,
    signOutUser,
  } = useDemoAuth();

  return (
    <aside
      aria-label="Firebase account"
      className="bg-forest-950 text-ivory-100 text-xs py-1.5 px-4 border-b border-forest-800/60 sticky top-0 z-50"
    >
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          {currentUser.id ? (
            <span className="text-ivory-300">
              Signed in as{" "}
              <strong className="text-ivory-100 font-medium">
                {currentUser.name}
              </strong>{" "}
              ({currentUser.role.replaceAll("_", " ").toLowerCase()})
            </span>
          ) : (
            <span className="text-ivory-300">
              Browse verified schools or sign in with Google to use your account.
            </span>
          )}
          {authError && (
            <span className="ml-2 text-amber-300" role="status">
              {authError}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {currentUser.id && currentUser.role === "PARENT" && (
            <Link
              href="/my-visits"
              className="inline-flex items-center gap-1 text-[11px] text-brass-300 hover:text-brass-200 underline underline-offset-2"
            >
              My Visits & Shortlist <ArrowUpRight className="w-3 h-3" />
            </Link>
          )}

          {currentUser.id && currentUser.role === "PLATFORM_ADMIN" && (
            <>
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
                Review moderation <ArrowUpRight className="w-3 h-3" />
              </Link>
            </>
          )}

          {currentUser.id && currentUser.role === "SCHOOL_REPRESENTATIVE" && (
            <>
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
                Visit desk <ArrowUpRight className="w-3 h-3" />
              </Link>
            </>
          )}

          {currentUser.id ? (
            <button
              type="button"
              onClick={() => void signOutUser()}
              className="inline-flex items-center gap-1 text-[11px] text-ivory-300 hover:text-white"
            >
              Sign out
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void signIn()}
              disabled={isLoading || Boolean(authError?.startsWith("Firebase is not configured"))}
              className="inline-flex items-center gap-1 text-[11px] text-brass-300 hover:text-brass-200 disabled:opacity-50"
            >
              Sign in with Google
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
