import {
  collection,
  collectionGroup,
  doc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type DocumentData,
  type QueryDocumentSnapshot,
} from "firebase/firestore";
import { z } from "zod";
import {
  CreateSchoolInquirySchema,
  RespondSchoolInquirySchema,
  type CreateSchoolInquiryInput,
  type RespondSchoolInquiryInput,
} from "@/lib/validation/school";
import { getFirebaseClient } from "@/lib/firebase/client";
import { requireFirebaseUser } from "@/lib/firebase/authorization";
import { getRepresentativeApplications } from "@/lib/firebase/applicationPortalRepository";
import {
  getPublishedSchoolReviews,
  type PublicSchoolReview,
} from "@/lib/firebase/reviewPortalRepository";

const TourSlotSchema = z.enum([
  "MORNING_0930",
  "MIDDAY_1130",
  "AFTERNOON_1400",
]);

const TourBookingSchema = z
  .object({
    userId: z.string().min(1),
    schoolId: z.string().min(1).max(128).regex(/^[a-zA-Z0-9_-]+$/),
    schoolName: z.string().min(3).max(120),
    city: z.string().min(2).max(60),
    parentName: z.string().min(2).max(80),
    parentPhone: z.string().min(7).max(25),
    parentEmail: z.string().min(5).max(100),
    studentGrade: z.string().min(2).max(40),
    preferredDate: z.string().min(4).max(30),
    preferredSlot: TourSlotSchema,
    notes: z.string().max(400).optional(),
    status: z.enum(["REQUESTED", "CONFIRMED", "CANCELLED"]),
    createdAt: z.date(),
    updatedAt: z.date(),
    referenceCode: z.string().max(30).optional(),
  })
  .strict();

const SchoolInquirySchema = z
  .object({
    schoolId: z.string().min(1),
    parentUserId: z.string().min(1),
    parentName: z.string().min(2).max(80),
    parentEmail: z.string().min(5).max(100),
    parentPhone: z.string().max(25),
    subject: z.string().min(4).max(140),
    message: z.string().min(15).max(1200),
    status: z.enum(["OPEN", "RESPONDED", "CLOSED"]),
    responseText: z.string().max(1200).optional(),
    createdAt: z.date(),
    updatedAt: z.date(),
  })
  .strict();

const TourRequestSchema = z.object({
  schoolId: z.string().min(1).max(128).regex(/^[a-zA-Z0-9_-]+$/),
  parentName: z.string().min(2).max(80),
  parentEmail: z.string().email().min(5).max(100),
  parentPhone: z.string().min(7).max(25),
  studentGrade: z.string().min(2).max(40),
  preferredDate: z.string().min(4).max(30),
  preferredSlot: TourSlotSchema,
  notes: z.string().max(400).optional(),
});

export interface PublicSchoolSummary {
  id: string;
  name: string;
  slug: string;
  city: string;
}

export interface ParentTourBooking {
  id: string;
  referenceCode: string;
  school: PublicSchoolSummary;
  parentName: string;
  parentPhone: string;
  parentEmail: string;
  studentGrade: string;
  targetGrade: string;
  preferredDate: string;
  preferredSlot: z.infer<typeof TourSlotSchema>;
  preferredWindow: string;
  confirmedSlot: string | null;
  childName: null;
  schoolResponseNote: null;
  notes?: string;
  status: "REQUESTED" | "CONFIRMED" | "CANCELLED";
  createdAt: Date;
  updatedAt: Date;
}

export interface SchoolInquiry {
  id: string;
  school: PublicSchoolSummary;
  parentUserId: string;
  parentName: string;
  parentEmail: string;
  parentPhone: string;
  subject: string;
  message: string;
  status: "OPEN" | "RESPONDED" | "CLOSED";
  responseText?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface SchoolRepresentativeDashboardData {
  schools: {
    id: string;
    name: string;
    slug: string;
    city: string;
    status: string;
    boardCurriculum: string;
  }[];
  appointments: (ParentTourBooking & { school: PublicSchoolSummary })[];
  inquiries: SchoolInquiry[];
  reviews: (PublicSchoolReview & { school: PublicSchoolSummary })[];
  metrics: {
    totalAppointments: number;
    requestedAppointments: number;
    confirmedAppointments: number;
    openInquiries: number;
  };
}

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
  throw new Error(`Firebase record has an invalid ${field} timestamp.`);
}

