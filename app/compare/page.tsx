import React from "react";
import { getSchoolsForComparison } from "@/lib/repositories/schoolRepository";
import { CompareView } from "@/components/discovery/CompareView";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Compare Schools Side-by-Side — SchoolDekho Pakistan",
  description: "Compare verified Pakistani schools side-by-side on PKR fee schedules, ratios, curricula, and parent ratings.",
};

export default async function ComparePage() {
  const schools = await getSchoolsForComparison();
  return <CompareView allSchools={schools} />;
}
