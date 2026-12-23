import { doc, getDoc } from "firebase/firestore";
import { getFirebaseClient } from "@/lib/firebase/client";
import { isBootstrapAdmin } from "@/lib/firebase/roles";

export async function requireFirebaseUser() {
  const { auth, db } = getFirebaseClient();
  const user = auth.currentUser;
  if (!user) throw new Error("Sign in with Google to access this feature.");
  return { user, db };
}

export async function requireFirebaseAdmin() {
  const { user, db } = await requireFirebaseUser();
  const adminRecord = await getDoc(doc(db, "admins", user.uid));
  if (!adminRecord.exists() && !isBootstrapAdmin(user)) {
    throw new Error("Only a verified platform administrator can access this feature.");
  }
  return { user, db };
}
