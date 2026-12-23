import React from "react";
import { notFound } from "next/navigation";
import { getApplicationDossierById } from "@/lib/repositories/adminRepository";
import { ApplicationDossierView } from "@/components/admin/ApplicationDossierView";

interface ApplicationDetailPageProps {
  params: {
    id: string;
  };
}

export const dynamic = "force-dynamic";

export default async function ApplicationDetailPage({ params }: ApplicationDetailPageProps) {
  const application = await getApplicationDossierById(params.id);

  if (!application) {
    notFound();
  }

  return <ApplicationDossierView application={application} />;
}
