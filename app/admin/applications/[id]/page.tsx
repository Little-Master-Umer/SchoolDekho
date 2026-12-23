import { AdminApplicationDossierPortal } from "@/components/admin/AdminApplicationDossierPortal";

interface ApplicationDetailPageProps {
  params: { id: string };
  searchParams: { ownerUid?: string };
}

export const dynamic = "force-dynamic";

export default function ApplicationDetailPage({
  params,
  searchParams,
}: ApplicationDetailPageProps) {
  return (
    <AdminApplicationDossierPortal
      schoolId={params.id}
      ownerUid={searchParams.ownerUid}
    />
  );
}
