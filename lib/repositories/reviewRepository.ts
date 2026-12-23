import prisma from "@/lib/prisma";
import {
  CreateSchoolReviewInput,
  FlagReviewInput,
  ModerateReviewInput,
} from "@/lib/validation/school";
import { analyzeReviewForSpam } from "@/lib/services/spamGuard";

export interface SchoolReviewSummary {
  averageRating: number;
  totalReviews: number;
  distribution: Record<1 | 2 | 3 | 4 | 5, number>;
}

export async function getApprovedReviewsForSchool(schoolId: string) {
  const reviews = await prisma.schoolReview.findMany({
    where: {
      schoolId,
      status: "APPROVED",
    },
    orderBy: [
      { isVerifiedParent: "desc" },
      { helpfulCount: "desc" },
      { createdAt: "desc" },
    ],
  });

  const distribution: Record<1 | 2 | 3 | 4 | 5, number> = {
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
  };

  let sum = 0;
  for (const r of reviews) {
    const clamped = Math.min(5, Math.max(1, r.rating)) as 1 | 2 | 3 | 4 | 5;
    distribution[clamped] += 1;
    sum += r.rating;
  }

  const totalReviews = reviews.length;
  const averageRating = totalReviews > 0 ? Number((sum / totalReviews).toFixed(1)) : 0;

  return {
    reviews,
    summary: {
      averageRating,
      totalReviews,
      distribution,
    } satisfies SchoolReviewSummary,
  };
}

export async function createParentReview(
  input: CreateSchoolReviewInput,
  authorUserId?: string,
  isVerifiedParent = false
) {
  // Check for duplicate review content on the same school
  const duplicate = await prisma.schoolReview.findFirst({
    where: {
      schoolId: input.schoolId,
      comment: input.comment.trim(),
    },
    select: { id: true },
  });

  const analysis = analyzeReviewForSpam(input.title, input.comment, input.authorName);
  const signals = [...analysis.signals];
  let spamScore = analysis.spamScore;
  let status = analysis.recommendedStatus;

  if (duplicate) {
    spamScore = Math.min(100, spamScore + 65);
    signals.push("Duplicate review text detected");
    status = spamScore >= 70 ? "SPAM" : "FLAGGED";
  }

  const isAutoFlagged = status === "SPAM" || status === "FLAGGED";

  return await prisma.$transaction(async (tx) => {
    const review = await tx.schoolReview.create({
      data: {
        schoolId: input.schoolId,
        authorUserId: authorUserId || null,
        authorName: input.authorName.trim(),
        authorRelation: input.authorRelation,
        childGrade: input.childGrade?.trim() || null,
        rating: input.rating,
        title: input.title.trim(),
        comment: input.comment.trim(),
        status,
        isVerifiedParent: status === "APPROVED" ? isVerifiedParent : false,
        spamScore,
        spamReasons: signals.length > 0 ? signals.join(", ") : null,
        flagCount: isAutoFlagged ? 1 : 0,
      },
    });

    if (isAutoFlagged) {
      await tx.reviewFlag.create({
        data: {
          reviewId: review.id,
          reporterName: "Automated Spam Guard",
          reason: status === "SPAM" ? "SPAM" : "INACCURATE",
          details: signals.join("; ") || "Automated policy risk threshold exceeded",
        },
      });
    }

    return {
      review,
      analysis: {
        spamScore,
        signals,
        status,
        isBlocked: status !== "APPROVED",
      },
    };
  });
}

export async function incrementReviewHelpful(reviewId: string) {
  return await prisma.schoolReview.update({
    where: { id: reviewId },
    data: {
      helpfulCount: { increment: 1 },
    },
  });
}

export async function flagReviewByUser(
  input: FlagReviewInput,
  reportedByUserId?: string,
  reporterName?: string
) {
  return await prisma.$transaction(async (tx) => {
    const existing = await tx.schoolReview.findUnique({
      where: { id: input.reviewId },
      select: { id: true, flagCount: true, status: true, spamReasons: true },
    });

    if (!existing) {
      throw new Error("Review not found");
    }

    await tx.reviewFlag.create({
      data: {
        reviewId: input.reviewId,
        reportedByUserId: reportedByUserId || null,
        reporterName: reporterName || "Community Reader",
        reason: input.reason,
        details: input.details?.trim() || null,
      },
    });

    const nextFlagCount = existing.flagCount + 1;
    // Automatically quarantine review into FLAGGED queue once community reports reach 2+
    // or immediately if reported as SPAM/ADVERTISING while already having reports
    const shouldQuarantine =
      existing.status === "APPROVED" &&
      (nextFlagCount >= 2 || input.reason === "SPAM" || input.reason === "ADVERTISING");

    const nextReason = existing.spamReasons
      ? `${existing.spamReasons}, Community flagged (${input.reason})`
      : `Community flagged (${input.reason})`;

    const updated = await tx.schoolReview.update({
      where: { id: input.reviewId },
      data: {
        flagCount: nextFlagCount,
        status: shouldQuarantine ? "FLAGGED" : existing.status,
        spamReasons: nextReason,
      },
    });

    return {
      review: updated,
      quarantined: shouldQuarantine,
    };
  });
}

