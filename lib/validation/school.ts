import { z } from "zod";

export const CurriculumEnum = z.enum(["CAMBRIDGE", "IB", "FBISE", "AKU_EB", "MATRIC_FSC"]);
export const SchoolTypeEnum = z.enum(["DAY", "BOARDING", "DAY_BOARDING"]);
export const GenderPolicyEnum = z.enum(["CO_ED", "BOYS_ONLY", "GIRLS_ONLY"]);
export const ApplicationStatusEnum = z.enum([
  "DRAFT",
  "SUBMITTED",
  "UNDER_REVIEW",
  "APPROVED",
  "ACTION_REQUIRED",
  "REJECTED",
  "SUSPENDED",
]);

export const SchoolSearchSchema = z.object({
  query: z.string().optional(),
  city: z.string().optional(),
  curriculum: z.array(CurriculumEnum).optional(),
  schoolType: z.array(SchoolTypeEnum).optional(),
  minFee: z.number().nonnegative().optional(),
  maxFee: z.number().nonnegative().optional(),
  grade: z.string().optional(),
  sort: z.enum(["recommended", "fee_asc", "fee_desc", "established"]).default("recommended"),
});

export type SchoolSearchParams = z.infer<typeof SchoolSearchSchema>;

export const SchoolApplicationStep1Schema = z.object({
  name: z.string().min(3, "School name must be at least 3 characters").max(120),
  tagline: z.string().min(5, "Tagline must be at least 5 characters").max(160),
  description: z.string().min(20, "Please provide a detailed overview (min 20 characters)").max(2000),
  schoolType: SchoolTypeEnum,
  genderPolicy: GenderPolicyEnum,
  boardCurriculum: CurriculumEnum,
  establishedYear: z.coerce.number().int().min(1840).max(2026),
  studentTeacherRatio: z.string().regex(/^\d{1,2}:\d{1,2}$/, "Must be in ratio format, e.g. 15:1"),
  academicSession: z.string().min(3).max(50).default("August to May"),
  website: z.string().url("Must be a valid URL").optional().or(z.literal("")),
});

export const SchoolApplicationStep2Schema = z.object({
  address: z.string().min(5, "Address must be at least 5 characters").max(200),
  city: z.string().min(2, "City is required").max(60),
  area: z.string().min(2, "Area is required").max(80),
  state: z.string().min(2, "Province/Region is required").max(60),
  pincode: z.string().regex(/^\d{5}$/, "Postal code must be 5 digits (e.g. 54000, 75500, 44000)"),
  phone: z.string().min(8, "Valid contact phone is required").max(20),
  email: z.string().email("Valid institutional email is required"),
  mapCoordinates: z.string().min(3).max(60),
  campusSizeAcres: z.coerce.number().min(0.5, "Campus area must be at least 0.5 acres"),
  coverImage: z.string().url("Valid cover image URL is required"),
});

export const SchoolApplicationStep3Schema = z.object({
  minAnnualFee: z.coerce.number().int().min(5000, "Minimum annual fee must be at least Rs. 5,000").max(10_000_000),
  maxAnnualFee: z.coerce.number().int().min(5000, "Maximum annual fee must be at least Rs. 5,000").max(10_000_000),
  gradeLevels: z.array(z.string().min(1).max(80)).min(1, "Select at least one grade offering").max(16),
  facilities: z.array(z.string().min(1).max(120)).min(2, "Select at least 2 facilities").max(20),
});

export const SchoolApplicationStep4Schema = z.object({
  documents: z.array(
    z.object({
      documentType: z.string().min(1),
      title: z.string().min(1).max(160),
      fileName: z.string().min(1),
      fileSizeKb: z.number().int().positive().max(10240),
      storageKey: z.string().min(1).max(512),
      fileUrl: z.string().optional(),
      mimeType: z.string().default("application/pdf"),
    })
  ).min(1, "At least one verification document is mandatory").max(8),
});

export const FullSchoolApplicationSchema = SchoolApplicationStep1Schema
  .merge(SchoolApplicationStep2Schema)
  .merge(SchoolApplicationStep3Schema)
  .merge(SchoolApplicationStep4Schema)
  .refine((data) => data.maxAnnualFee >= data.minAnnualFee, {
    message: "Maximum fee cannot be less than minimum fee",
    path: ["maxAnnualFee"],
  });

export type FullSchoolApplicationInput = z.infer<typeof FullSchoolApplicationSchema>;

export const AdminReviewDecisionSchema = z.object({
  schoolId: z.string().min(1, "School ID is required"),
  decision: z.enum(["UNDER_REVIEW", "APPROVED", "REJECTED", "ACTION_REQUIRED", "SUSPENDED"]),
  reason: z.string().optional(),
  internalNotes: z.string().optional(),
}).refine(
  (data) => {
    if ((data.decision === "REJECTED" || data.decision === "ACTION_REQUIRED") && (!data.reason || data.reason.trim().length < 5)) {
      return false;
    }
    return true;
  },
  {
    message: "A specific, detailed reason (min 5 chars) is mandatory when rejecting or requesting corrections.",
    path: ["reason"],
  }
);

export type AdminReviewDecisionInput = z.infer<typeof AdminReviewDecisionSchema>;

export const DocumentVerificationSchema = z.object({
  documentId: z.string().min(1),
  schoolId: z.string().min(1),
  verificationStatus: z.enum(["VERIFIED", "REJECTED", "PENDING"]),
  rejectionReason: z.string().optional(),
}).refine(
  (data) => {
    if (data.verificationStatus === "REJECTED" && (!data.rejectionReason || data.rejectionReason.trim().length < 5)) {
      return false;
    }
    return true;
  },
  {
    message: "Please provide a specific reason (min 5 chars) when flagging a document deficiency.",
    path: ["rejectionReason"],
  }
);

