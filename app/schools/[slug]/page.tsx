import React from "react";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import { getPublishedSchoolBySlug, getRelatedSchools } from "@/lib/repositories/schoolRepository";
import { getApprovedReviewsForSchool } from "@/lib/repositories/reviewRepository";
import { SchoolProfileView } from "@/components/profile/SchoolProfileView";

interface SchoolPageProps {
  params: {
    slug: string;
  };
}

export async function generateMetadata({ params }: SchoolPageProps): Promise<Metadata> {
  const school = await getPublishedSchoolBySlug(params.slug);

  if (!school) {
    return {
      title: "School Not Found — SchoolDekho",
    };
  }

  return {
    title: `${school.name} (${school.city}) — Verified Campus Dossier | SchoolDekho`,
    description: school.tagline || school.description.slice(0, 160),
  };
}

export const dynamic = "force-dynamic";

export default async function SchoolDetailPage({ params }: SchoolPageProps) {
  const school = await getPublishedSchoolBySlug(params.slug);

  if (!school) {
    notFound();
  }

  const [relatedSchools, reviewsData] = await Promise.all([
    getRelatedSchools(school.id, school.city, school.boardCurriculum, 3),
    getApprovedReviewsForSchool(school.id),
  ]);

  return (
    <SchoolProfileView
      school={school}
      relatedSchools={relatedSchools}
      reviews={reviewsData.reviews}
      reviewSummary={reviewsData.summary}
    />
  );
}