export async function getReviewModerationMetrics() {
  const [total, pending, flagged, spam, approved, rejected] = await Promise.all([
    prisma.schoolReview.count(),
    prisma.schoolReview.count({ where: { status: "PENDING" } }),
    prisma.schoolReview.count({ where: { status: "FLAGGED" } }),
    prisma.schoolReview.count({ where: { status: "SPAM" } }),
    prisma.schoolReview.count({ where: { status: "APPROVED" } }),
    prisma.schoolReview.count({ where: { status: "REJECTED" } }),
  ]);

  return {
    total,
    pending,
    flagged,
    spam,
    approved,
    rejected,
    attentionCount: pending + flagged + spam,
  };
}

export async function getReviewsForModeration(filterStatus?: string, search?: string) {
  const where: any = {};

  if (filterStatus && filterStatus !== "ALL") {
    where.status = filterStatus;
  }

  if (search && search.trim() !== "") {
    const q = search.trim();
    where.OR = [
      { authorName: { contains: q } },
      { title: { contains: q } },
      { comment: { contains: q } },
      { spamReasons: { contains: q } },
      { school: { name: { contains: q } } },
    ];
  }

  return await prisma.schoolReview.findMany({
    where,
    include: {
      school: {
        select: {
          id: true,
          name: true,
          slug: true,
          city: true,
        },
      },
      flags: {
        orderBy: { createdAt: "desc" },
      },
      moderatedBy: {
        select: {
          id: true,
          name: true,
        },
      },
    },
    orderBy: [
      { flagCount: "desc" },
      { spamScore: "desc" },
      { createdAt: "desc" },
    ],
  });
}

export async function moderateReviewDecision(
  input: ModerateReviewInput,
  adminUserId: string
) {
  return await prisma.$transaction(async (tx) => {
    const updated = await tx.schoolReview.update({
      where: { id: input.reviewId },
      data: {
        status: input.action,
        moderationNotes: input.moderationNotes?.trim() || null,
        moderatedByUserId: adminUserId,
        moderatedAt: new Date(),
        ...(input.action === "APPROVED" ? { isVerifiedParent: true } : {}),
      },
      include: {
        school: {
          select: { slug: true },
        },
      },
    });

    if (input.resolveFlags) {
      await tx.reviewFlag.updateMany({
        where: { reviewId: input.reviewId },
        data: { resolved: true },
      });
    }

    return updated;
  });
}

export async function replyToSchoolReview(
  reviewId: string,
  schoolReply: string,
  repUserId: string
) {
  const review = await prisma.schoolReview.findUnique({
    where: { id: reviewId },
    include: {
      school: {
        select: {
          id: true,
          slug: true,
          memberships: {
            where: { userId: repUserId },
            select: { id: true },
          },
        },
      },
    },
  });

  if (!review) {
    throw new Error("Review not found");
  }

  if (review.school.memberships.length === 0) {
    throw new Error("Unauthorized: you do not represent this institution");
  }

  return await prisma.schoolReview.update({
    where: { id: reviewId },
    data: {
      schoolReply: schoolReply.trim(),
      schoolRepliedAt: new Date(),
    },
    include: {
      school: {
        select: { slug: true },
      },
    },
  });
}

export async function getReviewsForSchoolRepresentative(repUserId: string, schoolId?: string) {
  const memberships = await prisma.schoolMembership.findMany({
    where: { userId: repUserId },
    select: { schoolId: true },
  });

  const schoolIds = memberships.map((m) => m.schoolId);
  if (schoolIds.length === 0) return [];

  const targetIds = schoolId && schoolIds.includes(schoolId) ? [schoolId] : schoolIds;

  return await prisma.schoolReview.findMany({
    where: {
      schoolId: { in: targetIds },
      status: "APPROVED",
    },
    include: {
      school: {
        select: { id: true, name: true, slug: true, city: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });
}
