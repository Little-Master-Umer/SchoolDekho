import prisma from "@/lib/prisma";
import {
  BookCampusAppointmentInput,
  UpdateAppointmentStatusInput,
  CreateSchoolInquiryInput,
  RespondSchoolInquiryInput,
} from "@/lib/validation/school";

export async function createCampusAppointment(
  input: BookCampusAppointmentInput,
  parentUserId?: string
) {
  const school = await prisma.school.findFirst({
    where: { id: input.schoolId, status: "APPROVED" },
    select: { id: true, slug: true, name: true },
  });

  if (!school) {
    throw new Error("Verified school not found for campus appointment");
  }

  const randomCode = Math.floor(1000 + Math.random() * 9000);
  const referenceCode = `SD-VST-${randomCode}`;

  const appointment = await prisma.campusAppointment.create({
    data: {
      referenceCode,
      schoolId: input.schoolId,
      parentUserId: parentUserId || null,
      parentName: input.parentName.trim(),
      parentEmail: input.parentEmail.trim(),
      parentPhone: input.parentPhone.trim(),
      childName: input.childName?.trim() || null,
      targetGrade: input.targetGrade,
      preferredWindow: input.preferredWindow,
      preferredDate: input.preferredDate,
      notes: input.notes?.trim() || null,
      status: "REQUESTED",
    },
    include: {
      school: {
        select: { id: true, name: true, slug: true, city: true },
      },
    },
  });

  return appointment;
}

export async function getAppointmentsForParent(parentUserId: string) {
  return await prisma.campusAppointment.findMany({
    where: { parentUserId },
    include: {
      school: {
        select: {
          id: true,
          slug: true,
          name: true,
          city: true,
          state: true,
          address: true,
          coverImage: true,
          boardCurriculum: true,
          phone: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function cancelAppointmentByParent(
  appointmentId: string,
  parentUserId: string
) {
  const existing = await prisma.campusAppointment.findFirst({
    where: { id: appointmentId, parentUserId },
    include: { school: { select: { slug: true } } },
  });

  if (!existing) {
    throw new Error("Appointment not found");
  }

  return await prisma.campusAppointment.update({
    where: { id: appointmentId },
    data: {
      status: "CANCELLED",
    },
    include: { school: { select: { slug: true } } },
  });
}

export async function getSchoolRepresentativeDashboardData(
  repUserId: string,
  selectedSchoolId?: string
) {
  const memberships = await prisma.schoolMembership.findMany({
    where: { userId: repUserId },
    include: {
      school: {
        select: {
          id: true,
          name: true,
          slug: true,
          city: true,
          status: true,
          boardCurriculum: true,
        },
      },
    },
  });

  const schools = memberships.map((m) => m.school);
  const schoolIds = schools.map((s) => s.id);

  if (schoolIds.length === 0) {
    return {
      schools: [],
      appointments: [],
      inquiries: [],
      metrics: {
        totalAppointments: 0,
        requestedAppointments: 0,
        confirmedAppointments: 0,
        openInquiries: 0,
      },
    };
  }

  const filterIds =
    selectedSchoolId && schoolIds.includes(selectedSchoolId)
      ? [selectedSchoolId]
      : schoolIds;

  const [appointments, inquiries] = await Promise.all([
    prisma.campusAppointment.findMany({
      where: { schoolId: { in: filterIds } },
      include: {
        school: {
          select: { id: true, name: true, slug: true, city: true, status: true },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.schoolInquiry.findMany({
      where: { schoolId: { in: filterIds } },
      include: {
        school: {
          select: { id: true, name: true, slug: true, city: true },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const metrics = {
    totalAppointments: appointments.length,
    requestedAppointments: appointments.filter((a) => a.status === "REQUESTED").length,
    confirmedAppointments: appointments.filter((a) => a.status === "CONFIRMED" || a.status === "RESCHEDULED").length,
    openInquiries: inquiries.filter((i) => i.status === "OPEN").length,
  };

  return {
    schools,
    appointments,
    inquiries,
    metrics,
  };
}

export async function updateAppointmentBySchoolRep(
  input: UpdateAppointmentStatusInput,
  repUserId: string
) {
  const existing = await prisma.campusAppointment.findUnique({
    where: { id: input.appointmentId },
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

  if (!existing) {
    throw new Error("Appointment not found");
  }

  if (existing.school.memberships.length === 0) {
    throw new Error("Unauthorized: you do not manage this campus");
  }

  return await prisma.campusAppointment.update({
    where: { id: input.appointmentId },
    data: {
      status: input.status,
      confirmedSlot: input.confirmedSlot?.trim() || existing.confirmedSlot,
      schoolResponseNote: input.schoolResponseNote?.trim() || existing.schoolResponseNote,
    },
    include: {
      school: { select: { slug: true } },
    },
  });
}

export async function createSchoolInquiry(
  input: CreateSchoolInquiryInput,
  parentUserId?: string
) {
  const school = await prisma.school.findFirst({
    where: { id: input.schoolId, status: "APPROVED" },
    select: { id: true },
  });

  if (!school) {
    throw new Error("Verified school not found");
  }

  return await prisma.schoolInquiry.create({
    data: {
      schoolId: input.schoolId,
      parentUserId: parentUserId || null,
      parentName: input.parentName.trim(),
      parentEmail: input.parentEmail.trim(),
      parentPhone: input.parentPhone?.trim() || null,
      subject: input.subject.trim(),
      message: input.message.trim(),
      status: "OPEN",
    },
    include: {
      school: { select: { name: true, slug: true } },
    },
  });
}

export async function getInquiriesForParent(parentUserId: string) {
  return await prisma.schoolInquiry.findMany({
    where: { parentUserId },
    include: {
      school: {
        select: {
          id: true,
          slug: true,
          name: true,
          city: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function respondToInquiryBySchoolRep(
  input: RespondSchoolInquiryInput,
  repUserId: string
) {
  const existing = await prisma.schoolInquiry.findUnique({
    where: { id: input.inquiryId },
    include: {
      school: {
        select: {
          slug: true,
          memberships: {
            where: { userId: repUserId },
            select: { id: true },
          },
        },
      },
    },
  });

  if (!existing) {
    throw new Error("Inquiry not found");
  }

  if (existing.school.memberships.length === 0) {
    throw new Error("Unauthorized: you do not manage this campus");
  }

  return await prisma.schoolInquiry.update({
    where: { id: input.inquiryId },
    data: {
      responseText: input.responseText.trim(),
      status: input.status,
      respondedAt: new Date(),
    },
    include: {
      school: { select: { slug: true } },
    },
  });
}