export const CorrectionResubmissionSchema = z.object({
  schoolId: z.string().min(1),
  notes: z.string().min(5, "Please explain the corrections made (min 5 characters)"),
  tagline: z.string().min(5).max(200).optional(),
  description: z.string().min(20).max(2000).optional(),
  minAnnualFee: z.coerce.number().min(5000).optional(),
  maxAnnualFee: z.coerce.number().min(5000).optional(),
  newDocument: z
    .object({
      documentType: z.string().min(1),
      title: z.string().min(1).max(160),
      fileName: z.string().min(1),
      fileSizeKb: z.number().int().positive().max(10240),
      storageKey: z.string().min(1).max(512),
      fileUrl: z.string().optional(),
      mimeType: z.string().default("application/pdf"),
    })
    .optional(),
});

export type CorrectionResubmissionInput = z.infer<typeof CorrectionResubmissionSchema>;

export const ReviewAuthorRelationEnum = z.enum(["PARENT", "ALUMNI", "GUARDIAN"]);
export const ReviewStatusEnum = z.enum(["PENDING", "APPROVED", "FLAGGED", "SPAM", "REJECTED"]);
export const FlagReasonEnum = z.enum(["SPAM", "FAKE_REVIEW", "OFFENSIVE", "ADVERTISING", "INACCURATE"]);

export const CreateSchoolReviewSchema = z.object({
  schoolId: z.string().min(1, "School ID is required"),
  authorName: z.string().min(2, "Name must be at least 2 characters").max(80),
  authorRelation: ReviewAuthorRelationEnum.default("PARENT"),
  childGrade: z.string().max(60).optional().or(z.literal("")),
  rating: z.coerce.number().int().min(1, "Rating must be 1 to 5").max(5, "Rating must be 1 to 5"),
  title: z.string().min(5, "Review title must be at least 5 characters").max(120),
  comment: z.string().min(20, "Please share at least 20 characters of constructive feedback").max(1500),
});

export type CreateSchoolReviewInput = z.infer<typeof CreateSchoolReviewSchema>;

export const FlagReviewSchema = z.object({
  reviewId: z.string().min(1, "Review ID is required"),
  reason: FlagReasonEnum,
  details: z.string().max(400).optional().or(z.literal("")),
});

export type FlagReviewInput = z.infer<typeof FlagReviewSchema>;

export const ModerateReviewSchema = z.object({
  reviewId: z.string().min(1, "Review ID is required"),
  action: z.enum(["APPROVED", "FLAGGED", "SPAM", "REJECTED"]),
  moderationNotes: z.string().max(500).optional().or(z.literal("")),
  resolveFlags: z.boolean().default(true),
});

export type ModerateReviewInput = z.infer<typeof ModerateReviewSchema>;

export const SchoolReplyReviewSchema = z.object({
  reviewId: z.string().min(1, "Review ID is required"),
  schoolReply: z.string().min(5, "Reply must be at least 5 characters").max(1000),
});

export type SchoolReplyReviewInput = z.infer<typeof SchoolReplyReviewSchema>;

export const BookCampusAppointmentSchema = z.object({
  schoolId: z.string().min(1, "School ID is required"),
  parentName: z.string().min(2, "Parent name is required").max(80),
  parentEmail: z.string().email("Valid email address is required"),
  parentPhone: z.string().min(8, "Valid contact phone is required").max(25),
  childName: z.string().max(80).optional().or(z.literal("")),
  targetGrade: z.string().min(2, "Target grade is required").max(80),
  preferredWindow: z.string().min(3, "Preferred visit window is required").max(100),
  preferredDate: z.string().min(4, "Preferred date is required").max(30),
  notes: z.string().max(500).optional().or(z.literal("")),
});

export type BookCampusAppointmentInput = z.infer<typeof BookCampusAppointmentSchema>;

export const UpdateAppointmentStatusSchema = z.object({
  appointmentId: z.string().min(1, "Appointment ID is required"),
  status: z.enum(["REQUESTED", "CONFIRMED", "RESCHEDULED", "COMPLETED", "CANCELLED"]),
  confirmedSlot: z.string().max(160).optional().or(z.literal("")),
  schoolResponseNote: z.string().max(500).optional().or(z.literal("")),
});

export type UpdateAppointmentStatusInput = z.infer<typeof UpdateAppointmentStatusSchema>;

export const CreateSchoolInquirySchema = z.object({
  schoolId: z.string().min(1, "School ID is required"),
  parentName: z.string().min(2, "Your name is required").max(80),
  parentEmail: z.string().email("Valid email is required"),
  parentPhone: z.string().max(25).optional().or(z.literal("")),
  subject: z.string().min(4, "Subject must be at least 4 characters").max(140),
  message: z.string().min(15, "Please write at least 15 characters").max(1200),
});

export type CreateSchoolInquiryInput = z.infer<typeof CreateSchoolInquirySchema>;

export const RespondSchoolInquirySchema = z.object({
  inquiryId: z.string().min(1, "Inquiry ID is required"),
  responseText: z.string().min(5, "Response must be at least 5 characters").max(1200),
  status: z.enum(["RESPONDED", "CLOSED"]).default("RESPONDED"),
});

export type RespondSchoolInquiryInput = z.infer<typeof RespondSchoolInquirySchema>;
