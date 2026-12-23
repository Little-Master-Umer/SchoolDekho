import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding SchoolDekho database with Pakistan institutions...");

  // 1. Clean existing records to make seed idempotent
  await prisma.reviewFlag.deleteMany();
  await prisma.schoolReview.deleteMany();
  await prisma.campusAppointment.deleteMany();
  await prisma.schoolInquiry.deleteMany();
  await prisma.applicationStatusHistory.deleteMany();
  await prisma.verificationReview.deleteMany();
  await prisma.schoolDocument.deleteMany();
  await prisma.schoolFee.deleteMany();
  await prisma.schoolFacility.deleteMany();
  await prisma.schoolGradeOffering.deleteMany();
  await prisma.schoolImage.deleteMany();
  await prisma.schoolCampus.deleteMany();
  await prisma.schoolMembership.deleteMany();
  await prisma.school.deleteMany();
  await prisma.user.deleteMany();

  // 2. Create Core Demo Users
  const parentUser = await prisma.user.create({
    data: {
      id: "user-parent-demo",
      email: "asad.qureshi@example.com",
      name: "Dr. Asad Qureshi",
      phone: "+92 300 845 1290",
      role: "PARENT",
      designation: "Prospective Parent (Grade 7, Lahore)",
    },
  });

  const repUser = await prisma.user.create({
    data: {
      id: "user-rep-demo",
      email: "admissions@millenniumschools.edu.pk",
      name: "Hamza Tariq",
      phone: "+92 321 556 7890",
      role: "SCHOOL_REPRESENTATIVE",
      designation: "Head of Admissions & Institutional Relations",
    },
  });

  const adminUser = await prisma.user.create({
    data: {
      id: "user-admin-demo",
      email: "admin@schooldekho.com",
      name: "Tariq Mehmood Khan",
      phone: "+92 333 445 6789",
      role: "PLATFORM_ADMIN",
      designation: "Senior Accreditation Officer (PEIRA / Inspection Directorate)",
    },
  });

  // 3. Create Approved Pakistani Schools (Public Discovery)

  // School 1: Aitchison College (Lahore)
  const aitchison = await prisma.school.create({
    data: {
      id: "school-aitchison-lhr",
      slug: "aitchison-college-lahore",
      name: "Aitchison College",
      tagline: "Perseverance commands success — Pakistan's premier historic boarding institution",
      description:
        "Spanning nearly 200 majestic acres on Lahore's historic Mall Road, Aitchison College has nurtured national leaders, prime ministers, jurists, and international athletes since 1886. Offering Cambridge O/A Levels alongside national FSc, the college combines historic boarding traditions, equestrian arenas, cricket grounds, and rigorous academic scholarship.",
      schoolType: "BOARDING",
      genderPolicy: "BOYS_ONLY",
      boardCurriculum: "CAMBRIDGE",
      establishedYear: 1886,
      studentTeacherRatio: "9:1",
      campusSizeAcres: 195.0,
      academicSession: "August to May",
      coverImage: "https://images.unsplash.com/photo-1541829070764-84a7d30dd3f3?auto=format&fit=crop&w=1600&q=80",
      logoImage: "https://images.unsplash.com/photo-1546410531-bb4caa6b424d?auto=format&fit=crop&w=200&q=80",
      address: "Shahrah-e-Quaid-e-Azam, The Mall",
      city: "Lahore",
      state: "Punjab",
      pincode: "54000",
      latitude: 31.5497,
      longitude: 74.3436,
      phone: "+92 42 3631 7201",
      email: "admissions@aitchison.edu.pk",
      website: "https://aitchison.edu.pk",
      status: "APPROVED",
      isFeatured: true,
      minAnnualFee: 550000,
      maxAnnualFee: 980000,
      campus: {
        create: {
          totalAreaAcres: 195.0,
          smartClassrooms: 48,
          laboratoriesCount: 12,
          libraryBookCount: 45000,
          sportsGrounds: "Historic Oval Cricket Ground, Equestrian Riding Arena, 4 Squash Courts, 2 Olympic Size Swimming Pools, 8 Tennis Courts",
          medicalFacility: "20-bed hospital wing with round-the-clock resident medical officers and emergency ambulance",
          transportFleet: "Fleet of dedicated air-conditioned coaches for day boys",
          securityDetails: "3-tier gated security, perimeter CCTV monitoring, integrated biometric access",
          virtualTourUrl: "https://aitchison.edu.pk/virtual-tour",
        },
      },
      images: {
        create: [
          {
            url: "https://images.unsplash.com/photo-1541829070764-84a7d30dd3f3?auto=format&fit=crop&w=1600&q=80",
            caption: "Old Building and iconic clock tower overlooking the central quad",
            category: "CAMPUS",
            displayOrder: 1,
          },
          {
            url: "https://images.unsplash.com/photo-1526232761682-d26e03ac148e?auto=format&fit=crop&w=1200&q=80",
            caption: "Equestrian club and horse riding paddocks",
            category: "SPORTS",
            displayOrder: 2,
          },
          {
            url: "https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&w=1200&q=80",
            caption: "Centenary Library with rare manuscript collection and quiet study carrels",
            category: "LIBRARY",
            displayOrder: 3,
          },
          {
            url: "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1200&q=80",
            caption: "Senior Cambridge A-Level seminar classroom",
            category: "CLASSROOM",
            displayOrder: 4,
          },
          {
            url: "https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=1200&q=80",
            caption: "Aquatic training facility and diving pool",
            category: "SPORTS",
            displayOrder: 5,
          },
        ],
      },
      fees: {
        create: [
          {
            gradeLevel: "Junior School (Grade 1 - 5)",
            annualTuition: 550000,
            admissionFee: 120000,
            securityDeposit: 60000,
            transportationAnnual: 70000,
            mealsAnnual: 65000,
            feeFrequency: "QUARTERLY",
            notes: "Includes activity materials, swimming tuition, and library subscription",
          },
          {
            gradeLevel: "Prep School (Grade 6 - 8)",
            annualTuition: 680000,
            admissionFee: 140000,
            securityDeposit: 60000,
            transportationAnnual: 75000,
            mealsAnnual: 75000,
            feeFrequency: "QUARTERLY",
            notes: "Includes sports coaching in equestrian and squash",
          },
          {
            gradeLevel: "Senior School (Cambridge O/A Levels)",
            annualTuition: 980000,
            admissionFee: 175000,
            securityDeposit: 60000,
            transportationAnnual: 80000,
            mealsAnnual: 220000,
            feeFrequency: "QUARTERLY",
            notes: "Full boarding covering residential dining, Cambridge exam preparation, and university placement advisory",
          },
        ],
      },
      facilities: {
        create: [
          { name: "Equestrian Riding Arena", category: "SPORTS", icon: "Trophy", isHighlighted: true },
          { name: "Historic Oval Cricket Ground", category: "SPORTS", icon: "Trophy", isHighlighted: true },
          { name: "Olympic Swimming Pool", category: "SPORTS", icon: "Waves", isHighlighted: true },
          { name: "45,000 Book Heritage Library", category: "ACADEMICS", icon: "BookOpen", isHighlighted: true },
          { name: "Centenary Science & Robotics Labs", category: "ACADEMICS", icon: "Cpu", isHighlighted: true },
          { name: "20-Bed Hospital Infirmary", category: "WELLNESS", icon: "HeartPulse", isHighlighted: false },
        ],
      },
      gradeOfferings: {
        create: [
          { gradeLevel: "K1 - K5 (Junior School)", minAgeYears: 5, seatsAvailable: 15, admissionStatus: "OPEN" },
          { gradeLevel: "E2 - M2 (Prep School)", minAgeYears: 10, seatsAvailable: 8, admissionStatus: "WAITLIST" },
          { gradeLevel: "C1 - H2 (Cambridge O/A Levels)", minAgeYears: 14, seatsAvailable: 12, admissionStatus: "OPEN" },
        ],
      },
    },
  });

  // School 2: Karachi Grammar School (KGS - Karachi)
  const kgs = await prisma.school.create({
    data: {
      id: "school-kgs-khi",
      slug: "karachi-grammar-school-kgs",
      name: "Karachi Grammar School",
      tagline: "Indomitable intellectual rigor, character, and service since 1847",
      description:
        "Recognized as one of South Asia's most distinguished academic institutions, Karachi Grammar School provides exceptional Cambridge primary, secondary, and sixth form education. Located in the heart of Clifton, KGS combines demanding academic scholarship with championship debating, athletics, and cultural arts.",
      schoolType: "DAY",
      genderPolicy: "CO_ED",
      boardCurriculum: "CAMBRIDGE",
      establishedYear: 1847,
      studentTeacherRatio: "11:1",
      campusSizeAcres: 14.5,
      academicSession: "August to June",
      coverImage: "https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=1600&q=80",
      logoImage: "https://images.unsplash.com/photo-1546410531-bb4caa6b424d?auto=format&fit=crop&w=200&q=80",
      address: "Khayaban-e-Saadi, Block 5, Clifton",
      city: "Karachi",
      state: "Sindh",
      pincode: "75600",
      latitude: 24.8219,
      longitude: 67.0275,
      phone: "+92 21 3587 6414",
      email: "admissions@kgs.edu.pk",
      website: "https://kgs.edu.pk",
      status: "APPROVED",
      isFeatured: true,
      minAnnualFee: 480000,
      maxAnnualFee: 820000,
      campus: {
        create: {
          totalAreaAcres: 14.5,
          smartClassrooms: 44,
          laboratoriesCount: 8,
          libraryBookCount: 32000,
          sportsGrounds: "400m Synthetic Track, 2 Swimming Pools, Squash Courts, Football Field, Basketball Arena",
          medicalFacility: "Fully equipped health clinic with pediatric nurses",
          transportFleet: "Authorized van and bus network across Karachi",
          securityDetails: "Bomb-resistant perimeter walls, biometric check-ins, round-the-clock armed security",
        },
      },
      images: {
        create: [
          {
            url: "https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=1600&q=80",
            caption: "Clifton campus main academic block and manicured lawns",
            category: "CAMPUS",
            displayOrder: 1,
          },
          {
            url: "https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1200&q=80",
            caption: "College Section modern library and research wing",
            category: "LIBRARY",
            displayOrder: 2,
          },
          {
            url: "https://images.unsplash.com/photo-1577896851231-70ef18881754?auto=format&fit=crop&w=1200&q=80",
            caption: "Advanced biotechnology and chemistry laboratories",
            category: "LABS",
            displayOrder: 3,
          },
        ],
      },
      fees: {
        create: [
          {
            gradeLevel: "Kindergarten - Grade 2",
            annualTuition: 480000,
            admissionFee: 110000,
            securityDeposit: 50000,
            feeFrequency: "QUARTERLY",
            notes: "Includes learning materials, art supplies, and music programs",
          },
          {
            gradeLevel: "Junior Section (Grade 3 - 6)",
            annualTuition: 590000,
            admissionFee: 130000,
            securityDeposit: 50000,
            feeFrequency: "QUARTERLY",
            notes: "Includes laboratory kits and athletic training",
          },
          {
            gradeLevel: "College Section (Cambridge O/A Levels)",
            annualTuition: 820000,
            admissionFee: 150000,
            securityDeposit: 50000,
            feeFrequency: "QUARTERLY",
            notes: "Includes international debating tournaments, STEM projects, and Ivy League counseling",
          },
        ],
      },
      facilities: {
        create: [
          { name: "Olympic Swimming Pool", category: "SPORTS", icon: "Waves", isHighlighted: true },
          { name: "32,000 Book Digital Library", category: "ACADEMICS", icon: "BookOpen", isHighlighted: true },
          { name: "Makerspace & Robotics Lab", category: "ACADEMICS", icon: "Cpu", isHighlighted: true },
          { name: "Performing Arts Auditorium", category: "ARTS", icon: "Drama", isHighlighted: true },
        ],
      },
      gradeOfferings: {
        create: [
          { gradeLevel: "Kindergarten", minAgeYears: 4, seatsAvailable: 10, admissionStatus: "WAITLIST" },
          { gradeLevel: "Junior Section (Grade 3 - 6)", minAgeYears: 8, seatsAvailable: 14, admissionStatus: "OPEN" },
          { gradeLevel: "College Section (A-Levels)", minAgeYears: 16, seatsAvailable: 20, admissionStatus: "OPEN" },
        ],
      },
    },
  });

  // School 3: Roots Millennium Capital Campus (Islamabad)
  const millenniumIsb = await prisma.school.create({
    data: {
      id: "school-roots-isb",
      slug: "roots-millennium-capital-campus-islamabad",
      name: "Roots Millennium Capital Campus",
      tagline: "Global citizenship, international inquiry, and technology leadership",
      description:
        "Located in Islamabad's diplomatic and institutional enclave, Roots Millennium Capital Campus is a premier IB World School and Cambridge International Centre. Featuring Mandarin and German language programs, robotics labs, and comprehensive arts pavilions.",
      schoolType: "DAY_BOARDING",
      genderPolicy: "CO_ED",
      boardCurriculum: "IB",
      establishedYear: 1988,
      studentTeacherRatio: "12:1",
      campusSizeAcres: 12.0,
      academicSession: "August to May",
      coverImage: "https://images.unsplash.com/photo-1564981797816-1043664bf78d?auto=format&fit=crop&w=1600&q=80",
      logoImage: "https://images.unsplash.com/photo-1546410531-bb4caa6b424d?auto=format&fit=crop&w=200&q=80",
      address: "Sector H-9/4, Education City",
      city: "Islamabad",
      state: "Federal Capital",
      pincode: "44000",
      latitude: 33.6844,
      longitude: 73.0479,
      phone: "+92 51 111 111 193",
      email: "admissions@millenniumschools.edu.pk",
      website: "https://millenniumschools.edu.pk",
      status: "APPROVED",
      isFeatured: true,
      minAnnualFee: 380000,
      maxAnnualFee: 680000,
      campus: {
        create: {
          totalAreaAcres: 12.0,
          smartClassrooms: 42,
          laboratoriesCount: 6,
          libraryBookCount: 20000,
          sportsGrounds: "FIFA-size Turf Ground, Basketball Courts, Swimming Pool, Indoor Gymnasium",
          medicalFacility: "Medical center with licensed doctor and paramedic team",
          transportFleet: "Fleet of 30 GPS & CCTV monitored air-conditioned buses covering Islamabad & Rawalpindi",
        },
      },
      images: {
        create: [
          {
            url: "https://images.unsplash.com/photo-1564981797816-1043664bf78d?auto=format&fit=crop&w=1600&q=80",
            caption: "Capital campus modern architecture and central courtyard",
            category: "CAMPUS",
            displayOrder: 1,
          },
        ],
      },
      fees: {
        create: [
          {
            gradeLevel: "Early Years & Primary (PYP)",
            annualTuition: 380000,
            admissionFee: 85000,
            securityDeposit: 40000,
            transportationAnnual: 60000,
            feeFrequency: "QUARTERLY",
            notes: "Includes hot lunch options and inquiry kits",
          },
          {
            gradeLevel: "IB Middle Years & IGCSE",
            annualTuition: 520000,
            admissionFee: 95000,
            securityDeposit: 40000,
            transportationAnnual: 65000,
            feeFrequency: "QUARTERLY",
          },
          {
            gradeLevel: "IB Diploma & A-Levels",
            annualTuition: 680000,
            admissionFee: 110000,
            securityDeposit: 40000,
            transportationAnnual: 70000,
            feeFrequency: "QUARTERLY",
            notes: "Includes college counseling and global university fairs",
          },
        ],
      },
      facilities: {
        create: [
          { name: "Apple Coding Studio", category: "ACADEMICS", icon: "Cpu", isHighlighted: true },
          { name: "FIFA-Standard Futsal Turf", category: "SPORTS", icon: "Trophy", isHighlighted: true },
          { name: "Semi-Olympic Swimming Pool", category: "SPORTS", icon: "Waves", isHighlighted: true },
          { name: "Black Box Theatre", category: "ARTS", icon: "Drama", isHighlighted: true },
        ],
      },
      gradeOfferings: {
        create: [
          { gradeLevel: "Early Years to Grade 5", minAgeYears: 3, seatsAvailable: 25, admissionStatus: "OPEN" },
          { gradeLevel: "Grade 6 to 8 (MYP)", minAgeYears: 11, seatsAvailable: 15, admissionStatus: "OPEN" },
          { gradeLevel: "Grade 9 to 12 (IBDP / A-Levels)", minAgeYears: 14, seatsAvailable: 10, admissionStatus: "OPEN" },
        ],
      },
    },
  });

  // School 4: Beaconhouse Newlands (Lahore)
  const newlandsLhr = await prisma.school.create({
    data: {
      id: "school-newlands-lhr",
      slug: "beaconhouse-newlands-lahore",
      name: "Beaconhouse Newlands",
      tagline: "Day-boarding excellence, experiential inquiry, and modern residential comfort",
      description:
        "Set across 16 lush green acres on Bedian Road near DHA Phase 6 Lahore, Beaconhouse Newlands is a purpose-built day-boarding and residential academy offering the International Baccalaureate (IB) and Cambridge curriculum.",
      schoolType: "DAY_BOARDING",
      genderPolicy: "CO_ED",
      boardCurriculum: "IB",
      establishedYear: 2011,
      studentTeacherRatio: "10:1",
      campusSizeAcres: 16.0,
      academicSession: "August to June",
      coverImage: "https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=1600&q=80",
      logoImage: "https://images.unsplash.com/photo-1546410531-bb4caa6b424d?auto=format&fit=crop&w=200&q=80",
      address: "Main Bedian Road, Adjacent DHA Phase 6",
      city: "Lahore",
      state: "Punjab",
      pincode: "54792",
      latitude: 31.4722,
      longitude: 74.4533,
      phone: "+92 42 3717 7700",
      email: "admissions.newlands@beaconhouse.net",
      website: "https://newlands.beaconhouse.net",
      status: "APPROVED",
      isFeatured: false,
      minAnnualFee: 420000,
      maxAnnualFee: 750000,
      campus: {
        create: {
          totalAreaAcres: 16.0,
          smartClassrooms: 38,
          laboratoriesCount: 6,
          libraryBookCount: 22000,
          sportsGrounds: "All-weather Football Pitch, Horse Riding Stables, Heated Pool, Squash Courts",
        },
      },
      images: {
        create: [
          {
            url: "https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=1600&q=80",
            caption: "Newlands campus lake and main academic complex",
            category: "CAMPUS",
            displayOrder: 1,
          },
        ],
      },
      fees: {
        create: [
          {
            gradeLevel: "Primary Years (Grade 1 - 5)",
            annualTuition: 420000,
            admissionFee: 90000,
            securityDeposit: 45000,
            feeFrequency: "QUARTERLY",
          },
          {
            gradeLevel: "Senior Secondary (IBDP / A-Levels)",
            annualTuition: 750000,
            admissionFee: 120000,
            securityDeposit: 45000,
            feeFrequency: "QUARTERLY",
          },
        ],
      },
      facilities: {
        create: [
          { name: "Heated Swimming Pool", category: "SPORTS", icon: "Waves", isHighlighted: true },
          { name: "Horse Riding Arena", category: "SPORTS", icon: "Trophy", isHighlighted: true },
          { name: "Design Thinking Studio", category: "ACADEMICS", icon: "Cpu", isHighlighted: true },
        ],
      },
      gradeOfferings: {
        create: [
          { gradeLevel: "Pre-Primary to Grade 5", minAgeYears: 3, seatsAvailable: 20, admissionStatus: "OPEN" },
          { gradeLevel: "Grade 6 to 12", minAgeYears: 11, seatsAvailable: 15, admissionStatus: "OPEN" },
        ],
      },
    },
  });

  // School 5: Army Public School & College (APSACS Rawalpindi)
  const apsacsRwp = await prisma.school.create({
    data: {
      id: "school-apsacs-rwp",
      slug: "army-public-school-and-college-rawalpindi",
      name: "Army Public School & College (APSACS)",
      tagline: "Discipline, character building, and academic distinction",
      description:
        "Situated in Rawalpindi Cantonment, APSACS provides high-standard education affiliated with the Federal Board (FBISE) and Cambridge Assessment. Renowned across Pakistan for academic excellence, sportsmanship, and nationwide board top positions.",
      schoolType: "DAY",
      genderPolicy: "CO_ED",
      boardCurriculum: "FBISE",
      establishedYear: 1981,
      studentTeacherRatio: "15:1",
      campusSizeAcres: 18.0,
      academicSession: "April to March",
      coverImage: "https://images.unsplash.com/photo-1541829070764-84a7d30dd3f3?auto=format&fit=crop&w=1600&q=80",
      logoImage: "https://images.unsplash.com/photo-1546410531-bb4caa6b424d?auto=format&fit=crop&w=200&q=80",
      address: "The Mall, Rawalpindi Cantonment",
      city: "Rawalpindi",
      state: "Punjab",
      pincode: "46000",
      latitude: 33.5973,
      longitude: 73.0479,
      phone: "+92 51 556 3400",
      email: "info@apsacsrawalpindi.edu.pk",
      website: "https://apsacssectt.edu.pk",
      status: "APPROVED",
      isFeatured: false,
      minAnnualFee: 180000,
      maxAnnualFee: 340000,
      campus: {
        create: {
          totalAreaAcres: 18.0,
          smartClassrooms: 40,
          laboratoriesCount: 8,
          libraryBookCount: 25000,
          sportsGrounds: "Cricket Ground, Basketball Court, Shooting Range, Gymnasium",
        },
      },
      images: {
        create: [
          {
            url: "https://images.unsplash.com/photo-1541829070764-84a7d30dd3f3?auto=format&fit=crop&w=1600&q=80",
            caption: "Main academic building and ceremonial parade grounds",
            category: "CAMPUS",
            displayOrder: 1,
          },
        ],
      },
      fees: {
        create: [
          {
            gradeLevel: "Middle School (Grade 6 - 8)",
            annualTuition: 180000,
            admissionFee: 40000,
            securityDeposit: 25000,
            feeFrequency: "QUARTERLY",
          },
          {
            gradeLevel: "College Section (FBISE Pre-Medical / Pre-Engg)",
            annualTuition: 340000,
            admissionFee: 50000,
            securityDeposit: 25000,
            feeFrequency: "QUARTERLY",
          },
        ],
      },
      facilities: {
        create: [
          { name: "Cricket & Athletics Ground", category: "SPORTS", icon: "Trophy", isHighlighted: true },
          { name: "Specialized STEM & Robotics Labs", category: "ACADEMICS", icon: "Cpu", isHighlighted: true },
          { name: "25,000 Book Central Library", category: "ACADEMICS", icon: "BookOpen", isHighlighted: true },
        ],
      },
      gradeOfferings: {
        create: [
          { gradeLevel: "Grade 6 - 8", minAgeYears: 11, seatsAvailable: 30, admissionStatus: "OPEN" },
          { gradeLevel: "FSc (Pre-Medical & Pre-Engineering)", minAgeYears: 16, seatsAvailable: 25, admissionStatus: "OPEN" },
        ],
      },
    },
  });

  // School 6: Bay View Academy (Karachi)
  const bayViewKhi = await prisma.school.create({
    data: {
      id: "school-bayview-khi",
      slug: "bay-view-academy-karachi",
      name: "Bay View Academy",
      tagline: "Child-centered pedagogy, artistic expression, and progressive values",
      description:
        "Located in DHA Phase 8 Karachi, Bay View Academy is celebrated for its nurturing atmosphere, progressive teaching methodology, and consistent high Cambridge O-Level results across humanities and sciences.",
      schoolType: "DAY",
      genderPolicy: "CO_ED",
      boardCurriculum: "CAMBRIDGE",
      establishedYear: 1990,
      studentTeacherRatio: "12:1",
      campusSizeAcres: 6.5,
      academicSession: "August to May",
      coverImage: "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1600&q=80",
      logoImage: "https://images.unsplash.com/photo-1546410531-bb4caa6b424d?auto=format&fit=crop&w=200&q=80",
      address: "Zulfiqar Street 1, DHA Phase 8",
      city: "Karachi",
      state: "Sindh",
      pincode: "75500",
      latitude: 24.7891,
      longitude: 67.0734,
      phone: "+92 21 3524 8811",
      email: "info@bayviewacademy.edu.pk",
      website: "https://bayviewacademy.edu.pk",
      status: "APPROVED",
      isFeatured: false,
      minAnnualFee: 320000,
      maxAnnualFee: 560000,
      campus: {
        create: {
          totalAreaAcres: 6.5,
          smartClassrooms: 32,
          laboratoriesCount: 4,
          libraryBookCount: 15000,
          sportsGrounds: "Basketball Court, Football Field, Badminton Arena",
        },
      },
      images: {
        create: [
          {
            url: "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1600&q=80",
            caption: "Open air atrium and student learning galleries",
            category: "CAMPUS",
            displayOrder: 1,
          },
        ],
      },
      fees: {
        create: [
          {
            gradeLevel: "Junior School (Grade 1 - 5)",
            annualTuition: 320000,
            admissionFee: 75000,
            feeFrequency: "QUARTERLY",
          },
          {
            gradeLevel: "Cambridge O-Levels (Grade 9 - 11)",
            annualTuition: 560000,
            admissionFee: 90000,
            feeFrequency: "QUARTERLY",
          },
        ],
      },
      facilities: {
        create: [
          { name: "Visual Arts Atelier", category: "ARTS", icon: "Palette", isHighlighted: true },
          { name: "Science Inquiry Labs", category: "ACADEMICS", icon: "Cpu", isHighlighted: true },
        ],
      },
      gradeOfferings: {
        create: [
          { gradeLevel: "Junior School", minAgeYears: 5, seatsAvailable: 15, admissionStatus: "OPEN" },
          { gradeLevel: "Cambridge O-Levels", minAgeYears: 14, seatsAvailable: 12, admissionStatus: "OPEN" },
        ],
      },
    },
  });

  // 4. Create Pakistani In-Progress Applications (For Module C verification flows)

  // School 7: Cedar College Clifton (UNDER_REVIEW - Karachi)
  const repSchoolPending = await prisma.school.create({
    data: {
      id: "school-demo-pending",
      slug: "cedar-college-clifton-karachi",
      name: "Cedar College Clifton Campus",
      tagline: "Premier Cambridge A-Level and University Prep Academy",
      description:
        "Modern progressive sixth-form college in Clifton Karachi offering Cambridge A-Levels. Application submitted awaiting verification review of DIRPIS Sindh registration and building stability clearance.",
      schoolType: "DAY",
      genderPolicy: "CO_ED",
      boardCurriculum: "CAMBRIDGE",
      establishedYear: 2014,
      studentTeacherRatio: "12:1",
      campusSizeAcres: 4.5,
      academicSession: "August to May",
      coverImage: "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1600&q=80",
      address: "207-A, Khayaban-e-Roomi, Block 2, Clifton",
      city: "Karachi",
      state: "Sindh",
      pincode: "75600",
      phone: "+92 21 3582 1100",
      email: "admissions@cedar.edu.pk",
      website: "https://cedar.edu.pk",
      status: "UNDER_REVIEW",
      isFeatured: false,
      minAnnualFee: 420000,
      maxAnnualFee: 690000,
      memberships: {
        create: {
          userId: repUser.id,
          role: "REPRESENTATIVE",
        },
      },
      documents: {
        create: [
          {
            documentType: "AFFILIATION_CERTIFICATE",
            title: "Cambridge International Affiliation Certificate",
            fileName: "cambridge_affiliation_cedar.pdf",
            fileUrl: "/secure-docs/cambridge_cedar_pk.pdf",
            fileSizeKb: 1420,
            mimeType: "application/pdf",
            verificationStatus: "VERIFIED",
          },
          {
            documentType: "FIRE_SAFETY_CERT",
            title: "Civil Defence & Rescue 1122 Fire Safety Clearance",
            fileName: "rescue1122_fire_clearance_2024.pdf",
            fileUrl: "/secure-docs/rescue1122_clearance.pdf",
            fileSizeKb: 980,
            mimeType: "application/pdf",
            verificationStatus: "PENDING",
          },
          {
            documentType: "NOC_STATE",
            title: "DIRPIS Sindh Registration Certificate",
            fileName: "dirpis_sindh_registration.pdf",
            fileUrl: "/secure-docs/dirpis_sindh_reg.pdf",
            fileSizeKb: 1850,
            mimeType: "application/pdf",
            verificationStatus: "PENDING",
          },
        ],
      },
      statusHistory: {
        create: [
          {
            fromStatus: null,
            toStatus: "SUBMITTED",
            changedByUserId: repUser.id,
            reason: "Initial onboarding application submitted by Hamza Tariq",
          },
          {
            fromStatus: "SUBMITTED",
            toStatus: "UNDER_REVIEW",
            changedByUserId: adminUser.id,
            reason: "Assigned to accreditation officer Tariq Mehmood Khan for DIRPIS compliance checks",
          },
        ],
      },
    },
  });

  // School 8: Greenwood Scholars Academy (ACTION_REQUIRED - Islamabad)
  const repSchoolCorrection = await prisma.school.create({
    data: {
      id: "school-demo-correction",
      slug: "greenwood-scholars-academy-islamabad",
      name: "Greenwood Scholars Academy",
      tagline: "Eco-conscious learning nestled in Islamabad's Margalla foothills",
      description:
        "Greenwood Scholars emphasizes inquiry and ecological sustainability in Sector E-11 Islamabad. Application currently halted requiring updated CDA structural stability NOC.",
      schoolType: "DAY_BOARDING",
      genderPolicy: "CO_ED",
      boardCurriculum: "FBISE",
      establishedYear: 2018,
      studentTeacherRatio: "14:1",
      campusSizeAcres: 5.8,
      coverImage: "https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=1600&q=80",
      address: "Main Double Road, Sector E-11/3",
      city: "Islamabad",
      state: "Federal Capital",
      pincode: "44000",
      phone: "+92 51 229 4400",
      email: "info@greenwoodisb.edu.pk",
      status: "ACTION_REQUIRED",
      minAnnualFee: 260000,
      maxAnnualFee: 450000,
      memberships: {
        create: {
          userId: repUser.id,
          role: "PRINCIPAL",
        },
      },
      documents: {
        create: [
          {
            documentType: "FIRE_SAFETY_CERT",
            title: "Civil Defence Rescue 1122 Fire NOC (Expired)",
            fileName: "rescue1122_fire_2022.pdf",
            fileUrl: "/secure-docs/rescue1122_2022.pdf",
            fileSizeKb: 1100,
            verificationStatus: "REJECTED",
            rejectionReason: "Certificate expired December 2023. Valid current renewal from Rescue 1122 is mandatory.",
          },
        ],
      },
      reviews: {
        create: {
          reviewerId: adminUser.id,
          decision: "ACTION_REQUIRED",
          reason: "Civil Defence & Rescue 1122 Fire Safety Certificate is expired. Please upload the 2024-2025 renewed clearance and CDA building stability NOC.",
          internalNotes: "Campus inspection passed, only the civil defence renewal is pending.",
        },
      },
      statusHistory: {
        create: [
          {
            fromStatus: "UNDER_REVIEW",
            toStatus: "ACTION_REQUIRED",
            changedByUserId: adminUser.id,
            reason: "Civil Defence & Rescue 1122 Fire Safety Certificate is expired. Please upload the 2024-2025 renewed clearance and CDA building stability NOC.",
          },
        ],
      },
    },
  });

  // School 9: Apex Cadet Academy (REJECTED - Faisalabad)
  const repSchoolRejected = await prisma.school.create({
    data: {
      id: "school-demo-rejected",
      slug: "apex-cadet-academy-faisalabad",
      name: "Apex Cadet Academy",
      tagline: "STEM first boarding academy in Faisalabad",
      description: "Proposed STEM boarding school rejected following physical land audit non-compliance.",
      schoolType: "BOARDING",
      genderPolicy: "CO_ED",
      boardCurriculum: "FBISE",
      establishedYear: 2023,
      studentTeacherRatio: "15:1",
      campusSizeAcres: 3.0,
      coverImage: "https://images.unsplash.com/photo-1564981797816-1043664bf78d?auto=format&fit=crop&w=1600&q=80",
      address: "Sargodha Road, Near University Town",
      city: "Faisalabad",
      state: "Punjab",
      pincode: "38000",
      phone: "+92 41 850 1199",
      email: "contact@apexcadet.edu.pk",
      status: "REJECTED",
      minAnnualFee: 290000,
      maxAnnualFee: 480000,
      reviews: {
        create: {
          reviewerId: adminUser.id,
          decision: "REJECTED",
          reason: "Discrepancy in land lease deeds. The claimed 4-acre sports ground is non-exclusive municipal park land.",
          internalNotes: "Unresolved legal dispute over plot ownership. Application rejected per PEIRA / Education Department rules.",
        },
      },
      statusHistory: {
        create: [
          {
            fromStatus: "UNDER_REVIEW",
            toStatus: "REJECTED",
            changedByUserId: adminUser.id,
            reason: "Discrepancy in land lease deeds. The claimed 4-acre sports ground is non-exclusive municipal park land.",
          },
        ],
      },
    },
  });

  console.log("Adding representative membership for Roots Millennium Capital Campus...");
  await prisma.schoolMembership.create({
    data: {
      schoolId: millenniumIsb.id,
      userId: repUser.id,
      role: "ADMISSIONS_HEAD",
    },
  });

  // 5. Seed Parent Reviews (Approved, Pending, Flagged, and Spam)
  console.log("Seeding parent reviews and moderation queue...");

  await prisma.schoolReview.createMany({
    data: [
      {
        id: "rev-aitchison-1",
        schoolId: aitchison.id,
        authorUserId: parentUser.id,
        authorName: "Dr. Asad Qureshi",
        authorRelation: "PARENT",
        childGrade: "Prep School (Grade 7)",
        rating: 5,
        title: "Unmatched boarding ethos and historic campus culture",
        comment:
          "My son joined Prep School two years ago. The balance between rigorous Cambridge O-Level academics, equestrian training, and character building is remarkable. Faculty mentoring is truly personal.",
        status: "APPROVED",
        isVerifiedParent: true,
        helpfulCount: 18,
        flagCount: 0,
        spamScore: 0,
        schoolReply:
          "Thank you, Dr. Qureshi. We remain committed to nurturing both scholarship and character across our Junior, Prep, and Senior divisions.",
        schoolRepliedAt: new Date("2026-11-18T10:30:00Z"),
        moderatedByUserId: adminUser.id,
        moderatedAt: new Date("2026-11-16T09:00:00Z"),
      },
      {
        id: "rev-aitchison-2",
        schoolId: aitchison.id,
        authorName: "Mrs. Sadia Mansoor",
        authorRelation: "PARENT",
        childGrade: "Junior School (Grade 4)",
        rating: 4,
        title: "Exceptional sports grounds, morning traffic requires planning",
        comment:
          "The heritage campus and sports facilities are second to none in Lahore. The teachers are attentive and approachable. Only minor point is peak drop-off congestion along The Mall gate.",
        status: "APPROVED",
        isVerifiedParent: true,
        helpfulCount: 9,
        flagCount: 0,
        spamScore: 0,
        moderatedByUserId: adminUser.id,
        moderatedAt: new Date("2026-11-20T11:15:00Z"),
      },
      {
        id: "rev-kgs-1",
        schoolId: kgs.id,
        authorName: "Kamran Siddiqui",
        authorRelation: "ALUMNI",
        childGrade: "College Section (A-Levels)",
        rating: 5,
        title: "World-class debating, STEM labs, and university placements",
        comment:
          "KGS pushes students intellectually like no other school in Karachi. Our cohort secured placements at Oxford, MIT, and LUMS. The new College library wing is a fantastic upgrade.",
        status: "APPROVED",
        isVerifiedParent: true,
        helpfulCount: 24,
        flagCount: 0,
        spamScore: 0,
        moderatedByUserId: adminUser.id,
        moderatedAt: new Date("2026-11-10T14:20:00Z"),
      },
      {
        id: "rev-roots-1",
        schoolId: millenniumIsb.id,
        authorName: "Brig. (R) Farooq Ahmed",
        authorRelation: "PARENT",
        childGrade: "IB Middle Years (MYP)",
        rating: 5,
        title: "Strong inquiry-based IB program with coding & Mandarin",
        comment:
          "The Apple Coding Studio and global exchange exposure have transformed how our daughter approaches problem-solving. Bus fleet GPS tracking gives us daily peace of mind in Islamabad.",
        status: "APPROVED",
        isVerifiedParent: true,
        helpfulCount: 14,
        flagCount: 0,
        spamScore: 0,
        schoolReply:
          "We appreciate your kind words! Our Admissions & Student Life teams take great pride in safe transport and future-ready IB learning.",
        schoolRepliedAt: new Date("2026-12-01T08:45:00Z"),
        moderatedByUserId: adminUser.id,
        moderatedAt: new Date("2026-11-28T16:10:00Z"),
      },
      {
        id: "rev-newlands-1",
        schoolId: newlandsLhr.id,
        authorName: "Ayesha Humayun",
        authorRelation: "PARENT",
        childGrade: "Primary Years (PYP)",
        rating: 4,
        title: "Lush serene campus away from city noise",
        comment:
          "Love the day-boarding schedule and heated swimming pool. My kids enjoy staying back for supervised sports and homework clubs. Transparent PKR billing with no surprise mid-term charges.",
        status: "APPROVED",
        isVerifiedParent: true,
        helpfulCount: 11,
        flagCount: 0,
        spamScore: 0,
        moderatedByUserId: adminUser.id,
        moderatedAt: new Date("2026-11-22T12:00:00Z"),
      },
      {
        id: "rev-apsacs-1",
        schoolId: apsacsRwp.id,
        authorName: "Col. Salman Yousaf",
        authorRelation: "PARENT",
        childGrade: "FSc Pre-Engineering",
        rating: 5,
        title: "Best value academic discipline in Rawalpindi",
        comment:
          "Very disciplined environment with outstanding Federal Board results every year. Tuition fees are significantly more reasonable than private Cambridge campuses while maintaining high lab standards.",
        status: "APPROVED",
        isVerifiedParent: true,
        helpfulCount: 16,
        flagCount: 0,
        spamScore: 0,
        moderatedByUserId: adminUser.id,
        moderatedAt: new Date("2026-11-25T09:30:00Z"),
      },
      {
        id: "rev-bayview-1",
        schoolId: bayViewKhi.id,
        authorName: "Nadia Merchant",
        authorRelation: "PARENT",
        childGrade: "Cambridge O-Levels",
        rating: 4,
        title: "Warm creative community with strong O-Level outcomes",
        comment:
          "Bay View excels at visual arts and personalized attention for shy learners. My daughter gained tremendous confidence before taking her Cambridge exams.",
        status: "APPROVED",
        isVerifiedParent: true,
        helpfulCount: 7,
        flagCount: 0,
        spamScore: 0,
        moderatedByUserId: adminUser.id,
        moderatedAt: new Date("2026-11-29T15:00:00Z"),
      },
      // Pending review awaiting admin approval
      {
        id: "rev-pending-1",
        schoolId: millenniumIsb.id,
        authorName: "Dr. Hina Rizvi",
        authorRelation: "PARENT",
        childGrade: "Early Years (PYP)",
        rating: 4,
        title: "Responsive faculty and well-structured PYP orientation",
        comment:
          "We transferred from overseas in August and the early years teachers made the transition seamless. Classroom sizes are comfortable and campus security checks are thorough.",
        status: "PENDING",
        isVerifiedParent: false,
        helpfulCount: 0,
        flagCount: 0,
        spamScore: 5,
      },
      // Pending review 2
      {
        id: "rev-pending-2",
        schoolId: bayViewKhi.id,
        authorName: "Usman Ghani",
        authorRelation: "GUARDIAN",
        childGrade: "Junior School (Grade 3)",
        rating: 5,
        title: "Great balance between arts and academics in DHA Phase 8",
        comment:
          "Visited during the Saturday open house and enrolled my nephew shortly after. Teachers give detailed quarterly feedback rather than just report card percentages.",
        status: "PENDING",
        isVerifiedParent: false,
        helpfulCount: 0,
        flagCount: 0,
        spamScore: 0,
      },
      // Community-Flagged review requiring admin decision
      {
        id: "rev-flagged-1",
        schoolId: kgs.id,
        authorName: "Anonymous Observer",
        authorRelation: "GUARDIAN",
        rating: 1,
        title: "Worst school ever nobody should apply here!!!",
        comment:
          "Completely terrible place with fake grades and rude staff everywhere. My cousin never even attended but someone told me they charge 50 lakh per month which is a total scam.",
        status: "FLAGGED",
        isVerifiedParent: false,
        helpfulCount: 0,
        flagCount: 3,
        spamScore: 42,
        spamReasons: "Unverified hearsay claim, Excessive exclamation marks, Community flagged (3 reports)",
      },
      // Auto-Flagged Spam review 1 (WhatsApp promo)
      {
        id: "rev-spam-1",
        schoolId: aitchison.id,
        authorName: "Quick Tuition Academy PK",
        authorRelation: "GUARDIAN",
        rating: 5,
        title: "GUARANTEED A* IN O/A LEVELS!! JOIN WHATSAPP GROUP NOW",
        comment:
          "BUY SOLVED PAST PAPERS & GUARANTEED 100% GRADES! Visit http://free-grades-pk.example.com or WhatsApp +92 300 0000123 for instant discount!! LIMITED OFFER CLICK NOW",
        status: "SPAM",
        isVerifiedParent: false,
        helpfulCount: 0,
        flagCount: 2,
        spamScore: 95,
        spamReasons: "External URL detected, Phone/WhatsApp solicitation, Promotional keywords (discount/click now), Excessive uppercase",
      },
      // Auto-Flagged Spam review 2 (Crypto/SEO spam)
      {
        id: "rev-spam-2",
        schoolId: millenniumIsb.id,
        authorName: "PromoBot Deals",
        authorRelation: "PARENT",
        rating: 1,
        title: "EARN FREE MONEY ONLINE WORK FROM HOME FAST",
        comment:
          "Check out https://casino-bonus-promo.example.net telegram channel for daily passive income and free gift cards. Best instant cash payout guaranteed!",
        status: "SPAM",
        isVerifiedParent: false,
        helpfulCount: 0,
        flagCount: 1,
        spamScore: 98,
        spamReasons: "External URL detected, Commercial spam keywords (earn/free money/casino), Excessive uppercase",
      },
    ],
  });

  // Seed individual ReviewFlag reports
  await prisma.reviewFlag.createMany({
    data: [
      {
        reviewId: "rev-flagged-1",
        reporterName: "Dr. Asad Qureshi",
        reportedByUserId: parentUser.id,
        reason: "FAKE_REVIEW",
        details: "Author admits their cousin never attended and cites wildly inaccurate fee numbers.",
      },
      {
        reviewId: "rev-flagged-1",
        reporterName: "KGS Parent Forum Rep",
        reason: "INACCURATE",
        details: "Tuition fee stated is completely fabricated compared to the verified fee schedule.",
      },
      {
        reviewId: "rev-flagged-1",
        reporterName: "Sana Tariq",
        reason: "OFFENSIVE",
        details: "Unconstructive abusive language without verifiable experience.",
      },
      {
        reviewId: "rev-spam-1",
        reporterName: "Hamza Tariq",
        reportedByUserId: repUser.id,
        reason: "ADVERTISING",
        details: "Unauthorized third-party tuition WhatsApp advertisement posted in school reviews.",
      },
      {
        reviewId: "rev-spam-1",
        reporterName: "Parent Reader",
        reason: "SPAM",
        details: "Contains promotional URL and phone solicitation.",
      },
      {
        reviewId: "rev-spam-2",
        reporterName: "Automated Guard",
        reason: "SPAM",
        details: "High-confidence promotional phishing/casino link detected on submission.",
      },
    ],
  });

  // 6. Seed Campus Tour Appointments
  console.log("Seeding campus visit appointments...");
  await prisma.campusAppointment.createMany({
    data: [
      {
        id: "apt-1",
        referenceCode: "SD-VST-4082",
        schoolId: millenniumIsb.id,
        parentUserId: parentUser.id,
        parentName: "Dr. Asad Qureshi",
        parentEmail: "asad.qureshi@example.com",
        parentPhone: "+92 300 845 1290",
        childName: "Zain Qureshi",
        targetGrade: "Grade 6 to 8 (MYP)",
        preferredWindow: "Weekday Morning (10:00 AM - 12:00 PM)",
        preferredDate: "2026-12-28",
        confirmedSlot: "Mon, 28 Dec 2026 at 10:30 AM (Gate 2 Concierge)",
        notes: "Interested in seeing the Apple Coding Studio and science laboratories.",
        status: "CONFIRMED",
        schoolResponseNote: "Confirmed! Ask for Ms. Ayesha at Reception Gate 2. Dedicated parking reserved.",
      },
      {
        id: "apt-2",
        referenceCode: "SD-VST-4109",
        schoolId: aitchison.id,
        parentUserId: parentUser.id,
        parentName: "Dr. Asad Qureshi",
        parentEmail: "asad.qureshi@example.com",
        parentPhone: "+92 300 845 1290",
        childName: "Zain Qureshi",
        targetGrade: "Prep / Middle School (Grade 6 - 8)",
        preferredWindow: "Saturday Open House (11:00 AM)",
        preferredDate: "2027-01-02",
        notes: "Would like to tour the boarding house facilities and equestrian club.",
        status: "REQUESTED",
      },
      {
        id: "apt-3",
        referenceCode: "SD-VST-4155",
        schoolId: millenniumIsb.id,
        parentName: "Sadia Mehmood",
        parentEmail: "sadia.mehmood@example.com",
        parentPhone: "+92 322 987 6543",
        childName: "Amina Mehmood",
        targetGrade: "Early Years & Primary (PYP)",
        preferredWindow: "Weekday Afternoon (02:00 PM - 04:00 PM)",
        preferredDate: "2026-12-30",
        notes: "Relocating from Dubai; would appreciate meeting the PYP coordinator.",
        status: "REQUESTED",
      },
      {
        id: "apt-4",
        referenceCode: "SD-VST-4178",
        schoolId: millenniumIsb.id,
        parentName: "Omar Farooq",
        parentEmail: "omar.farooq@example.com",
        parentPhone: "+92 331 445 2211",
        childName: "Bilal Farooq",
        targetGrade: "IB Diploma & A-Levels",
        preferredWindow: "Virtual Leadership Consultation",
        preferredDate: "2026-12-23",
        confirmedSlot: "Wed, 23 Dec 2026 at 03:00 PM (Zoom Link Emailed)",
        status: "RESCHEDULED",
        schoolResponseNote: "Moved 1 hour earlier due to IB faculty assembly. Zoom link sent to parent email.",
      },
      {
        id: "apt-5",
        referenceCode: "SD-VST-3990",
        schoolId: millenniumIsb.id,
        parentName: "Faisal Raza",
        parentEmail: "faisal.raza@example.com",
        parentPhone: "+92 300 778 9900",
        childName: "Hassan Raza",
        targetGrade: "Grade 6 to 8 (MYP)",
        preferredWindow: "Weekday Morning (10:00 AM - 12:00 PM)",
        preferredDate: "2026-12-10",
        confirmedSlot: "Thu, 10 Dec 2026 at 10:00 AM",
        status: "COMPLETED",
        schoolResponseNote: "Tour completed. Admission assessment packet handed to family.",
      },
      {
        id: "apt-6",
        referenceCode: "SD-VST-4191",
        schoolId: kgs.id,
        parentName: "Zehra Rizwan",
        parentEmail: "zehra.rizwan@example.com",
        parentPhone: "+92 301 234 5678",
        childName: "Sara Rizwan",
        targetGrade: "College Section (A-Levels)",
        preferredWindow: "Weekday Morning (10:00 AM - 12:00 PM)",
        preferredDate: "2027-01-05",
        notes: "Interested in debate club and biotechnology lab facilities.",
        status: "REQUESTED",
      },
      {
        id: "apt-7",
        referenceCode: "SD-VST-4204",
        schoolId: repSchoolPending.id,
        parentName: "Tariq Jamal",
        parentEmail: "tariq.jamal@example.com",
        parentPhone: "+92 345 112 3344",
        childName: "Danial Jamal",
        targetGrade: "Cambridge A-Levels",
        preferredWindow: "Saturday Open House (11:00 AM)",
        preferredDate: "2027-01-09",
        notes: "Early inquiry for August 2027 A-Level intake.",
        status: "REQUESTED",
      },
    ],
  });

  // 7. Seed Admissions Inquiries
  console.log("Seeding admissions inquiries...");
  await prisma.schoolInquiry.createMany({
    data: [
      {
        id: "inq-1",
        schoolId: millenniumIsb.id,
        parentUserId: parentUser.id,
        parentName: "Dr. Asad Qureshi",
        parentEmail: "asad.qureshi@example.com",
        parentPhone: "+92 300 845 1290",
        subject: "Sibling Fee Concession & Bus Route to Sector F-7",
        message:
          "Do you offer a sibling tuition discount if enrolling two children in Grade 3 and Grade 7? Also, does the GPS bus fleet cover Sector F-7/2?",
        status: "RESPONDED",
        responseText:
          "Yes! We offer a 10% sibling concession on annual tuition for the second child. Route 04 passes directly through F-7/2 at 7:20 AM.",
        respondedAt: new Date("2026-12-12T10:15:00Z"),
      },
      {
        id: "inq-2",
        schoolId: millenniumIsb.id,
        parentName: "Maryam Khalid",
        parentEmail: "maryam.k@example.com",
        parentPhone: "+92 312 654 7891",
        subject: "Merit Scholarship Deadlines for IBDP 2027",
        message:
          "Could you share the O-Level grade threshold and application deadline for merit-based scholarships in the IB Diploma cohort?",
        status: "OPEN",
      },
      {
        id: "inq-3",
        schoolId: aitchison.id,
        parentUserId: parentUser.id,
        parentName: "Dr. Asad Qureshi",
        parentEmail: "asad.qureshi@example.com",
        parentPhone: "+92 300 845 1290",
        subject: "Boarding Hostel Allocation Timeline",
        message:
          "When do applications open for full residential boarding for Prep School entrants?",
        status: "OPEN",
      },
    ],
  });

  console.log("Seeding completed successfully with 6 approved schools, 3 verification dossiers, reviews, flags, appointments, and inquiries!");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
