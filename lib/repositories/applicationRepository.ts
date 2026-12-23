import prisma from "@/lib/prisma";
import { FullSchoolApplicationInput, CorrectionResubmissionInput } from "@/lib/validation/school";

export async function createSchoolApplication(
  data: FullSchoolApplicationInput,
  representativeUserId: string
) {
  // Generate unique slug from school name
  const baseSlug = data.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
  const slug = `${baseSlug}-${Math.random().toString(36).substring(2, 6)}`;

  return await prisma.$transaction(async (tx) => {
    // 1. Create School record with SUBMITTED status
    const school = await tx.school.create({
      data: {
        slug,
        name: data.name,
        tagline: data.tagline,
        description: data.description,
        schoolType: data.schoolType,
        genderPolicy: data.genderPolicy,
        boardCurriculum: data.boardCurriculum,
        establishedYear: data.establishedYear,
        studentTeacherRatio: data.studentTeacherRatio,
        academicSession: data.academicSession,
        website: data.website || null,
        address: data.address,
        city: data.city,
        state: data.state,
        pincode: data.pincode,
        phone: data.phone,
        email: data.email,
        campusSizeAcres: data.campusSizeAcres,
        coverImage: data.coverImage,
        minAnnualFee: data.minAnnualFee,
        maxAnnualFee: data.maxAnnualFee,
        status: "SUBMITTED",
      },
    });

    // 2. Associate Representative
    await tx.schoolMembership.create({
      data: {
        schoolId: school.id,
        userId: representativeUserId,
        role: "REPRESENTATIVE",
      },
    });

    // 3. Create Campus details
    await tx.schoolCampus.create({
      data: {
        schoolId: school.id,
        totalAreaAcres: data.campusSizeAcres,
        smartClassrooms: 12,
        laboratoriesCount: 4,
        libraryBookCount: 8500,
        sportsGrounds: "Football Turf, Olympic Basketball Court, Cricket Pitch",
        medicalFacility: "Full-time resident medical officer with 4-bed infirmary",
        transportFleet: "GPS & CCTV enabled dedicated AC bus fleet",
        securityDetails: "24x7 security guards, 150+ CCTV cameras, biometrics",
      },
    });

    // 4. Create Grade Offerings
    if (data.gradeLevels && data.gradeLevels.length > 0) {
      await tx.schoolGradeOffering.createMany({
        data: data.gradeLevels.map((g) => ({
          schoolId: school.id,
          gradeLevel: g,
          admissionStatus: "OPEN",
          seatsAvailable: 35,
        })),
      });
    }

    // 5. Create Facilities
    if (data.facilities && data.facilities.length > 0) {
      await tx.schoolFacility.createMany({
        data: data.facilities.map((f) => ({
          schoolId: school.id,
          name: f,
          category: "INFRASTRUCTURE",
          isHighlighted: true,
        })),
      });
    }

    // 6. Create Base Fees
    await tx.schoolFee.createMany({
      data: [
        {
          schoolId: school.id,
          gradeLevel: "Primary (Grade 1-5)",
          annualTuition: data.minAnnualFee,
          admissionFee: Math.round(data.minAnnualFee * 0.2),
          feeFrequency: "QUARTERLY",
          notes: "Includes textbooks and basic extracurricular programs",
        },
        {
          schoolId: school.id,
          gradeLevel: "Senior Secondary (Grade 11-12)",
          annualTuition: data.maxAnnualFee,
          admissionFee: Math.round(data.maxAnnualFee * 0.2),
          feeFrequency: "QUARTERLY",
          notes: "Includes specialized laboratory fees and career counseling",
        },
      ],
    });

    // 7. Store verification documents metadata
    if (data.documents && data.documents.length > 0) {
      await tx.schoolDocument.createMany({
        data: data.documents.map((doc) => ({
          schoolId: school.id,
          documentType: doc.documentType,
          title: doc.title,
          fileName: doc.fileName,
          fileUrl: doc.fileUrl || `firebase-storage://${doc.storageKey}`,
          fileSizeKb: doc.fileSizeKb,
          mimeType: doc.mimeType || "application/pdf",
          verificationStatus: "PENDING",
        })),
      });
    }

    // 8. Add Status History
    await tx.applicationStatusHistory.create({
      data: {
        schoolId: school.id,
        fromStatus: null,
        toStatus: "SUBMITTED",
        changedByUserId: representativeUserId,
        reason: "Initial onboarding application submitted by school representative",
      },
    });

    return school;
  });
}

export async function getApplicationsForRepresentative(userId: string) {
  const memberships = await prisma.schoolMembership.findMany({
    where: { userId },
    include: {
      school: {
        include: {
          campus: true,
          documents: {
            orderBy: { uploadedAt: "desc" },
          },
          fees: true,
          facilities: true,
          gradeOfferings: true,
          statusHistory: {
            orderBy: { createdAt: "desc" },
            include: { changedBy: true },
          },
          reviews: {
            orderBy: { createdAt: "desc" },
            include: { reviewer: true },
          },
        },
      },
    },
    orderBy: {
      school: {
        updatedAt: "desc",
      },
    },
  });

  return memberships.map((m) => m.school);
}

export async function getApplicationForRepresentative(userId: string) {
  const schools = await getApplicationsForRepresentative(userId);
  return schools[0] || null;
}

export async function resubmitApplicationWithCorrections(
  input: CorrectionResubmissionInput,
  userId: string
) {
  return await prisma.$transaction(async (tx) => {
    const existing = await tx.school.findUnique({
      where: { id: input.schoolId },
      select: { status: true },
    });

    if (!existing) {
      throw new Error("School application not found");
    }

    const school = await tx.school.update({
      where: { id: input.schoolId },
      data: {
        status: "SUBMITTED",
        ...(input.tagline && { tagline: input.tagline }),
        ...(input.description && { description: input.description }),
        ...(input.minAnnualFee && { minAnnualFee: input.minAnnualFee }),
        ...(input.maxAnnualFee && { maxAnnualFee: input.maxAnnualFee }),
      },
    });

    if (input.newDocument) {
      await tx.schoolDocument.create({
        data: {
          schoolId: input.schoolId,
          documentType: input.newDocument.documentType,
          title: input.newDocument.title,
          fileName: input.newDocument.fileName,
          fileUrl: input.newDocument.fileUrl || `firebase-storage://${input.newDocument.storageKey}`,
          fileSizeKb: input.newDocument.fileSizeKb,
          mimeType: input.newDocument.mimeType,
          verificationStatus: "PENDING",
        },
      });
    }

    await tx.applicationStatusHistory.create({
      data: {
        schoolId: input.schoolId,
        fromStatus: existing.status,
        toStatus: "SUBMITTED",
        changedByUserId: userId,
        reason: input.notes,
      },
    });

    return school;
  });
}