function mapApprovedSchool(
  snapshot: QueryDocumentSnapshot<DocumentData>
): PublicSchoolSummary {
  const data = snapshot.data();
  if (
    data.status !== "APPROVED" ||
    typeof data.name !== "string" ||
    typeof data.slug !== "string" ||
    typeof data.city !== "string"
  ) {
    throw new Error(`Published school ${snapshot.id} has invalid public fields.`);
  }
  return { id: snapshot.id, name: data.name, slug: data.slug, city: data.city };
}

async function getApprovedSchoolsById(): Promise<Map<string, PublicSchoolSummary>> {
  const { db } = getFirebaseClient();
  const snapshot = await getDocs(
    query(collection(db, "schools"), where("status", "==", "APPROVED"))
  );
  return new Map(
    snapshot.docs.map((schoolSnapshot) => [
      schoolSnapshot.id,
      mapApprovedSchool(schoolSnapshot),
    ])
  );
}

function mapTourBooking(
  snapshot: QueryDocumentSnapshot<DocumentData>,
  schools: Map<string, PublicSchoolSummary>
): ParentTourBooking {
  const data = snapshot.data();
  const record = TourBookingSchema.parse({
    ...data,
    createdAt: readTimestamp(data.createdAt, "createdAt"),
    updatedAt: readTimestamp(data.updatedAt, "updatedAt"),
  });
  const school = schools.get(record.schoolId) ?? {
    id: record.schoolId,
    name: record.schoolName,
    slug: "",
    city: record.city,
  };
  return {
    id: snapshot.id,
    referenceCode: record.referenceCode || `SD-VST-${snapshot.id.slice(0, 8)}`,
    school,
    parentName: record.parentName,
    parentPhone: record.parentPhone,
    parentEmail: record.parentEmail,
    studentGrade: record.studentGrade,
    targetGrade: record.studentGrade,
    preferredDate: record.preferredDate,
    preferredSlot: record.preferredSlot,
    preferredWindow: formatTourSlot(record.preferredSlot),
    confirmedSlot:
      record.status === "CONFIRMED"
        ? `${record.preferredDate} • ${formatTourSlot(record.preferredSlot)}`
        : null,
    childName: null,
    schoolResponseNote: null,
    notes: record.notes,
    status: record.status,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  };
}

function mapInquiry(
  snapshot: QueryDocumentSnapshot<DocumentData>,
  schools: Map<string, PublicSchoolSummary>
): SchoolInquiry {
  const data = snapshot.data();
  const record = SchoolInquirySchema.parse({
    ...data,
    createdAt: readTimestamp(data.createdAt, "createdAt"),
    updatedAt: readTimestamp(data.updatedAt, "updatedAt"),
  });
  return {
    ...record,
    id: snapshot.id,
    school: schools.get(record.schoolId) ?? {
      id: record.schoolId,
      name: "School",
      slug: "",
      city: "",
    },
  };
}

export async function getParentPortalData(): Promise<{
  appointments: ParentTourBooking[];
  inquiries: SchoolInquiry[];
}> {
  const { user, db } = await requireFirebaseUser();
  const [bookingSnapshot, inquirySnapshot, schools] = await Promise.all([
    getDocs(collection(db, "users", user.uid, "tourBookings")),
    getDocs(
      query(
        collectionGroup(db, "inquiries"),
        where("parentUserId", "==", user.uid)
      )
    ),
    getApprovedSchoolsById(),
  ]);

  const appointments = bookingSnapshot.docs.map((snapshot) =>
    mapTourBooking(snapshot, schools)
  );
  const inquiries = inquirySnapshot.docs
    .filter((snapshot) => snapshot.ref.path.split("/")[0] === "schools")
    .map((snapshot) => mapInquiry(snapshot, schools));

  appointments.sort(
    (first, second) => second.createdAt.getTime() - first.createdAt.getTime()
  );
  inquiries.sort(
    (first, second) => second.createdAt.getTime() - first.createdAt.getTime()
  );
  return { appointments, inquiries };
}

