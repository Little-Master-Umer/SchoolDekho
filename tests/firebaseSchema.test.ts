import assert from "node:assert/strict";
import test from "node:test";
import {
  FullSchoolApplicationSchema,
} from "../lib/validation/school";
import {
  mapApplicationToSchoolRecord,
  projectApprovedSchoolToPublicRecord,
  toPublicSchoolRecord,
} from "../lib/firebase/schoolSchema";

function validApplication() {
  return FullSchoolApplicationSchema.parse({
    name: "North Star School",
    tagline: "Learning with purpose",
    description: "A verified school with a broad academic and co-curricular program.",
    schoolType: "DAY",
    genderPolicy: "CO_ED",
    boardCurriculum: "CAMBRIDGE",
    establishedYear: 2001,
    studentTeacherRatio: "12:1",
    academicSession: "August to May",
    website: "https://northstar.example",
    address: "12 School Road",
    city: "Lahore",
    area: "Gulberg",
    state: "Punjab",
    pincode: "54000",
    phone: "+92 300 123 4567",
    email: "admissions@northstar.example",
    mapCoordinates: "31.5204, 74.3587",
    campusSizeAcres: 3,
    coverImage: "https://example.com/campus.jpg",
    minAnnualFee: 100000,
    maxAnnualFee: 200000,
    gradeLevels: ["Grade 1", "Grade 2"],
    facilities: ["Library", "Science Lab"],
    documents: [
      {
        documentType: "AFFILIATION_CERTIFICATE",
        title: "Affiliation certificate",
        fileName: "affiliation.pdf",
        fileSizeKb: 200,
        storageKey: "private-documents/user-1/cert.pdf",
        mimeType: "application/pdf",
      },
    ],
  });
}

test("maps the web application to the strict private Firestore school shape", () => {
  const school = mapApplicationToSchoolRecord(validApplication(), {
    userId: "firebase-user-1",
    slug: "north-star-school",
    heroImageKey: "campus-image-1",
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
    updatedAt: new Date("2026-01-01T00:00:00.000Z"),
  });

  assert.equal(school.userId, "firebase-user-1");
  assert.equal(school.area, "Gulberg, Punjab");
  assert.deepEqual(school.curricula, ["CAMBRIDGE"]);
  assert.equal(school.billingCycle, "QUARTERLY");
  assert.equal(school.documents[0].storageKey, "private-documents/user-1/cert.pdf");
  assert.equal("fileUrl" in school.documents[0], false);

  const published = toPublicSchoolRecord({ ...school, status: "APPROVED" }, school.userId);
  assert.equal(published.status, "APPROVED");
  assert.equal("documents" in published, false);
  assert.equal("userId" in published, false);
  assert.equal(published.ownerUid, "firebase-user-1");
});

test("rejects values that violate the Firestore school field limits", () => {
  assert.throws(() =>
    mapApplicationToSchoolRecord(validApplication(), {
      userId: "firebase-user-1",
      slug: "north-star-school",
      heroImageKey: "x".repeat(61),
      createdAt: new Date(),
      updatedAt: new Date(),
    })
  );

  assert.throws(() =>
    FullSchoolApplicationSchema.parse({
      ...validApplication(),
      maxAnnualFee: 50000,
    })
  );
});

test("publishes only approved public fields from a private school record", () => {
  const privateSchool = mapApplicationToSchoolRecord(validApplication(), {
    userId: "firebase-user-1",
    slug: "north-star-school",
    heroImageKey: "campus-image-1",
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
    updatedAt: new Date("2026-01-02T00:00:00.000Z"),
  });
  const published = projectApprovedSchoolToPublicRecord(
    {
      ...privateSchool,
      status: "APPROVED",
      internalNotes: "Confidential review notes",
      privateField: "Must not be published",
    },
    privateSchool.userId
  );

  assert.equal(published.ownerUid, "firebase-user-1");
  assert.equal(published.status, "APPROVED");
  assert.equal("userId" in published, false);
  assert.equal("documents" in published, false);
  assert.equal("internalNotes" in published, false);
  assert.equal("privateField" in published, false);
  assert.throws(() =>
    projectApprovedSchoolToPublicRecord(privateSchool, privateSchool.userId)
  );
});

test("uses the configured named Firestore database when its environment variable is omitted", async () => {
  const environmentKeys = [
    "NEXT_PUBLIC_FIREBASE_API_KEY",
    "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN",
    "NEXT_PUBLIC_FIREBASE_PROJECT_ID",
    "NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET",
    "NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID",
    "NEXT_PUBLIC_FIREBASE_APP_ID",
    "NEXT_PUBLIC_FIREBASE_DATABASE_ID",
  ];
  const previousValues = new Map(
    environmentKeys.map((key) => [key, process.env[key]])
  );

  process.env.NEXT_PUBLIC_FIREBASE_API_KEY = "test-api-key";
  process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN = "example.firebaseapp.com";
  process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID = "example";
  process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET = "example.appspot.com";
  process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID = "123456789";
  process.env.NEXT_PUBLIC_FIREBASE_APP_ID = "1:123456789:web:example";
  delete process.env.NEXT_PUBLIC_FIREBASE_DATABASE_ID;

  try {
    const { getFirebaseDatabase } = await import("../lib/firebase/client");
    assert.doesNotThrow(() => getFirebaseDatabase());
  } finally {
    previousValues.forEach((value, key) => {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    });
  }
});

test("validates reviews against the shared Firestore review contract", async () => {
  const { FirebaseSchoolReviewSchema } = await import(
    "../lib/firebase/reviewPortalRepository"
  );
  const review = FirebaseSchoolReviewSchema.parse({
    userId: "firebase-user-1",
    schoolId: "north-star-school",
    schoolName: "North Star School",
    reviewerName: "Parent Reviewer",
    reviewerRole: "CURRENT_PARENT",
    studentGrade: "Grade 5",
    rating: 4,
    academicsRating: 5,
    feeTransparencyRating: 4,
    safetyRating: 4,
    title: "A thoughtful learning environment",
    comment: "The teachers communicate well and the campus is welcoming.",
    verifiedVisit: false,
    helpfulCount: 0,
    anomalyScore: 0,
    anomalyRisk: "LOW",
    anomalyFlags: [],
    moderationStatus: "PUBLISHED",
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
    updatedAt: new Date("2026-01-01T00:00:00.000Z"),
  });

  assert.equal(review.rating, 4);
  assert.throws(() =>
    FirebaseSchoolReviewSchema.parse({ ...review, unexpectedField: true })
  );
  assert.throws(() =>
    FirebaseSchoolReviewSchema.parse({ ...review, rating: 6 })
  );
});
