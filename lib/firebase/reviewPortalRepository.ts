import {
  collection,
  collectionGroup,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
  type DocumentData,
  type DocumentSnapshot,
  type QueryDocumentSnapshot,
} from "firebase/firestore";
import { z } from "zod";
import { getFirebaseClient } from "@/lib/firebase/client";
import { requireFirebaseAdmin, requireFirebaseUser } from "@/lib/firebase/authorization";
import { analyzeReviewForSpam } from "@/lib/services/spamGuard";

export const FirebaseSchoolReviewSchema = z
  .object({
    userId: z.string().min(1),
    schoolId: z.string().min(1),
    schoolName: z.string().min(3).max(120),
    reviewerName: z.string().min(2).max(80),
    reviewerRole: z.enum([
      "CURRENT_PARENT",
      "PROSPECTIVE_PARENT",
      "ALUMNI_PARENT",
      "VERIFIED_VISITOR",
    ]),
    studentGrade: z.string().min(2).max(40),
    rating: z.number().int().min(1).max(5),
    academicsRating: z.number().int().min(1).max(5),
    feeTransparencyRating: z.number().int().min(1).max(5),
    safetyRating: z.number().int().min(1).max(5),
    title: z.string().min(3).max(120),
    comment: z.string().min(10).max(1200),
    verifiedVisit: z.boolean(),
    helpfulCount: z.number().int().min(0).max(10000),
    anomalyScore: z.number().int().min(0).max(100),
    anomalyRisk: z.enum(["LOW", "MEDIUM", "HIGH"]),
    anomalyFlags: z.array(z.string()).max(10),
    moderationStatus: z.enum(["PUBLISHED", "FLAGGED", "REMOVED"]),
    moderatorNote: z.string().max(400).optional(),
    schoolReply: z.string().max(1000).optional(),
    createdAt: z.date(),
    updatedAt: z.date(),
  })
  .strict();

const SchoolReviewSubmissionSchema = z.object({
  schoolId: z.string().min(1).max(128).regex(/^[a-zA-Z0-9_-]+$/),
  reviewerName: z.string().min(2).max(80),
  reviewerRole: z.enum([
    "CURRENT_PARENT",
    "PROSPECTIVE_PARENT",
    "ALUMNI_PARENT",
  ]),
  studentGrade: z.string().min(2).max(40),
  rating: z.number().int().min(1).max(5),
  academicsRating: z.number().int().min(1).max(5),
  feeTransparencyRating: z.number().int().min(1).max(5),
  safetyRating: z.number().int().min(1).max(5),
  title: z.string().min(3).max(120),
  comment: z.string().min(10).max(1200),
});

const ReviewModerationInputSchema = z.object({
  userId: z.string().min(1),
  schoolId: z.string().min(1),
  reviewId: z.string().min(1),
  moderationStatus: z.enum(["PUBLISHED", "FLAGGED", "REMOVED"]),
  moderatorNote: z.string().max(400).optional(),
});

const SchoolReplyInputSchema = z.object({
  schoolId: z.string().min(1),
  reviewId: z.string().min(1),
  schoolReply: z.string().min(5).max(1000),
});

function readTimestamp(value: unknown, field: string): Date {
  if (value instanceof Date) return value;
  if (
    value &&
    typeof value === "object" &&
    "toDate" in value &&
    typeof value.toDate === "function"
  ) {
    return value.toDate();
  }
  throw new Error(`School review has an invalid ${field} timestamp.`);
}

function readReview(
  snapshot: DocumentSnapshot<DocumentData> | QueryDocumentSnapshot<DocumentData>
): z.infer<typeof FirebaseSchoolReviewSchema> {
  const data = snapshot.data();
  if (!data) throw new Error("School review data is unavailable.");
  return FirebaseSchoolReviewSchema.parse({
    ...data,
    createdAt: readTimestamp(data.createdAt, "createdAt"),
    updatedAt: readTimestamp(data.updatedAt, "updatedAt"),
  });
}

function mapPublicReview(
  id: string,
  review: z.infer<typeof FirebaseSchoolReviewSchema>
) {
  return {
    id,
    authorName: review.reviewerName,
    authorRelation: review.reviewerRole,
    childGrade: review.studentGrade,
    rating: review.rating,
    title: review.title,
    comment: review.comment,
    isVerifiedParent: review.verifiedVisit,
    helpfulCount: review.helpfulCount,
    schoolReply: review.schoolReply || null,
    schoolRepliedAt: review.schoolReply ? review.updatedAt : null,
    createdAt: review.createdAt,
  };
}

export interface PublicSchoolReview {
  id: string;
  authorName: string;
  authorRelation: string;
  childGrade: string;
  rating: number;
  title: string;
  comment: string;
  isVerifiedParent: boolean;
  helpfulCount: number;
  schoolReply: string | null;
  schoolRepliedAt: Date | null;
  createdAt: Date;
}

