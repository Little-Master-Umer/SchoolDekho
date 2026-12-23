import prisma from "@/lib/prisma";
import { SchoolSearchParams } from "@/lib/validation/school";

function attachRatingStats<
  T extends { parentReviews?: { rating: number }[] }
>(schools: T[]) {
  return schools.map((school) => {
    const reviews = school.parentReviews || [];
    const reviewCount = reviews.length;
    const averageRating =
      reviewCount > 0
        ? Number((reviews.reduce((acc, r) => acc + r.rating, 0) / reviewCount).toFixed(1))
        : 0;
    const { parentReviews: _ignored, ...rest } = school;
    return {
      ...rest,
      averageRating,
      reviewCount,
    };
  });
}

export async function getPublishedSchools(limit = 12) {
  const schools = await prisma.school.findMany({
    where: {
      status: "APPROVED",
    },
    include: {
      images: {
        orderBy: { displayOrder: "asc" },
        take: 3,
      },
      fees: true,
      gradeOfferings: true,
      facilities: {
        where: { isHighlighted: true },
        take: 4,
      },
      parentReviews: {
        where: { status: "APPROVED" },
        select: { rating: true },
      },
    },
    orderBy: [
      { isFeatured: "desc" },
      { createdAt: "desc" },
    ],
    take: limit,
  });
  return attachRatingStats(schools);
}

export async function getFeaturedSchools(limit = 4) {
  const schools = await prisma.school.findMany({
    where: {
      status: "APPROVED",
      isFeatured: true,
    },
    include: {
      images: {
        orderBy: { displayOrder: "asc" },
        take: 3,
      },
      fees: true,
      gradeOfferings: true,
      facilities: {
        where: { isHighlighted: true },
        take: 4,
      },
      parentReviews: {
        where: { status: "APPROVED" },
        select: { rating: true },
      },
    },
    take: limit,
  });
  return attachRatingStats(schools);
}

export async function searchPublishedSchools(filters: SchoolSearchParams) {
  const { query, city, curriculum, schoolType, minFee, maxFee, grade, sort = "recommended" } = filters;

  const whereConditions: any = {
    status: "APPROVED",
  };

  if (query && query.trim() !== "") {
    const q = query.trim();
    whereConditions.OR = [
      { name: { contains: q } },
      { description: { contains: q } },
      { city: { contains: q } },
      { address: { contains: q } },
      { tagline: { contains: q } },
    ];
  }

  if (city && city.trim() !== "" && city.toLowerCase() !== "all") {
    whereConditions.city = { contains: city.trim() };
  }

  if (curriculum && curriculum.length > 0) {
    whereConditions.boardCurriculum = { in: curriculum };
  }

  if (schoolType && schoolType.length > 0) {
    whereConditions.schoolType = { in: schoolType };
  }

  if (minFee !== undefined && minFee > 0) {
    whereConditions.maxAnnualFee = { gte: minFee };
  }

  if (maxFee !== undefined && maxFee > 0) {
    whereConditions.minAnnualFee = { lte: maxFee };
  }

  if (grade && grade.trim() !== "") {
    const g = grade.trim();
    const gradeKeywordsMap: Record<string, string[]> = {
      EARLY_YEARS: ["Kindergarten", "Pre-Primary", "Early Years", "Nursery", "K1"],
      PRIMARY: ["Primary", "Junior", "Grade 1", "Grade 3", "Grade 5", "K1"],
      MIDDLE: ["Middle", "Prep", "Grade 6", "Grade 8", "E2", "M2"],
      SECONDARY: ["O-Levels", "O/A Levels", "IGCSE", "Matric", "Grade 9", "Grade 10"],
      SENIOR: ["A-Levels", "O/A Levels", "FSc", "IBDP", "Grade 11", "Grade 12"],
    };

    const keywords = gradeKeywordsMap[g] || [g];
    whereConditions.gradeOfferings = {
      some: {
        OR: keywords.map((kw) => ({
          gradeLevel: { contains: kw },
        })),
      },
    };
  }

  let orderBy: any = [{ isFeatured: "desc" }, { createdAt: "desc" }];

  if (sort === "fee_asc") {
    orderBy = [{ minAnnualFee: "asc" }];
  } else if (sort === "fee_desc") {
    orderBy = [{ maxAnnualFee: "desc" }];
  } else if (sort === "established") {
    orderBy = [{ establishedYear: "asc" }];
  }

  const results = await prisma.school.findMany({
    where: whereConditions,
    include: {
      images: {
        orderBy: { displayOrder: "asc" },
        take: 4,
      },
      fees: true,
      gradeOfferings: true,
      facilities: {
        where: { isHighlighted: true },
        take: 4,
      },
      parentReviews: {
        where: { status: "APPROVED" },
        select: { rating: true },
      },
    },
    orderBy,
  });

  return attachRatingStats(results);
}

export async function getPublishedSchoolBySlug(slug: string) {
  return await prisma.school.findFirst({
    where: {
      slug,
      status: "APPROVED",
    },
    include: {
      campus: true,
      images: {
        orderBy: { displayOrder: "asc" },
      },
      fees: {
        orderBy: { annualTuition: "asc" },
      },
      facilities: {
        orderBy: { isHighlighted: "desc" },
      },
      gradeOfferings: true,
    },
  });
}

export async function getRelatedSchools(currentSchoolId: string, city: string, curriculum: string, limit = 3) {
  const schools = await prisma.school.findMany({
    where: {
      id: { not: currentSchoolId },
      status: "APPROVED",
      OR: [
        { city: { contains: city } },
        { boardCurriculum: curriculum },
      ],
    },
    include: {
      images: {
        orderBy: { displayOrder: "asc" },
        take: 1,
      },
      fees: true,
      gradeOfferings: true,
      parentReviews: {
        where: { status: "APPROVED" },
        select: { rating: true },
      },
    },
    take: limit,
  });
  return attachRatingStats(schools);
}

export async function getSchoolsForComparison(schoolIds?: string[]) {
  const where: any = { status: "APPROVED" };
  if (schoolIds && schoolIds.length > 0) {
    where.id = { in: schoolIds.slice(0, 3) };
  }

  const schools = await prisma.school.findMany({
    where,
    include: {
      campus: true,
      fees: { orderBy: { annualTuition: "asc" } },
      facilities: true,
      gradeOfferings: true,
      parentReviews: {
        where: { status: "APPROVED" },
        select: { rating: true },
      },
    },
    orderBy: [{ isFeatured: "desc" }, { name: "asc" }],
    take: schoolIds && schoolIds.length > 0 ? 3 : 6,
  });

  return attachRatingStats(schools);
}

export async function getDistinctCities() {
  const schools = await prisma.school.findMany({
    where: { status: "APPROVED" },
    select: { city: true },
    distinct: ["city"],
  });
  return schools.map((s) => s.city).sort();
}
