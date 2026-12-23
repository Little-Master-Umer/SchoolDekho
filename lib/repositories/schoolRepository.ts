import {
  collection,
  getDocs,
  query,
  where,
  type DocumentData,
  type QueryDocumentSnapshot,
} from "firebase/firestore";
import { getDownloadURL, ref } from "firebase/storage";
import {
  getFirebaseDatabase,
  getFirebaseStorage,
} from "@/lib/firebase/client";
import { FALLBACK_CAMPUS_IMAGE } from "@/lib/images";
import { z } from "zod";
import {
  PublicSchoolRecord,
  PublicSchoolRecordSchema,
} from "@/lib/firebase/schoolSchema";
import { SchoolSearchParams } from "@/lib/validation/school";

interface SchoolReviewRating {
  rating: number;
}

type SchoolView = Omit<PublicSchoolRecord, "facilities"> & {
  id: string;
  boardCurriculum: string;
  description: string;
  state: string;
  pincode: string;
  phone: string;
  email: string;
  isFeatured: boolean;
  coverImage: string;
  images: { id: string; url: string; displayOrder: number }[];
  fees: {
    id: string;
    gradeLevel: string;
    annualTuition: number;
    admissionFee: number;
    securityDeposit: number;
    transportationAnnual: number;
    feeFrequency: string;
  }[];
  gradeOfferings: { id: string; gradeLevel: string }[];
  facilities: { id: string; name: string; category: string; isHighlighted: boolean }[];
  campus: null;
  parentReviews: SchoolReviewRating[];
  averageRating: number;
  reviewCount: number;
  latitude?: number;
  longitude?: number;
};

function readTimestamp(value: unknown, field: string): Date {
  if (value instanceof Date) return value;
  if (
    value &&
    typeof value === "object" &&
    "toDate" in value &&
    typeof value.toDate === "function"
  ) {
    return value.toDate() as Date;
  }
  throw new Error(`Published school has an invalid ${field} timestamp.`);
}

function splitArea(area: string): { area: string; state: string } {
  const separator = area.lastIndexOf(", ");
  if (separator === -1) return { area, state: "" };
  return {
    area: area.slice(0, separator),
    state: area.slice(separator + 2),
  };
}

function isMissingStorageObject(error: unknown): boolean {
  return (
    error instanceof Error &&
    "code" in error &&
    error.code === "storage/object-not-found"
  );
}

async function getSchoolImageUrl(
  schoolId: string,
  ownerUid: string,
  imageKey: string
): Promise<string> {
  try {
    return await getDownloadURL(
      ref(getFirebaseStorage(), `school-images/${ownerUid}/${imageKey}`)
    );
  } catch (error) {
    if (!isMissingStorageObject(error)) throw error;
    console.warn(
      `Campus image ${imageKey} for school ${schoolId} is missing; using the fallback image.`
    );
    return FALLBACK_CAMPUS_IMAGE;
  }
}

