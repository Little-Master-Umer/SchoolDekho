import React from "react";
import { DEMO_USERS } from "@/lib/auth/demo-auth";
import { getPublishedSchools } from "@/lib/repositories/schoolRepository";
import {
  getAppointmentsForParent,
  getInquiriesForParent,
} from "@/lib/repositories/appointmentRepository";
import { ParentHubView } from "@/components/discovery/ParentHubView";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "My Visits, Inquiries & Shortlist — SchoolDekho Pakistan",
  description: "Track campus visit appointments, direct admissions inquiries, and saved schools.",
};

export default async function MyVisitsPage() {
  const parentId = DEMO_USERS.PARENT.id;
  const [appointments, inquiries, allApprovedSchools] = await Promise.all([
    getAppointmentsForParent(parentId),
    getInquiriesForParent(parentId),
    getPublishedSchools(24),
  ]);

  return (
    <ParentHubView
      appointments={appointments}
      inquiries={inquiries}
      allApprovedSchools={allApprovedSchools}
    />
  );
}
