import {
  collection,
  collectionGroup,
  deleteField,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  where,
  writeBatch,
  type DocumentData,
  type DocumentSnapshot,
  type QueryDocumentSnapshot,
} from "firebase/firestore";
import {
  AdminReviewDecisionSchema,
  DocumentVerificationSchema,
  type AdminReviewDecisionInput,
} from "@/lib/validation/school";
import { getFirebaseClient } from "@/lib/firebase/client";
import {
  requireFirebaseAdmin,
  requireFirebaseUser,
} from "@/lib/firebase/authorization";
import {
  projectApprovedSchoolToPublicRecord,
  SchoolRecordSchema,
  type SchoolRecord,
} from "@/lib/firebase/schoolSchema";

export interface ApplicationPortalDocument {
  id: string;
  title: string;
  documentType: string;
  fileName: string;
  fileSizeKb: number;
  fileUrl: string;
  verificationStatus: "PENDING" | "VERIFIED" | "REJECTED";
  rejectionReason?: string;
}

export interface ApplicationStatusHistoryItem {
  id: string;
  fromStatus: string;
  toStatus: string;
  reason: string;
  actorRole: string;
  createdAt: Date;
  changedBy: { name: string; role: string };
}

export type ApplicationPortalSchool = Omit<
  SchoolRecord,
  "documents" | "facilities"
> & {
  id: string;
  ownerUid: string;
  state: string;
  pincode: string;
  phone: string;
  email: string;
  boardCurriculum: string;
  description: string;
  isFeatured: boolean;
  genderPolicy: string;
  campusSizeAcres: number | null;
  documents: ApplicationPortalDocument[];
  statusHistory: ApplicationStatusHistoryItem[];
  fees: {
    id: string;
    gradeLevel: string;
    annualTuition: number;
    admissionFee: number;
    feeFrequency: string;
  }[];
  gradeOfferings: { id: string; gradeLevel: string }[];
  facilities: {
    id: string;
    name: string;
    category: string;
    isHighlighted: boolean;
  }[];
  memberships: {
    user: { name: string; email: string; phone: string; designation: string };
  }[];
  reviews: {
    id: string;
    decision: string;
    reason?: string;
    internalNotes?: string;
    createdAt: Date;
    reviewer?: { name: string };
  }[];
  campus: null;
};

export interface ApplicationMetrics {
  total: number;
  submitted: number;
  underReview: number;
  actionRequired: number;
  approved: number;
  rejected: number;
  suspended: number;
  pendingActionCount: number;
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
  throw new Error(`School application has an invalid ${field} timestamp.`);
}

function readSchoolRecord(
  snapshot: DocumentSnapshot<DocumentData>
): SchoolRecord {
  const raw = snapshot.data();
  if (!raw) throw new Error("School application data is unavailable.");
  return SchoolRecordSchema.parse({
    ...raw,
    createdAt: readTimestamp(raw.createdAt, "createdAt"),
    updatedAt: readTimestamp(raw.updatedAt, "updatedAt"),
  });
}

function isPrivateSchoolPath(path: string): boolean {
  const segments = path.split("/");
  return segments.length === 4 && segments[0] === "users" && segments[2] === "schools";
}

function mapApplication(
  id: string,
  record: SchoolRecord,
  history: ApplicationStatusHistoryItem[] = []
): ApplicationPortalSchool {
  const separator = record.area.lastIndexOf(", ");
  const area =
    separator === -1 ? record.area : record.area.slice(0, separator);
  const state =
    separator === -1 ? "" : record.area.slice(separator + 2);
  const facilities = record.facilities.map((facility, index) => {
    const categorySeparator = facility.indexOf("::");
    return {
      id: `${id}-facility-${index}`,
      category:
        categorySeparator === -1
          ? "INFRASTRUCTURE"
          : facility.slice(0, categorySeparator),
      name:
        categorySeparator === -1
          ? facility
          : facility.slice(categorySeparator + 2),
      isHighlighted: index < 4,
    };
  });
  const documents = record.documents.map((document, index) => ({
    id: `document-${index}`,
    title: document.docType,
    documentType: document.docType,
    fileName: document.fileName,
    fileSizeKb: document.fileSizeKb,
    fileUrl: `firebase-storage://${document.storageKey}`,
    verificationStatus: document.status,
    ...(document.flagNote ? { rejectionReason: document.flagNote } : {}),
  }));

  return {
    ...record,
    id,
    ownerUid: record.userId,
    area,
    state,
    pincode: record.postalCode,
    phone: record.contactPhone,
    email: record.contactEmail,
    boardCurriculum: record.curricula.join(", "),
    description: record.overview,
    isFeatured: record.featured,
    genderPolicy: "Not specified",
    campusSizeAcres: null,
    documents,
    statusHistory: history,
    fees: [
      {
        id: `${id}-min`,
        gradeLevel: "Published annual fee range (minimum)",
        annualTuition: record.minAnnualFee,
        admissionFee: record.admissionFee,
        feeFrequency: record.billingCycle,
      },
      ...(record.maxAnnualFee !== record.minAnnualFee
        ? [
            {
              id: `${id}-max`,
              gradeLevel: "Published annual fee range (maximum)",
              annualTuition: record.maxAnnualFee,
              admissionFee: record.admissionFee,
              feeFrequency: record.billingCycle,
            },
          ]
        : []),
    ],
    gradeOfferings: record.grades.map((gradeLevel, index) => ({
      id: `${id}-grade-${index}`,
      gradeLevel,
    })),
    facilities,
    memberships: [
      {
        user: {
          name: "School representative",
          email: record.contactEmail,
          phone: record.contactPhone,
          designation: "Institutional contact",
        },
      },
    ],
    reviews: [],
    campus: null,
  };
}

