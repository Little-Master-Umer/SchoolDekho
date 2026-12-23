import {
  collectionGroup,
  doc,
  getDoc,
  getDocs,
  query,
  where,
  writeBatch,
} from "firebase/firestore";
import { getFirebaseClient } from "@/lib/firebase/client";
import { isBootstrapAdmin } from "@/lib/firebase/roles";
import { projectApprovedSchoolToPublicRecord } from "@/lib/firebase/schoolSchema";

const WRITE_BATCH_SIZE = 450;

export async function mirrorApprovedSchoolRecords(): Promise<number> {
  const { auth, db } = getFirebaseClient();
  const user = auth.currentUser;
  if (!user) {
    throw new Error("Sign in with the platform admin account to publish schools.");
  }

  const adminRecord = await getDoc(doc(db, "admins", user.uid));
  if (!adminRecord.exists() && !isBootstrapAdmin(user)) {
    throw new Error("Only a platform administrator can publish schools.");
  }

  const snapshot = await getDocs(
    query(collectionGroup(db, "schools"), where("status", "==", "APPROVED"))
  );
  const seenSchoolIds = new Set<string>();
  const publicRecords = snapshot.docs.flatMap((schoolSnapshot) => {
    const path = schoolSnapshot.ref.path.split("/");
    if (
      path.length !== 4 ||
      path[0] !== "users" ||
      path[2] !== "schools"
    ) {
      return [];
    }

    const [, ownerUid, , schoolId] = path;
    if (!/^[a-zA-Z0-9_-]{1,128}$/.test(schoolId)) {
      throw new Error(`School ${schoolId} has an invalid Firestore document ID.`);
    }
    if (seenSchoolIds.has(schoolId)) {
      throw new Error(`Multiple representatives have the school ID ${schoolId}.`);
    }
    seenSchoolIds.add(schoolId);

    return [
      {
        schoolId,
        publicRecord: projectApprovedSchoolToPublicRecord(
          schoolSnapshot.data(),
          ownerUid
        ),
      },
    ];
  });

  for (let start = 0; start < publicRecords.length; start += WRITE_BATCH_SIZE) {
    const batch = writeBatch(db);
    for (const record of publicRecords.slice(start, start + WRITE_BATCH_SIZE)) {
      batch.set(doc(db, "schools", record.schoolId), record.publicRecord);
    }
    await batch.commit();
  }

  return publicRecords.length;
}