export async function getSchoolRepresentativeDashboardData(
  selectedSchoolId?: string
): Promise<SchoolRepresentativeDashboardData> {
  const { db } = await requireFirebaseUser();
  const applications = await getRepresentativeApplications();
  const approvedSchools = applications
    .filter((school) => school.status === "APPROVED")
    .map((school) => ({
      id: school.id,
      name: school.name,
      slug: school.slug,
      city: school.city,
      status: school.status,
      boardCurriculum: school.boardCurriculum,
    }));
  const targetSchools =
    selectedSchoolId && approvedSchools.some((school) => school.id === selectedSchoolId)
      ? approvedSchools.filter((school) => school.id === selectedSchoolId)
      : approvedSchools;

  const approvedSchoolMap = await getApprovedSchoolsById();
  const schoolData = await Promise.all(
    targetSchools.map(async (school) => {
      const [bookingSnapshot, inquirySnapshot, reviewData] = await Promise.all([
        getDocs(
          query(
            collectionGroup(db, "tourBookings"),
            where("schoolId", "==", school.id)
          )
        ),
        getDocs(collection(db, "schools", school.id, "inquiries")),
        getPublishedSchoolReviews(school.id),
      ]);
      return {
        school,
        appointments: bookingSnapshot.docs
          .filter((snapshot) => snapshot.ref.path.split("/")[0] === "users")
          .map((snapshot) => mapTourBooking(snapshot, approvedSchoolMap)),
        inquiries: inquirySnapshot.docs.map((snapshot) =>
          mapInquiry(snapshot, approvedSchoolMap)
        ),
        reviews: reviewData.reviews.map((review) => ({
          ...review,
          school: {
            id: school.id,
            name: school.name,
            slug: school.slug,
            city: school.city,
          },
        })),
      };
    })
  );
  const appointments = schoolData
    .flatMap((result) => result.appointments)
    .sort(
      (first, second) =>
        second.createdAt.getTime() - first.createdAt.getTime()
    );
  const inquiries = schoolData
    .flatMap((result) => result.inquiries)
    .sort(
      (first, second) =>
        second.createdAt.getTime() - first.createdAt.getTime()
    );
  const reviews = schoolData.flatMap((result) => result.reviews);

  return {
    schools: approvedSchools,
    appointments,
    inquiries,
    reviews,
    metrics: {
      totalAppointments: appointments.length,
      requestedAppointments: appointments.filter(
        (appointment) => appointment.status === "REQUESTED"
      ).length,
      confirmedAppointments: appointments.filter(
        (appointment) => appointment.status === "CONFIRMED"
      ).length,
      openInquiries: inquiries.filter((inquiry) => inquiry.status === "OPEN")
        .length,
    },
  };
}

