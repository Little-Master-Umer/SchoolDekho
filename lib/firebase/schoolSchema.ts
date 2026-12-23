import { z } from "zod";
import type { FullSchoolApplicationInput } from "@/lib/validation/school";

const curriculumValues = [
  "CAMBRIDGE",
  "IB",
  "FBISE",
  "AKU_EB",
  "MATRIC_FSC",
] as const;

export const SchoolDocumentMetadataSchema = z
  .object({
    docType: z.string().min(1).max(60),
    fileName: z.string().min(1).max(160),
    fileSizeKb: z.number().int().min(1).max(10240),
    status: z.enum(["PENDING", "VERIFIED", "REJECTED"]),
    flagNote: z.string().max(500).optional(),
    storageKey: z.string().min(1).max(512),
  })
  .strict();

const SchoolRecordFields = z
  .object({
    userId: z.string().min(1),
    slug: z.string().min(3).max(100).regex(/^[a-z0-9-]+$/),
    name: z.string().min(3).max(120),
    city: z.string().min(2).max(60),
    area: z.string().min(2).max(80),
    address: z.string().min(5).max(200),
    postalCode: z.string().regex(/^\d{5}$/),
    establishedYear: z.number().int().min(1840).max(2026),
    tagline: z.string().min(3).max(160),
    overview: z.string().min(10).max(2000),
    curricula: z.array(z.enum(curriculumValues)).min(1).max(6),
    schoolType: z.enum(["DAY", "BOARDING", "DAY_BOARDING"]),
    studentTeacherRatio: z.string().regex(/^\d{1,2}:\d{1,2}$/).min(3).max(6),
    minAnnualFee: z.number().int().min(0).max(10_000_000),
    maxAnnualFee: z.number().int().min(0).max(10_000_000),
    admissionFee: z.number().int().min(0).max(2_000_000),
    securityDeposit: z.number().int().min(0).max(2_000_000),
    transportFee: z.number().int().min(0).max(1_000_000),
    billingCycle: z.enum(["ANNUAL", "QUARTERLY", "MONTHLY"]),
    featured: z.boolean(),
    heroImageKey: z.string().min(1).max(60),
    galleryImageKeys: z.array(z.string().min(1).max(60)).min(1).max(6),
    grades: z.array(z.string().min(1).max(80)).min(1).max(16),
    facilities: z.array(z.string().min(1).max(120)).max(20),
    documents: z.array(SchoolDocumentMetadataSchema).max(8),
    contactPhone: z.string().min(7).max(30),
    contactEmail: z.string().email().min(5).max(100),
    mapCoordinates: z.string().min(3).max(60),
    status: z.enum([
      "DRAFT",
      "SUBMITTED",
      "UNDER_REVIEW",
      "APPROVED",
      "ACTION_REQUIRED",
      "REJECTED",
      "SUSPENDED",
    ]),
    createdAt: z.date(),
    updatedAt: z.date(),
    actionReason: z.string().max(500).optional(),
    internalNotes: z.string().max(1000).optional(),
  })
  .strict();

export const SchoolRecordSchema = SchoolRecordFields
  .refine((school) => school.maxAnnualFee >= school.minAnnualFee, {
    message: "Maximum annual fee cannot be less than minimum annual fee",
    path: ["maxAnnualFee"],
  })
  .refine(
    (school) =>
      !["ACTION_REQUIRED", "REJECTED"].includes(school.status) ||
      Boolean(school.actionReason && school.actionReason.trim().length >= 5),
    {
      message: "A reason of at least 5 characters is required for this status",
      path: ["actionReason"],
    }
  );

export type SchoolRecord = z.infer<typeof SchoolRecordSchema>;

export const PublicSchoolRecordSchema = SchoolRecordFields.omit({
  userId: true,
  documents: true,
  actionReason: true,
  internalNotes: true,
  status: true,
})
  .extend({
    ownerUid: z.string().min(1),
    status: z.literal("APPROVED"),
  })
  .strict()
  .refine((school) => school.maxAnnualFee >= school.minAnnualFee, {
    message: "Maximum annual fee cannot be less than minimum annual fee",
    path: ["maxAnnualFee"],
  });

