import { AdminReviewsPortal } from "@/components/admin/AdminReviewsPortal";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Review & Spam Moderation Portal — SchoolDekho Admin",
  description:
    "Inspect flagged parent reviews, auto-blocked spam submissions, and moderate community feedback.",
};

interface AdminReviewsPageProps {
  searchParams: {
    status?: string;
    search?: string;
  };
}

export default function AdminReviewsPage({
  searchParams,
}: AdminReviewsPageProps) {
  return (
    <AdminReviewsPortal
      status={searchParams.status}
      search={searchParams.search}
    />
  );
}
