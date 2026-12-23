import prisma from "@/lib/prisma";
import { AdminReviewDecisionInput } from "@/lib/validation/school";

export async function getApplicationMetrics() {
  const [total, submitted, underReview, actionRequired, approved, rejected, suspended] = await Promise.all([
    prisma.school.count(),
    prisma.school.count({ where: { status: "SUBMITTED" } }),
    prisma.school.count({ where: { status: "UNDER_REVIEW" } }),
    prisma.school.count({ where: { status: "ACTION_REQUIRED" } }),
    prisma.school.count({ where: { status: "APPROVED" } }),
    prisma.school.count({ where: { status: "REJECTED" } }),
    prisma.school.count({ where: { status: "SUSPENDED" } }),
  ]);

  return {
    total,
    submitted,
    underReview,
    actionRequired,
    approved,
    rejected,
    suspended,
    pendingActionCount: submitted + underReview + actionRequired,
  };
}

export async function getApplicationsForReview(filterStatus?: string, search?: string) {
  const where: any = {};

  if (filterStatus && filterStatus !== "ALL") {
    where.status = filterStatus;
  }

  if (search && search.trim() !== "") {
    const q = search.trim();
    where.OR = [
      { name: { contains: q } },
      { city: { contains: q } },
      { email: { contains: q } },
      { boardCurriculum: { contains: q } },
    ];
  }

  return await prisma.school.findMany({
    where,
    include: {
      documents: {
        select: {
          id: true,
          documentType: true,
          verificationStatus: true,
        },
      },
      memberships: {
        include: {
          user: {
            select: {
              name: true,
              email: true,
              phone: true,
            },
          },
        },
      },
      reviews: {
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });
}

export async function getApplicationDossierById(id: string) {
  return await prisma.school.findUnique({
    where: { id },
    include: {
      campus: true,
      documents: true,
      fees: true,
      facilities: true,
      gradeOfferings: true,
      images: true,
      memberships: {
        include: {
          user: true,
        },
      },
      reviews: {
        orderBy: { createdAt: "desc" },
        include: {
          reviewer: {
            select: {
              id: true,
              name: true,
              email: true,
              designation: true,
            },
          },
        },
      },
      statusHistory: {
        orderBy: { createdAt: "desc" },
        include: {
          changedBy: {
            select: {
              id: true,
              name: true,
              role: true,
            },
          },
        },
      },
    },
  });
}

export async function executeApplicationReviewDecision(
  input: AdminReviewDecisionInput,
  reviewerId: string
) {
  const currentSchool = await prisma.school.findUnique({
    where: { id: input.schoolId },
    select: { status: true, name: true },
  });

  if (!currentSchool) {
    throw new Error("Application not found");
  }

  const fromStatus = currentSchool.status;
  const toStatus = input.decision;

  return await prisma.$transaction(async (tx) => {
    // 1. Update School status
    const updatedSchool = await tx.school.update({
      where: { id: input.schoolId },
      data: {
        status: toStatus,
      },
    });

    // 2. Create formal VerificationReview entry
    await tx.verificationReview.create({
      data: {
        schoolId: input.schoolId,
        reviewerId,
        decision: input.decision,
        reason: input.reason || null,
        internalNotes: input.internalNotes || null,
      },
    });

    // 3. Create auditable ApplicationStatusHistory entry
    await tx.applicationStatusHistory.create({
      data: {
        schoolId: input.schoolId,
        fromStatus,
        toStatus,
        changedByUserId: reviewerId,
        reason: input.reason || `Status updated from ${fromStatus} to ${toStatus}`,
      },
    });

    return updatedSchool;
  });
}

export async function updateDocumentVerificationStatus(
  documentId: string,
  verificationStatus: "VERIFIED" | "REJECTED" | "PENDING",
  rejectionReason?: string
) {
  return await prisma.schoolDocument.update({
    where: { id: documentId },
    data: {
      verificationStatus,
      rejectionReason: verificationStatus === "REJECTED" ? rejectionReason || "Document deficiency noted" : null,
    },
  });
}
