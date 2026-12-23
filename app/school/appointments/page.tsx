import { SchoolAppointmentsPortal } from "@/components/application/SchoolAppointmentsPortal";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "School Appointments & Parent Reviews Panel — SchoolDekho Pakistan",
  description:
    "Manage campus visit requests, parent inquiries, and official replies to parent reviews.",
};

interface SchoolAppointmentsPageProps {
  searchParams: {
    schoolId?: string;
  };
}

export default function SchoolAppointmentsPage({
  searchParams,
}: SchoolAppointmentsPageProps) {
  return <SchoolAppointmentsPortal selectedSchoolId={searchParams.schoolId} />;
}