async function getStatusHistory(
  userId: string,
  schoolId: string
): Promise<ApplicationStatusHistoryItem[]> {
  const { db } = getFirebaseClient();
  const snapshot = await getDocs(
    query(
      collection(db, "users", userId, "statusHistory"),
      where("schoolId", "==", schoolId)
    )
  );

  return snapshot.docs
    .map((entry) => {
      const data = entry.data();
      return {
        id: entry.id,
        fromStatus: data.fromStatus,
        toStatus: data.toStatus,
        reason: data.notes,
        actorRole: data.actorRole,
        createdAt: readTimestamp(data.createdAt, "statusHistory.createdAt"),
        changedBy: {
          name:
            data.actorRole === "PLATFORM_ADMIN"
              ? "Platform administrator"
              : data.actorRole === "SCHOOL_REPRESENTATIVE"
                ? "School representative"
                : "Platform system",
          role: data.actorRole,
        },
      };
    })
    .sort((first, second) => second.createdAt.getTime() - first.createdAt.getTime());
}

function privateSchoolSnapshots(
  snapshots: QueryDocumentSnapshot<DocumentData>[]
): QueryDocumentSnapshot<DocumentData>[] {
  return snapshots.filter((snapshot) => isPrivateSchoolPath(snapshot.ref.path));
}

export async function getAdminApplications(
  filterStatus?: string,
  search?: string
): Promise<{ metrics: ApplicationMetrics; applications: ApplicationPortalSchool[] }> {
  const { db } = await requireFirebaseAdmin();
  const snapshot = await getDocs(collectionGroup(db, "schools"));
  const records = privateSchoolSnapshots(snapshot.docs).map((schoolSnapshot) => ({
    snapshot: schoolSnapshot,
    record: readSchoolRecord(schoolSnapshot),
  }));
  const metrics: ApplicationMetrics = {
    total: records.length,
    submitted: records.filter(({ record }) => record.status === "SUBMITTED").length,
    underReview: records.filter(({ record }) => record.status === "UNDER_REVIEW").length,
    actionRequired: records.filter(({ record }) => record.status === "ACTION_REQUIRED").length,
    approved: records.filter(({ record }) => record.status === "APPROVED").length,
    rejected: records.filter(({ record }) => record.status === "REJECTED").length,
    suspended: records.filter(({ record }) => record.status === "SUSPENDED").length,
    pendingActionCount: records.filter(({ record }) =>
      ["SUBMITTED", "UNDER_REVIEW", "ACTION_REQUIRED"].includes(record.status)
    ).length,
  };
  const normalizedSearch = search?.trim().toLowerCase();
  const applications = records
    .filter(({ record }) =>
      !filterStatus || filterStatus === "ALL" || record.status === filterStatus
    )
    .filter(({ record }) =>
      !normalizedSearch ||
      [
        record.name,
        record.city,
        record.contactEmail,
        record.curricula.join(" "),
      ].some((value) => value.toLowerCase().includes(normalizedSearch))
    )
    .sort((first, second) =>
      second.record.createdAt.getTime() - first.record.createdAt.getTime()
    )
    .map(({ snapshot: schoolSnapshot, record }) =>
      mapApplication(schoolSnapshot.id, record)
    );

  return { metrics, applications };
}

export async function getAdminApplicationDossier(
  schoolId: string,
  ownerUid?: string
): Promise<ApplicationPortalSchool | null> {
  const { db } = await requireFirebaseAdmin();
  let schoolSnapshot: DocumentSnapshot<DocumentData> | undefined;

  if (ownerUid) {
    const candidate = await getDoc(
      doc(db, "users", ownerUid, "schools", schoolId)
    );
    if (candidate.exists() && candidate.data().userId === ownerUid) {
      schoolSnapshot = candidate;
    }
  } else {
    const snapshots = await getDocs(collectionGroup(db, "schools"));
    schoolSnapshot = privateSchoolSnapshots(snapshots.docs).find(
      (snapshot) => snapshot.id === schoolId
    );
  }

  if (!schoolSnapshot) return null;
  const record = readSchoolRecord(schoolSnapshot);
  const history = await getStatusHistory(record.userId, schoolId);
  return mapApplication(schoolId, record, history);
}

