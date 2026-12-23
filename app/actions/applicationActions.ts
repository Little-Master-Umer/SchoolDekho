"use server";

import { revalidatePath } from "next/cache";
import {
  FullSchoolApplicationSchema,
  FullSchoolApplicationInput,
  AdminReviewDecisionSchema,
  AdminReviewDecisionInput,
  CorrectionResubmissionSchema,
  CorrectionResubmissionInput,
  DocumentVerificationSchema,
} from "@/lib/validation/school";
import {
  createSchoolApplication,
  resubmitApplicationWithCorrections,
} from "@/lib/repositories/applicationRepository";
import {
  executeApplicationReviewDecision,
  updateDocumentVerificationStatus,
} from "@/lib/repositories/adminRepository";

export async function submitNewApplicationAction(
  data: FullSchoolApplicationInput,
  userId: string
) {
  try {
    const validated = FullSchoolApplicationSchema.parse(data);
    const newSchool = await createSchoolApplication(validated, userId);

    revalidatePath("/admin/applications");
    revalidatePath("/school/application");

    return {
      success: true,
      schoolId: newSchool.id,
      slug: newSchool.slug,
    };
  } catch (error: any) {
    console.error("submitNewApplicationAction error:", error);
    return {
      success: false,
      error: error.message || "Failed to submit application",
    };
  }
}

export async function resubmitCorrectionsAction(
  input: CorrectionResubmissionInput,
  userId: string
) {
  try {
    const validated = CorrectionResubmissionSchema.parse(input);
    const updatedSchool = await resubmitApplicationWithCorrections(validated, userId);

    revalidatePath(`/admin/applications/${validated.schoolId}`);
    revalidatePath("/admin/applications");
    revalidatePath("/school/application");

    return {
      success: true,
      schoolId: updatedSchool.id,
    };
  } catch (error: any) {
    console.error("resubmitCorrectionsAction error:", error);
    return {
      success: false,
      error: error.message || "Failed to resubmit corrections",
    };
  }
}

export async function submitAdminDecisionAction(
  input: AdminReviewDecisionInput,
  reviewerId: string
) {
  try {
    const validated = AdminReviewDecisionSchema.parse(input);
    const updatedSchool = await executeApplicationReviewDecision(validated, reviewerId);

    // If approved or suspended, public directory and school page need revalidation
    revalidatePath("/");
    revalidatePath("/schools");
    revalidatePath(`/schools/${updatedSchool.slug}`);
    revalidatePath("/admin/applications");
    revalidatePath(`/admin/applications/${input.schoolId}`);
    revalidatePath("/school/application");

    return {
      success: true,
      schoolId: updatedSchool.id,
      status: updatedSchool.status,
    };
  } catch (error: any) {
    console.error("submitAdminDecisionAction error:", error);
    return {
      success: false,
      error: error.message || "Failed to record review decision",
    };
  }
}

export async function verifyDocumentAction(
  documentId: string,
  schoolId: string,
  verificationStatus: "VERIFIED" | "REJECTED" | "PENDING",
  rejectionReason?: string
) {
  try {
    const validated = DocumentVerificationSchema.parse({
      documentId,
      schoolId,
      verificationStatus,
      rejectionReason,
    });

    await updateDocumentVerificationStatus(
      validated.documentId,
      validated.verificationStatus,
      validated.rejectionReason
    );

    revalidatePath(`/admin/applications/${validated.schoolId}`);
    revalidatePath("/school/application");

    return { success: true };
  } catch (error: any) {
    console.error("verifyDocumentAction error:", error);
    return {
      success: false,
      error: error.message || "Failed to update document verification status",
    };
  }
}
