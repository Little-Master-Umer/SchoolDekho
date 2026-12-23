import { NextRequest, NextResponse } from "next/server";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import crypto from "crypto";

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
]);

const ALLOWED_DOCUMENT_TYPES = new Set([
  "AFFILIATION_CERTIFICATE",
  "NOC_STATE",
  "FIRE_SAFETY_CERT",
  "LAND_REGISTRATION",
  "AUDITED_BALANCE_SHEET",
]);

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const documentType = String(formData.get("documentType") || "AFFILIATION_CERTIFICATE");
    const title = String(formData.get("title") || "").trim();

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: "Please attach a valid statutory certificate file." },
        { status: 400 }
      );
    }

    if (!ALLOWED_DOCUMENT_TYPES.has(documentType)) {
      return NextResponse.json(
        { error: "Unsupported statutory document category." },
        { status: 400 }
      );
    }

    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: "Invalid file format. Only PDF, PNG, and JPG certificates are accepted." },
        { status: 400 }
      );
    }

    if (file.size <= 0 || file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        { error: "File size must be greater than 0 bytes and at most 10 MB." },
        { status: 400 }
      );
    }

    const originalName = path.basename(file.name).replace(/[^a-zA-Z0-9._-]/g, "_");
    const storageKey = `${crypto.randomUUID()}-${originalName}`;

    // Store outside public/ so certificates are never statically served over HTTP
    const vaultDir = path.join(process.cwd(), "private_uploads");
    await mkdir(vaultDir, { recursive: true });

    const arrayBuffer = await file.arrayBuffer();
    await writeFile(path.join(vaultDir, storageKey), Buffer.from(arrayBuffer));

    const fileSizeKb = Math.max(1, Math.round(file.size / 1024));

    return NextResponse.json({
      success: true,
      document: {
        documentType,
        title: title || originalName,
        fileName: originalName,
        fileSizeKb,
        mimeType: file.type,
        fileUrl: `private-vault://${storageKey}`,
      },
    });
  } catch (error) {
    console.error("Private document upload failed:", error);
    return NextResponse.json(
      { error: "Failed to store verification certificate in local vault." },
      { status: 500 }
    );
  }
}