async function mapPublicSchool(
  snapshot: QueryDocumentSnapshot<DocumentData>
): Promise<SchoolView> {
  const raw = snapshot.data();
  const school = PublicSchoolRecordSchema.parse({
    ...raw,
    createdAt: readTimestamp(raw.createdAt, "createdAt"),
    updatedAt: readTimestamp(raw.updatedAt, "updatedAt"),
  });
  const imageKeys = Array.from(
    new Set([school.heroImageKey, ...school.galleryImageKeys])
  );
  const imageUrls = await Promise.all(
    imageKeys.map((imageKey) =>
      getSchoolImageUrl(snapshot.id, school.ownerUid, imageKey)
    )
  );
  const urlsByKey = new Map(
    imageKeys.map((imageKey, index) => [imageKey, imageUrls[index]])
  );
  const reviewSnapshot = await getDocs(
    query(
      collection(getFirebaseDatabase(), "schools", snapshot.id, "reviews"),
      where("moderationStatus", "==", "PUBLISHED")
    )
  );
  const parentReviews = reviewSnapshot.docs.map((review) => ({
    rating: z.number().int().min(1).max(5).parse(review.data().rating),
  }));
  const reviewCount = parentReviews.length;
  const averageRating =
    reviewCount === 0
      ? 0
      : Number(
          (
            parentReviews.reduce((total, review) => total + review.rating, 0) /
            reviewCount
          ).toFixed(1)
        );
  const { area, state } = splitArea(school.area);
  const coverImage = urlsByKey.get(school.heroImageKey);
  if (!coverImage) {
    throw new Error(`Published school ${snapshot.id} is missing its hero image.`);
  }

  return {
    ...school,
    id: snapshot.id,
    area,
    boardCurriculum: school.curricula[0],
    description: school.overview,
    state,
    pincode: school.postalCode,
    phone: school.contactPhone,
    email: school.contactEmail,
    isFeatured: school.featured,
    coverImage,
    images: school.galleryImageKeys.map((imageKey, displayOrder) => ({
      id: imageKey,
      url: urlsByKey.get(imageKey) || coverImage,
      displayOrder,
    })),
    fees: [
      {
        id: `${snapshot.id}-min`,
        gradeLevel: "Published annual fee range",
        annualTuition: school.minAnnualFee,
        admissionFee: school.admissionFee,
        securityDeposit: school.securityDeposit,
        transportationAnnual: school.transportFee,
        feeFrequency: school.billingCycle,
      },
      ...(school.maxAnnualFee !== school.minAnnualFee
        ? [
            {
              id: `${snapshot.id}-max`,
              gradeLevel: "Published annual fee range (maximum)",
              annualTuition: school.maxAnnualFee,
              admissionFee: school.admissionFee,
              securityDeposit: school.securityDeposit,
              transportationAnnual: school.transportFee,
              feeFrequency: school.billingCycle,
            },
          ]
        : []),
    ],
    gradeOfferings: school.grades.map((gradeLevel, index) => ({
      id: `${snapshot.id}-grade-${index}`,
      gradeLevel,
    })),
    facilities: school.facilities.map((facility, index) => {
      const separator = facility.indexOf("::");
      return {
        id: `${snapshot.id}-facility-${index}`,
        category: separator === -1 ? "INFRASTRUCTURE" : facility.slice(0, separator),
        name: separator === -1 ? facility : facility.slice(separator + 2),
        isHighlighted: index < 4,
      };
    }),
    campus: null,
    parentReviews,
    averageRating,
    reviewCount,
  };
}

async function getPublishedRecords(): Promise<
  { snapshot: QueryDocumentSnapshot<DocumentData>; school: PublicSchoolRecord }[]
> {
  const db = getFirebaseDatabase();
  const snapshot = await getDocs(
    query(collection(db, "schools"), where("status", "==", "APPROVED"))
  );
  return snapshot.docs.map((document) => {
    const raw = document.data();
    return {
      snapshot: document,
      school: PublicSchoolRecordSchema.parse({
        ...raw,
        createdAt: readTimestamp(raw.createdAt, "createdAt"),
        updatedAt: readTimestamp(raw.updatedAt, "updatedAt"),
      }),
    };
  });
}

export async function getPublishedSchools(limit = 12): Promise<SchoolView[]> {
  const records = await getPublishedRecords();
  const selected = records
    .sort(
      (first, second) =>
        Number(second.school.featured) - Number(first.school.featured) ||
        second.school.createdAt.getTime() - first.school.createdAt.getTime()
    )
    .slice(0, limit);
  return Promise.all(selected.map(({ snapshot }) => mapPublicSchool(snapshot)));
}

export async function getFeaturedSchools(limit = 4): Promise<SchoolView[]> {
  const records = await getPublishedRecords();
  const selected = records
    .filter(({ school }) => school.featured)
    .sort(
      (first, second) =>
        second.school.createdAt.getTime() - first.school.createdAt.getTime()
    )
    .slice(0, limit);
  return Promise.all(selected.map(({ snapshot }) => mapPublicSchool(snapshot)));
}

