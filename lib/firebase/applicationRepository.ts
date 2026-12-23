import {
  collection,
  deleteField,
  doc,
  getDoc,
  serverTimestamp,
  updateDoc,
  writeBatch,
} from "firebase/firestore";
import {
  CorrectionResubmissionInput,
  CorrectionResubmissionSchema,
  FullSchoolApplicationInput,
  FullSchoolApplicationSchema,
} from "@/lib/validation/school";
import { getFirebaseClient } from "@/lib/firebase/client";
import { mapApplicationToSchoolRecord } from "@/lib/firebase/schoolSchema";

export async function createSchoolApplication(
  input: FullSchoolApplicationInput,
  userId: string,
  heroImageKey: string
): Promise<{ id: string; slug: string }> {
  const { auth, db } = getFirebaseClient();
  const user = auth.currentUser;
  if (!user || user.uid !== userId) {
    throw new Error("Sign in with the representative Google account to submit.");
  }

  const application = FullSchoolApplicationSchema.parse(input);
  const schoolId = crypto.randomUUID();
  const slugBase = application.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
  const slug = `${slugBase}-${schoolId.slice(0, 8)}`;
  const now = new Date();
  const school = mapApplicationToSchoolRecord(application, {
    userId,
    slug,
    heroImageKey,
    createdAt: now,
    updatedAt: now,
  });

  const schoolRef = doc(db, "users", userId, "schools", schoolId);
  const historyRef = doc(collection(db, "users", userId, "statusHistory"));
  const batch = writeBatch(db);

  batch.set(schoolRef, {
    ...school,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  batch.set(historyRef, {
    userId,
    schoolId,
    schoolName: school.name,
    fromStatus: "NEW",
    toStatus: "SUBMITTED",
    actorRole: "SCHOOL_REPRESENTATIVE",
    notes: "Initial onboarding application submitted by school representative",
    createdAt: serverTimestamp(),
  });

  await batch.commit();
  return { id: schoolId, slug };
}

export async function resubmitSchoolCorrections(
  input: CorrectionResubmissionInput,
  userId: string
): Promise<void> {
  const validated = CorrectionResubmissionSchema.parse(input);
  const { auth, db } = getFirebaseClient();
  const user = auth.currentUser;
  if (!user || user.uid !== userId) {
    throw new Error("Sign in with the representative Google account to resubmit.");
  }

  const schoolRef = doc(db, "users", userId, "schools", validated.schoolId);
  const schoolSnapshot = await getDoc(schoolRef);
  if (!schoolSnapshot.exists()) {
    throw new Error("School application not found.");
  }

  const existing = schoolSnapshot.data();
  if (existing.userId !== userId || existing.status !== "ACTION_REQUIRED") {
    throw new Error("This application is not awaiting representative corrections.");
  }

  const currentDocuments = Array.isArray(existing.documents)
    ? existing.documents
    : [];
  const documents = validated.newDocument
    ? [
        ...currentDocuments,
        {
          docType: validated.newDocument.documentType,
          fileName: validated.newDocument.fileName,
          fileSizeKb: validated.newDocument.fileSizeKb,
          status: "PENDING",
          storageKey: validated.newDocument.storageKey,
        },
      ]
    : currentDocuments;

  if (documents.length > 8) {
    throw new Error("A school application can contain at most 8 documents.");
  }

  const updates = {
    status: "SUBMITTED",
    updatedAt: serverTimestamp(),
    actionReason: deleteField(),
    documents,
    ...(validated.tagline && { tagline: validated.tagline }),
    ...(validated.description && { overview: validated.description }),
    ...(validated.minAnnualFee !== undefined && {
      minAnnualFee: validated.minAnnualFee,
    }),
    ...(validated.maxAnnualFee !== undefined && {
      maxAnnualFee: validated.maxAnnualFee,
    }),
  };

  if (
    updates.minAnnualFee !== undefined &&
    updates.maxAnnualFee !== undefined &&
    updates.maxAnnualFee < updates.minAnnualFee
  ) {
    throw new Error("Maximum annual fee cannot be less than minimum annual fee.");
  }

  const historyRef = doc(collection(db, "users", userId, "statusHistory"));
  const batch = writeBatch(db);
  batch.update(schoolRef, updates);
  batch.set(historyRef, {
    userId,
    schoolId: validated.schoolId,
    schoolName: existing.name,
    fromStatus: "ACTION_REQUIRED",
    toStatus: "SUBMITTED",
    actorRole: "SCHOOL_REPRESENTATIVE",
    notes: validated.notes,
    createdAt: serverTimestamp(),
  });
  await batch.commit();
}