export type PublicSchoolRecord = z.infer<typeof PublicSchoolRecordSchema>;

const publicSchoolFields = [
  "slug",
  "name",
  "city",
  "area",
  "address",
  "postalCode",
  "establishedYear",
  "tagline",
  "overview",
  "curricula",
  "schoolType",
  "studentTeacherRatio",
  "minAnnualFee",
  "maxAnnualFee",
  "admissionFee",
  "securityDeposit",
  "transportFee",
  "billingCycle",
  "featured",
  "heroImageKey",
  "galleryImageKeys",
  "grades",
  "facilities",
  "contactPhone",
  "contactEmail",
  "mapCoordinates",
] as const;

function readStoredTimestamp(value: unknown, field: string): Date {
  if (value instanceof Date) return value;
  if (
    value &&
    typeof value === "object" &&
    "toDate" in value &&
    typeof value.toDate === "function"
  ) {
    return value.toDate() as Date;
  }
  throw new Error(`School record has an invalid ${field} timestamp.`);
}

export function projectApprovedSchoolToPublicRecord(
  source: Record<string, unknown>,
  ownerUid: string
): PublicSchoolRecord {
  if (source.status !== "APPROVED" || source.userId !== ownerUid) {
    throw new Error("Only an owner's approved school can be published.");
  }

  const publicFields = Object.fromEntries(
    publicSchoolFields.map((field) => [field, source[field]])
  );

  return PublicSchoolRecordSchema.parse({
    ...publicFields,
    ownerUid,
    status: "APPROVED",
    createdAt: readStoredTimestamp(source.createdAt, "createdAt"),
    updatedAt: readStoredTimestamp(source.updatedAt, "updatedAt"),
  });
}

export function toPublicSchoolRecord(
  school: SchoolRecord,
  ownerUid: string
): PublicSchoolRecord {
  const {
    userId: _userId,
    documents: _documents,
    actionReason: _actionReason,
    internalNotes: _internalNotes,
    ...publicData
  } = school;

  return PublicSchoolRecordSchema.parse({
    ...publicData,
    ownerUid,
    status: "APPROVED",
  });
}

export interface SchoolApplicationMappingOptions {
  userId: string;
  slug: string;
  heroImageKey: string;
  createdAt: Date;
  updatedAt: Date;
}

export function mapApplicationToSchoolRecord(
  application: FullSchoolApplicationInput,
  options: SchoolApplicationMappingOptions
): SchoolRecord {
  const school = {
    userId: options.userId,
    slug: options.slug,
    name: application.name,
    city: application.city,
    area: `${application.area}, ${application.state}`,
    address: application.address,
    postalCode: application.pincode,
    establishedYear: application.establishedYear,
    tagline: application.tagline,
    overview: application.description,
    curricula: [application.boardCurriculum],
    schoolType: application.schoolType,
    studentTeacherRatio: application.studentTeacherRatio,
    minAnnualFee: application.minAnnualFee,
    maxAnnualFee: application.maxAnnualFee,
    admissionFee: Math.round(application.minAnnualFee * 0.2),
    securityDeposit: 0,
    transportFee: 0,
    billingCycle: "QUARTERLY",
    featured: false,
    heroImageKey: options.heroImageKey,
    galleryImageKeys: [options.heroImageKey],
    grades: application.gradeLevels,
    facilities: application.facilities.map((facility) => `INFRASTRUCTURE::${facility}`),
    documents: application.documents.map((document) => ({
      docType: document.documentType,
      fileName: document.fileName,
      fileSizeKb: document.fileSizeKb,
      status: "PENDING" as const,
      storageKey: document.storageKey,
    })),
    contactPhone: application.phone,
    contactEmail: application.email,
    mapCoordinates: application.mapCoordinates,
    status: "SUBMITTED",
    createdAt: options.createdAt,
    updatedAt: options.updatedAt,
  };

  return SchoolRecordSchema.parse(school);
}
