import React from "react";
import { DEMO_USERS } from "@/lib/auth/demo-auth";
import { getSchoolRepresentativeDashboardData } from "@/lib/repositories/appointmentRepository";
import { getReviewsForSchoolRepresentative } from "@/lib/repositories/reviewRepository";
import { SchoolAppointmentsPanel } from "@/components/application/SchoolAppointmentsPanel";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "School Appointments & Parent Reviews Panel — SchoolDekho Pakistan",
  description: "Manage campus visit requests, parent inquiries, and official replies to parent reviews.",
};

interface SchoolAppointmentsPageProps {
  searchParams: {
    schoolId?: string;
  };
}

export default async function SchoolAppointmentsPage({
  searchParams,
}: SchoolAppointmentsPageProps) {
  const rep = DEMO_USERS.SCHOOL_REPRESENTATIVE;

  const [dashboardData, reviews] = await Promise.all([
    getSchoolRepresentativeDashboardData(rep.id, searchParams.schoolId),
    getReviewsForSchoolRepresentative(rep.id, searchParams.schoolId),
  ]);

  return (
    <SchoolAppointmentsPanel
      repName={rep.name}
      repUserId={rep.id}
      schools={dashboardData.schools}
      selectedSchoolId={searchParams.schoolId}
      appointments={dashboardData.appointments}
      inquiries={dashboardData.inquiries}
      reviews={reviews}
      metrics={dashboardData.metrics}
    />
  );
}