export async function getRepresentativeApplications(): Promise<
  ApplicationPortalSchool[]
> {
  const { user, db } = await requireFirebaseUser();
  const snapshot = await getDocs(collection(db, "users", user.uid, "schools"));
  const applications = await Promise.all(
    snapshot.docs.map(async (schoolSnapshot) => {
      const record = readSchoolRecord(schoolSnapshot);
      const history = await getStatusHistory(user.uid, schoolSnapshot.id);
      return mapApplication(schoolSnapshot.id, record, history);
    })
  );

  return applications.sort(
    (first, second) => second.updatedAt.getTime() - first.updatedAt.getTime()
  );
}

export async function executeFirebaseApplicationDecision(
  input: AdminReviewDecisionInput
): Promise<void> {
  const validated = AdminReviewDecisionSchema.parse(input);
  const { user, db } = await requireFirebaseAdmin();
  const snapshots = await getDocs(collectionGroup(db, "schools"));
  const schoolSnapshot = privateSchoolSnapshots(snapshots.docs).find(
    (snapshot) => snapshot.id === validated.schoolId
  );
  if (!schoolSnapshot) throw new Error("School application not found.");

  const record = readSchoolRecord(schoolSnapshot);
  const now = new Date();
  const batch = writeBatch(db);
  const schoolUpdates: Record<string, unknown> = {
    status: validated.decision,
    updatedAt: serverTimestamp(),
    actionReason:
      validated.decision === "ACTION_REQUIRED" ||
      validated.decision === "REJECTED"
        ? validated.reason?.trim()
        : deleteField(),
  };
  if (validated.internalNotes?.trim()) {
    schoolUpdates.internalNotes = validated.internalNotes.trim();
  }
  batch.update(schoolSnapshot.ref, schoolUpdates);
  const historyRef = doc(
    collection(db, "users", record.userId, "statusHistory")
  );
  batch.set(historyRef, {
    userId: record.userId,
    schoolId: validated.schoolId,
    schoolName: record.name,
    fromStatus: record.status,
    toStatus: validated.decision,
    actorRole: "PLATFORM_ADMIN",
    notes:
      validated.reason?.trim() ||
      `Status updated from ${record.status} to ${validated.decision}`,
    createdAt: serverTimestamp(),
  });

  const publicSchoolRef = doc(db, "schools", validated.schoolId);
  if (validated.decision === "APPROVED") {
    batch.set(
      publicSchoolRef,
      projectApprovedSchoolToPublicRecord(
        { ...record, status: "APPROVED", updatedAt: now },
        record.userId
      )
    );
  } else if (record.status === "APPROVED") {
    batch.delete(publicSchoolRef);
  }

  await batch.commit();
}

export async function updateFirebaseDocumentStatus(
  schoolId: string,
  ownerUid: string,
  documentId: string,
  verificationStatus: "VERIFIED" | "REJECTED" | "PENDING",
  rejectionReason?: string
): Promise<void> {
  const validated = DocumentVerificationSchema.parse({
    schoolId,
    documentId,
    verificationStatus,
    rejectionReason,
  });
  const { db } = await requireFirebaseAdmin();
  const match = /^document-(\d+)$/.exec(validated.documentId);
  if (!match) throw new Error("Invalid school document identifier.");
  const index = Number(match[1]);
  const schoolRef = doc(db, "users", ownerUid, "schools", schoolId);
  const schoolSnapshot = await getDoc(schoolRef);
  if (!schoolSnapshot.exists()) throw new Error("School application not found.");

  const record = SchoolRecordSchema.parse({
    ...schoolSnapshot.data(),
    createdAt: readTimestamp(schoolSnapshot.data().createdAt, "createdAt"),
    updatedAt: readTimestamp(schoolSnapshot.data().updatedAt, "updatedAt"),
  });
  if (index < 0 || index >= record.documents.length) {
    throw new Error("School document not found.");
  }
  const documents = record.documents.map((document, documentIndex) => {
    if (documentIndex !== index) return document;
    const { flagNote: _flagNote, ...metadata } = document;
    return {
      ...metadata,
      status: validated.verificationStatus,
      ...(validated.verificationStatus === "REJECTED"
        ? { flagNote: validated.rejectionReason?.trim() }
        : {}),
    };
  });

  const batch = writeBatch(db);
  batch.update(schoolRef, { documents, updatedAt: serverTimestamp() });
  await batch.commit();
}