export async function searchPublishedSchools(
  filters: SchoolSearchParams
): Promise<SchoolView[]> {
  const {
    query: search,
    city,
    curriculum,
    schoolType,
    minFee,
    maxFee,
    grade,
    sort = "recommended",
  } = filters;
  const queryText = search?.trim().toLocaleLowerCase();
  const cityText = city?.trim().toLocaleLowerCase();
  const gradeText = grade?.trim().toLocaleLowerCase();
  const gradeKeywordsMap: Record<string, string[]> = {
    EARLY_YEARS: ["kindergarten", "pre-primary", "early years", "nursery", "k1"],
    PRIMARY: ["primary", "junior", "grade 1", "grade 3", "grade 5", "k1"],
    MIDDLE: ["middle", "prep", "grade 6", "grade 8", "e2", "m2"],
    SECONDARY: ["o-levels", "o/a levels", "igcse", "matric", "grade 9", "grade 10"],
    SENIOR: ["a-levels", "o/a levels", "fsc", "ibdp", "grade 11", "grade 12"],
  };
  const gradeKeywords = gradeText
    ? gradeKeywordsMap[gradeText.toUpperCase()] || [gradeText]
    : [];

  const records = await getPublishedRecords();
  const filtered = records.filter(({ school }) => {
    if (
      queryText &&
      ![
        school.name,
        school.overview,
        school.city,
        school.address,
        school.tagline,
      ].some((value) => value.toLocaleLowerCase().includes(queryText))
    ) {
      return false;
    }
    if (
      cityText &&
      cityText !== "all" &&
      !school.city.toLocaleLowerCase().includes(cityText)
    ) {
      return false;
    }
    if (curriculum?.length && !curriculum.some((item) => school.curricula.includes(item))) {
      return false;
    }
    if (schoolType?.length && !schoolType.includes(school.schoolType)) {
      return false;
    }
    if (minFee && school.maxAnnualFee < minFee) return false;
    if (maxFee && school.minAnnualFee > maxFee) return false;
    if (
      gradeKeywords.length &&
      !school.grades.some((item) =>
        gradeKeywords.some((keyword) => item.toLocaleLowerCase().includes(keyword))
      )
    ) {
      return false;
    }
    return true;
  });

  filtered.sort((first, second) => {
    if (sort === "fee_asc") return first.school.minAnnualFee - second.school.minAnnualFee;
    if (sort === "fee_desc") return second.school.maxAnnualFee - first.school.maxAnnualFee;
    if (sort === "established") return first.school.establishedYear - second.school.establishedYear;
    return (
      Number(second.school.featured) - Number(first.school.featured) ||
      second.school.createdAt.getTime() - first.school.createdAt.getTime()
    );
  });
  return Promise.all(filtered.map(({ snapshot }) => mapPublicSchool(snapshot)));
}

export async function getPublishedSchoolBySlug(
  slug: string
): Promise<SchoolView | null> {
  const records = await getPublishedRecords();
  const found = records.find(({ school }) => school.slug === slug);
  return found ? mapPublicSchool(found.snapshot) : null;
}

export async function getRelatedSchools(
  currentSchoolId: string,
  city: string,
  curriculum: string,
  limit = 3
): Promise<SchoolView[]> {
  const records = await getPublishedRecords();
  const selected = records
    .filter(
      ({ school, snapshot }) =>
        snapshot.id !== currentSchoolId &&
        (school.city.toLocaleLowerCase().includes(city.toLocaleLowerCase()) ||
          school.curricula.includes(curriculum as (typeof school.curricula)[number]))
    )
    .slice(0, limit);
  return Promise.all(selected.map(({ snapshot }) => mapPublicSchool(snapshot)));
}

export async function getSchoolsForComparison(
  schoolIds?: string[]
): Promise<SchoolView[]> {
  const records = await getPublishedRecords();
  const selected = schoolIds?.length
    ? records.filter(({ snapshot }) => schoolIds.slice(0, 3).includes(snapshot.id))
    : records;
  const sorted = selected
    .sort(
      (first, second) =>
        Number(second.school.featured) - Number(first.school.featured) ||
        first.school.name.localeCompare(second.school.name)
    )
    .slice(0, schoolIds?.length ? 3 : 6);
  return Promise.all(sorted.map(({ snapshot }) => mapPublicSchool(snapshot)));
}

export async function getDistinctCities(): Promise<string[]> {
  const schools = await getPublishedRecords();
  return Array.from(new Set(schools.map(({ school }) => school.city))).sort();
}