export interface ModerationReview extends PublicSchoolReview {
  userId: string;
  schoolId: string;
  school: { id: string; name: string; slug: string; city: string };
  status: "PUBLISHED" | "FLAGGED" | "REMOVED";
  flagCount: number;
  spamScore: number;
  spamReasons: string;
  moderationNotes: string;
  flags: {
    id: string;
    reason: string;
    reporterName: string;
    details: string;
    resolved: boolean;
  }[];
}

export interface ReviewModerationMetrics {
  total: number;
  pending: number;
  flagged: number;
  spam: number;
  approved: number;
  rejected: number;
  attentionCount: number;
}

export async function getPublishedSchoolReviews(
  schoolId: string
): Promise<{
  reviews: PublicSchoolReview[];
  summary: {
    averageRating: number;
    totalReviews: number;
    distribution: Record<1 | 2 | 3 | 4 | 5, number>;
  };
}> {
  const { db } = getFirebaseClient();
  const snapshot = await getDocs(
    query(
      collection(db, "schools", schoolId, "reviews"),
      where("moderationStatus", "==", "PUBLISHED")
    )
  );
  const reviews = snapshot.docs
    .map((reviewSnapshot) =>
      mapPublicReview(reviewSnapshot.id, readReview(reviewSnapshot))
    )
    .sort(
      (first, second) =>
        Number(second.isVerifiedParent) - Number(first.isVerifiedParent) ||
        second.helpfulCount - first.helpfulCount ||
        second.createdAt.getTime() - first.createdAt.getTime()
    );
  const distribution: Record<1 | 2 | 3 | 4 | 5, number> = {
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
  };
  let ratingTotal = 0;
  for (const review of reviews) {
    distribution[review.rating as 1 | 2 | 3 | 4 | 5] += 1;
    ratingTotal += review.rating;
  }
  return {
    reviews,
    summary: {
      averageRating:
        reviews.length === 0
          ? 0
          : Number((ratingTotal / reviews.length).toFixed(1)),
      totalReviews: reviews.length,
      distribution,
    },
  };
}

export async function getAdminReviewQueue(
  filterStatus?: string,
  search?: string
): Promise<{ metrics: ReviewModerationMetrics; reviews: ModerationReview[] }> {
  const { db } = await requireFirebaseAdmin();
  const snapshot = await getDocs(collectionGroup(db, "reviews"));
  const privateReviews = snapshot.docs.filter((entry) => {
    const path = entry.ref.path.split("/");
    return path.length === 4 && path[0] === "users" && path[2] === "reviews";
  });
  const reviews = privateReviews.map((entry) => {
    const review = readReview(entry);
    return {
      ...mapPublicReview(entry.id, review),
      userId: review.userId,
      schoolId: review.schoolId,
      school: {
        id: review.schoolId,
        name: review.schoolName,
        slug: "",
        city: "",
      },
      status: review.moderationStatus,
      flagCount: 0,
      spamScore: review.anomalyScore,
      spamReasons: review.anomalyFlags.join(", "),
      moderationNotes: review.moderatorNote || "",
      flags: [],
    };
  });
  const metrics: ReviewModerationMetrics = {
    total: reviews.length,
    pending: 0,
    flagged: reviews.filter((review) => review.status === "FLAGGED").length,
    spam: reviews.filter(
      (review) => review.status === "FLAGGED" && review.spamScore >= 70
    ).length,
    approved: reviews.filter((review) => review.status === "PUBLISHED").length,
    rejected: reviews.filter((review) => review.status === "REMOVED").length,
    attentionCount: reviews.filter((review) => review.status === "FLAGGED")
      .length,
  };
  const normalizedSearch = search?.trim().toLowerCase();
  return {
    metrics,
    reviews: reviews
      .filter(
        (review) =>
          !filterStatus ||
          filterStatus === "ALL" ||
          (filterStatus === "APPROVED" && review.status === "PUBLISHED") ||
          (filterStatus === "REJECTED" && review.status === "REMOVED") ||
          (filterStatus === "SPAM" &&
            review.status === "FLAGGED" &&
            review.spamScore >= 70) ||
          (filterStatus === "PENDING" && review.status === "FLAGGED") ||
          review.status === filterStatus
      )
      .filter(
        (review) =>
          !normalizedSearch ||
          [
            review.school.name,
            review.authorName,
            review.title,
            review.comment,
            review.spamReasons,
          ].some((value) => value.toLowerCase().includes(normalizedSearch))
      )
      .sort(
        (first, second) =>
          second.flagCount - first.flagCount ||
          second.spamScore - first.spamScore ||
          second.createdAt.getTime() - first.createdAt.getTime()
      ),
  };
}

