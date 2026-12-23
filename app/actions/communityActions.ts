"use server";

import { revalidatePath } from "next/cache";
import {
  CreateSchoolReviewSchema,
  CreateSchoolReviewInput,
  FlagReviewSchema,
  FlagReviewInput,
  ModerateReviewSchema,
  ModerateReviewInput,
  SchoolReplyReviewSchema,
  BookCampusAppointmentSchema,
  BookCampusAppointmentInput,
  UpdateAppointmentStatusSchema,
  UpdateAppointmentStatusInput,
  CreateSchoolInquirySchema,
  CreateSchoolInquiryInput,
  RespondSchoolInquirySchema,
  RespondSchoolInquiryInput,
} from "@/lib/validation/school";
import {
  createParentReview,
  incrementReviewHelpful,
  flagReviewByUser,
  moderateReviewDecision,
  replyToSchoolReview,
} from "@/lib/repositories/reviewRepository";
import {
  createCampusAppointment,
  cancelAppointmentByParent,
  updateAppointmentBySchoolRep,
  createSchoolInquiry,
  respondToInquiryBySchoolRep,
} from "@/lib/repositories/appointmentRepository";

export async function submitParentReviewAction(
  input: CreateSchoolReviewInput,
  authorUserId?: string,
  schoolSlug?: string
) {
  try {
    const validated = CreateSchoolReviewSchema.parse(input);
    const result = await createParentReview(
      validated,
      authorUserId,
      Boolean(authorUserId)
    );

    if (schoolSlug) {
      revalidatePath(`/schools/${schoolSlug}`);
    }
    revalidatePath("/schools");
    revalidatePath("/admin/reviews");
    revalidatePath("/school/appointments");

    return {
      success: true,
      reviewId: result.review.id,
      status: result.analysis.status,
      isBlocked: result.analysis.isBlocked,
      spamScore: result.analysis.spamScore,
      signals: result.analysis.signals,
    };
  } catch (error: any) {
    console.error("submitParentReviewAction error:", error);
    return {
      success: false,
      error: error.message || "Failed to submit review",
    };
  }
}

export async function markReviewHelpfulAction(reviewId: string, schoolSlug?: string) {
  try {
    await incrementReviewHelpful(reviewId);
    if (schoolSlug) revalidatePath(`/schools/${schoolSlug}`);
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to record vote" };
  }
}

export async function flagReviewAction(
  input: FlagReviewInput,
  reportedByUserId?: string,
  reporterName?: string,
  schoolSlug?: string
) {
  try {
    const validated = FlagReviewSchema.parse(input);
    const result = await flagReviewByUser(validated, reportedByUserId, reporterName);

    if (schoolSlug) revalidatePath(`/schools/${schoolSlug}`);
    revalidatePath("/admin/reviews");

    return {
      success: true,
      quarantined: result.quarantined,
    };
  } catch (error: any) {
    console.error("flagReviewAction error:", error);
    return {
      success: false,
      error: error.message || "Failed to report review",
    };
  }
}

export async function moderateReviewAction(
  input: ModerateReviewInput,
  adminUserId: string
) {
  try {
    const validated = ModerateReviewSchema.parse(input);
    const updated = await moderateReviewDecision(validated, adminUserId);

    revalidatePath("/admin/reviews");
    revalidatePath("/schools");
    if (updated.school?.slug) {
      revalidatePath(`/schools/${updated.school.slug}`);
    }
    revalidatePath("/school/appointments");

    return {
      success: true,
      status: updated.status,
    };
  } catch (error: any) {
    console.error("moderateReviewAction error:", error);
    return {
      success: false,
      error: error.message || "Failed to moderate review",
    };
  }
}

export async function replyToReviewAction(
  reviewId: string,
  schoolReply: string,
  repUserId: string
) {
  try {
    const validated = SchoolReplyReviewSchema.parse({ reviewId, schoolReply });
    const updated = await replyToSchoolReview(
      validated.reviewId,
      validated.schoolReply,
      repUserId
    );

    revalidatePath("/school/appointments");
    if (updated.school?.slug) {
      revalidatePath(`/schools/${updated.school.slug}`);
    }

    return { success: true };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || "Failed to post school response",
    };
  }
}

export async function bookCampusAppointmentAction(
  input: BookCampusAppointmentInput,
  parentUserId?: string
) {
  try {
    const validated = BookCampusAppointmentSchema.parse(input);
    const appointment = await createCampusAppointment(validated, parentUserId);

    revalidatePath("/my-visits");
    revalidatePath("/school/appointments");
    revalidatePath("/school/application");

    return {
      success: true,
      referenceCode: appointment.referenceCode,
      appointmentId: appointment.id,
    };
  } catch (error: any) {
    console.error("bookCampusAppointmentAction error:", error);
    return {
      success: false,
      error: error.message || "Failed to register campus visit request",
    };
  }
}

export async function cancelParentAppointmentAction(
  appointmentId: string,
  parentUserId: string
) {
  try {
    await cancelAppointmentByParent(appointmentId, parentUserId);
    revalidatePath("/my-visits");
    revalidatePath("/school/appointments");
    return { success: true };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || "Failed to cancel visit",
    };
  }
}

export async function updateAppointmentStatusAction(
  input: UpdateAppointmentStatusInput,
  repUserId: string
) {
  try {
    const validated = UpdateAppointmentStatusSchema.parse(input);
    await updateAppointmentBySchoolRep(validated, repUserId);

    revalidatePath("/school/appointments");
    revalidatePath("/my-visits");

    return { success: true };
  } catch (error: any) {
    console.error("updateAppointmentStatusAction error:", error);
    return {
      success: false,
      error: error.message || "Failed to update appointment status",
    };
  }
}

export async function submitSchoolInquiryAction(
  input: CreateSchoolInquiryInput,
  parentUserId?: string
) {
  try {
    const validated = CreateSchoolInquirySchema.parse(input);
    const inquiry = await createSchoolInquiry(validated, parentUserId);

    revalidatePath("/my-visits");
    revalidatePath("/school/appointments");
    if (inquiry.school?.slug) {
      revalidatePath(`/schools/${inquiry.school.slug}`);
    }

    return {
      success: true,
      inquiryId: inquiry.id,
    };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || "Failed to send inquiry",
    };
  }
}

export async function respondToInquiryAction(
  input: RespondSchoolInquiryInput,
  repUserId: string
) {
  try {
    const validated = RespondSchoolInquirySchema.parse(input);
    await respondToInquiryBySchoolRep(validated, repUserId);

    revalidatePath("/school/appointments");
    revalidatePath("/my-visits");

    return { success: true };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || "Failed to respond to inquiry",
    };
  }
}