export async function createFirebaseTourBooking(
  input: {
    schoolId: string;
    parentName: string;
    parentEmail: string;
    parentPhone: string;
    studentGrade: string;
    preferredDate: string;
    preferredSlot: z.infer<typeof TourSlotSchema>;
    notes?: string;
  }
): Promise<{ id: string; referenceCode: string }> {
  const validated = TourRequestSchema.parse(input);
  const { user, db } = await requireFirebaseUser();
  const schools = await getApprovedSchoolsById();
  const school = schools.get(validated.schoolId);
  if (!school) throw new Error("The selected school is not currently published.");

  const bookingRef = doc(collection(db, "users", user.uid, "tourBookings"));
  const referenceCode = `SD-VST-${bookingRef.id.slice(0, 8).toUpperCase()}`;
  const now = new Date();
  const record = TourBookingSchema.parse({
    userId: user.uid,
    schoolId: school.id,
    schoolName: school.name,
    city: school.city,
    parentName: input.parentName.trim(),
    parentPhone: input.parentPhone.trim(),
    parentEmail: input.parentEmail.trim(),
    studentGrade: input.studentGrade.trim(),
    preferredDate: input.preferredDate,
    preferredSlot: input.preferredSlot,
    ...(input.notes?.trim() ? { notes: input.notes.trim() } : {}),
    status: "REQUESTED",
    createdAt: now,
    updatedAt: now,
    referenceCode,
  });

  await setDoc(bookingRef, {
    ...record,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return { id: bookingRef.id, referenceCode };
}

export async function cancelFirebaseTourBooking(
  bookingId: string
): Promise<void> {
  const { user, db } = await requireFirebaseUser();
  const bookingRef = doc(db, "users", user.uid, "tourBookings", bookingId);
  await updateDoc(bookingRef, {
    status: "CANCELLED",
    updatedAt: serverTimestamp(),
  });
}

export async function updateFirebaseTourBooking(input: {
  schoolId: string;
  bookingId: string;
  status: "CONFIRMED" | "CANCELLED";
  preferredDate: string;
  preferredSlot: z.infer<typeof TourSlotSchema>;
}): Promise<void> {
  const validated = z
    .object({
      schoolId: z.string().min(1),
      bookingId: z.string().min(1),
      status: z.enum(["CONFIRMED", "CANCELLED"]),
      preferredDate: z.string().min(4).max(30),
      preferredSlot: TourSlotSchema,
    })
    .parse(input);
  const { db } = await requireFirebaseUser();
  const snapshot = await getDocs(
    query(
      collectionGroup(db, "tourBookings"),
      where("schoolId", "==", validated.schoolId)
    )
  );
  const booking = snapshot.docs.find(
    (entry) =>
      entry.id === validated.bookingId &&
      entry.ref.path.split("/")[0] === "users"
  );
  if (!booking) throw new Error("Campus visit request not found.");

  await updateDoc(booking.ref, {
    status: validated.status,
    preferredDate: validated.preferredDate,
    preferredSlot: validated.preferredSlot,
    updatedAt: serverTimestamp(),
  });
}

export async function createFirebaseSchoolInquiry(
  input: CreateSchoolInquiryInput
): Promise<string> {
  const { user, db } = await requireFirebaseUser();
  const validated = CreateSchoolInquirySchema.parse(input);
  const schools = await getApprovedSchoolsById();
  if (!schools.has(validated.schoolId)) {
    throw new Error("The selected school is not currently published.");
  }
  const inquiryRef = doc(
    collection(db, "schools", validated.schoolId, "inquiries")
  );
  const now = new Date();
  const record = SchoolInquirySchema.parse({
    schoolId: validated.schoolId,
    parentUserId: user.uid,
    parentName: validated.parentName.trim(),
    parentEmail: validated.parentEmail.trim(),
    parentPhone: validated.parentPhone?.trim() || user.phoneNumber || "",
    subject: validated.subject.trim(),
    message: validated.message.trim(),
    status: "OPEN",
    createdAt: now,
    updatedAt: now,
  });
  await setDoc(inquiryRef, {
    ...record,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return inquiryRef.id;
}

export async function respondToFirebaseInquiry(
  input: RespondSchoolInquiryInput & { schoolId: string }
): Promise<void> {
  const validated = RespondSchoolInquirySchema.parse(input);
  const schoolId = z.string().min(1).parse(input.schoolId);
  const { db } = await requireFirebaseUser();
  await updateDoc(
    doc(db, "schools", schoolId, "inquiries", validated.inquiryId),
    {
      responseText: validated.responseText.trim(),
      status: validated.status,
      updatedAt: serverTimestamp(),
    }
  );
}

export function formatTourSlot(slot: string): string {
  switch (slot) {
    case "MORNING_0930":
      return "Morning (9:30 AM)";
    case "MIDDAY_1130":
      return "Midday (11:30 AM)";
    case "AFTERNOON_1400":
      return "Afternoon (2:00 PM)";
    default:
      return slot;
  }
}