export async function createFirebaseSchoolReview(input: unknown): Promise<{
  id: string;
  moderationStatus: "PUBLISHED" | "FLAGGED";
  anomalyScore: number;
  anomalyFlags: string[];
}> {
  const validated = SchoolReviewSubmissionSchema.parse(input);
  const { user, db } = await requireFirebaseUser();
  const schoolSnapshot = await getDoc(doc(db, "schools", validated.schoolId));
  if (!schoolSnapshot.exists() || schoolSnapshot.data().status !== "APPROVED") {
    throw new Error("This school is not currently available for reviews.");
  }
  const school = schoolSnapshot.data();
  const analysis = analyzeReviewForSpam(
    validated.title,
    validated.comment,
    validated.reviewerName
  );
  const ownReviews = await getDocs(
    query(
      collection(db, "users", user.uid, "reviews"),
      where("schoolId", "==", validated.schoolId)
    )
  );
  const duplicate = ownReviews.docs.some(
    (review) => review.data().comment === validated.comment.trim()
  );
  const anomalyScore = Math.min(
    100,
    analysis.spamScore + (duplicate ? 65 : 0)
  );
  const anomalyFlags = [
    ...analysis.signals,
    ...(duplicate ? ["Duplicate review text detected"] : []),
  ].slice(0, 10);
  const moderationStatus =
    analysis.isBlocked || duplicate ? "FLAGGED" : "PUBLISHED";
  const now = new Date();
  const record = FirebaseSchoolReviewSchema.parse({
    userId: user.uid,
    schoolId: validated.schoolId,
    schoolName: school.name,
    reviewerName: validated.reviewerName.trim(),
    reviewerRole: validated.reviewerRole,
    studentGrade: validated.studentGrade.trim(),
    rating: validated.rating,
    academicsRating: validated.academicsRating,
    feeTransparencyRating: validated.feeTransparencyRating,
    safetyRating: validated.safetyRating,
    title: validated.title.trim(),
    comment: validated.comment.trim(),
    verifiedVisit: false,
    helpfulCount: 0,
    anomalyScore,
    anomalyRisk:
      anomalyScore >= 70
        ? "HIGH"
        : anomalyScore >= 35
          ? "MEDIUM"
          : "LOW",
    anomalyFlags,
    moderationStatus,
    createdAt: now,
    updatedAt: now,
  });
  const reviewRef = doc(collection(db, "users", user.uid, "reviews"));
  const publicReviewRef = doc(
    db,
    "schools",
    validated.schoolId,
    "reviews",
    reviewRef.id
  );
  const serverDate = serverTimestamp();
  const storedRecord = {
    ...record,
    createdAt: serverDate,
    updatedAt: serverDate,
  };
  const batch = writeBatch(db);
  batch.set(reviewRef, storedRecord);
  if (moderationStatus === "PUBLISHED") {
    batch.set(publicReviewRef, storedRecord);
  }
  await batch.commit();
  return {
    id: reviewRef.id,
    moderationStatus,
    anomalyScore,
    anomalyFlags,
  };
}

export async function moderateFirebaseSchoolReview(input: {
  userId: string;
  schoolId: string;
  reviewId: string;
  moderationStatus: "PUBLISHED" | "FLAGGED" | "REMOVED";
  moderatorNote?: string;
}): Promise<void> {
  const validated = ReviewModerationInputSchema.parse(input);
  const { db } = await requireFirebaseAdmin();
  const reviewRef = doc(
    db,
    "users",
    validated.userId,
    "reviews",
    validated.reviewId
  );
  const snapshot = await getDoc(reviewRef);
  if (!snapshot.exists() || snapshot.data().schoolId !== validated.schoolId) {
    throw new Error("Review not found.");
  }
  const review = readReview(snapshot);
  const reviewUpdates = {
    moderationStatus: validated.moderationStatus,
    moderatorNote: validated.moderatorNote?.trim() || "",
    updatedAt: serverTimestamp(),
  };
  const batch = writeBatch(db);
  batch.update(reviewRef, reviewUpdates);
  const publicRef = doc(
    db,
    "schools",
    validated.schoolId,
    "reviews",
    validated.reviewId
  );
  if (validated.moderationStatus === "PUBLISHED") {
    batch.set(publicRef, {
      ...review,
      ...reviewUpdates,
    });
  } else {
    batch.delete(publicRef);
  }
  await batch.commit();
}

export async function replyToFirebaseSchoolReview(
  input: { schoolId: string; reviewId: string; schoolReply: string }
): Promise<void> {
  const validated = SchoolReplyInputSchema.parse(input);
  const { db } = await requireFirebaseUser();
  await updateDoc(
    doc(
      db,
      "schools",
      validated.schoolId,
      "reviews",
      validated.reviewId
    ),
    {
      schoolReply: validated.schoolReply.trim(),
      updatedAt: serverTimestamp(),
    }
  );
}
