import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { getFirebaseClient } from "@/lib/firebase/client";

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
]);

export interface UploadedPrivateDocument {
  fileName: string;
  fileSizeKb: number;
  storageKey: string;
  mimeType: string;
}

export interface UploadedSchoolImage {
  imageKey: string;
  downloadUrl: string;
}

export async function uploadSchoolImage(
  file: File,
  userId: string
): Promise<UploadedSchoolImage> {
  if (!userId) {
    throw new Error("Sign in with Google before uploading school images.");
  }
  if (!file.type.startsWith("image/")) {
    throw new Error("School cover must be an image.");
  }
  if (file.size <= 0 || file.size > MAX_FILE_SIZE_BYTES) {
    throw new Error("School cover must be greater than 0 bytes and at most 10 MB.");
  }

  const imageKey = crypto.randomUUID();
  const { storage } = getFirebaseClient();
  const imageRef = ref(storage, `school-images/${userId}/${imageKey}`);
  await uploadBytes(imageRef, file, { contentType: file.type });

  return {
    imageKey,
    downloadUrl: await getDownloadURL(imageRef),
  };
}

export async function uploadPrivateDocument(
  file: File,
  userId: string
): Promise<UploadedPrivateDocument> {
  if (!userId) {
    throw new Error("Sign in with Google before uploading verification documents.");
  }
  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    throw new Error("Only PDF, PNG, and JPG certificates are accepted.");
  }
  if (file.size <= 0 || file.size > MAX_FILE_SIZE_BYTES) {
    throw new Error("Certificate size must be greater than 0 bytes and at most 10 MB.");
  }

  const safeFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 120);
  const storageKey = `private-documents/${userId}/${crypto.randomUUID()}-${safeFileName}`;
  const { storage } = getFirebaseClient();
  await uploadBytes(ref(storage, storageKey), file, {
    contentType: file.type,
    customMetadata: { userId },
  });

  return {
    fileName: safeFileName,
    fileSizeKb: Math.max(1, Math.round(file.size / 1024)),
    storageKey,
    mimeType: file.type,
  };
}
