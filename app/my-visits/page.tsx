import { ParentVisitsPortal } from "@/components/discovery/ParentVisitsPortal";
import { getPublishedSchools } from "@/lib/repositories/schoolRepository";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "My Visits, Inquiries & Shortlist — SchoolDekho Pakistan",
  description:
    "Track campus visit appointments, direct admissions inquiries, and saved schools.",
};

export default async function MyVisitsPage() {
  const allApprovedSchools = await getPublishedSchools(24);
  return <ParentVisitsPortal allApprovedSchools={allApprovedSchools} />;
}
