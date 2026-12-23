import { AdminApplicationsPortal } from "@/components/admin/AdminApplicationsPortal";

interface AdminApplicationsPageProps {
  searchParams: {
    status?: string;
    search?: string;
  };
}

export const dynamic = "force-dynamic";

export default function AdminApplicationsPage({
  searchParams,
}: AdminApplicationsPageProps) {
  return <AdminApplicationsPortal searchParams={searchParams} />;
}
