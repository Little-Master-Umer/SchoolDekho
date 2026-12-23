import React from "react";
import { searchPublishedSchools, getDistinctCities } from "@/lib/repositories/schoolRepository";
import { SchoolCatalog } from "@/components/discovery/SchoolCatalog";
import { SchoolSearchParams } from "@/lib/validation/school";

interface SchoolsPageProps {
  searchParams: {
    query?: string;
    city?: string;
    curriculum?: string | string[];
    schoolType?: string | string[];
    minFee?: string;
    maxFee?: string;
    grade?: string;
    sort?: "recommended" | "fee_asc" | "fee_desc" | "established";
  };
}

export const dynamic = "force-dynamic";

export default async function SchoolsPage({ searchParams }: SchoolsPageProps) {
  // Normalize parameters
  const curriculumArray = Array.isArray(searchParams.curriculum)
    ? searchParams.curriculum
    : searchParams.curriculum
    ? [searchParams.curriculum]
    : undefined;

  const schoolTypeArray = Array.isArray(searchParams.schoolType)
    ? searchParams.schoolType
    : searchParams.schoolType
    ? [searchParams.schoolType]
    : undefined;

  const filters: SchoolSearchParams = {
    query: searchParams.query,
    city: searchParams.city,
    curriculum: curriculumArray as any,
    schoolType: schoolTypeArray as any,
    minFee: searchParams.minFee ? Number(searchParams.minFee) : undefined,
    maxFee: searchParams.maxFee ? Number(searchParams.maxFee) : undefined,
    grade: searchParams.grade,
    sort: searchParams.sort || "recommended",
  };

  const [schools, cities] = await Promise.all([
    searchPublishedSchools(filters),
    getDistinctCities(),
  ]);

  return <SchoolCatalog initialSchools={schools} cities={cities} />;
}
