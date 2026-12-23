"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion, AnimatePresence } from "framer-motion";
import { FullSchoolApplicationSchema, FullSchoolApplicationInput } from "@/lib/validation/school";
import { useDemoAuth } from "@/components/layout/DemoRoleContext";
import { createSchoolApplication } from "@/lib/firebase/applicationRepository";
import {
  uploadPrivateDocument,
  uploadSchoolImage,
} from "@/lib/firebase/storage";
import {
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Upload,
  AlertCircle,
  FileText,
  ShieldCheck,
  Trash2,
  Lock,
} from "lucide-react";

export function MultiStepApplicationForm() {
  const router = useRouter();
  const { currentUser } = useDemoAuth();
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionSuccess, setSubmissionSuccess] = useState(false);
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  const [heroImageKey, setHeroImageKey] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);

  // Private vault upload state
  const [selectedDocType, setSelectedDocType] = useState("AFFILIATION_CERTIFICATE");
  const [customDocTitle, setCustomDocTitle] = useState("");
  const [uploadingFile, setUploadingFile] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    trigger,
    formState: { errors },
  } = useForm<FullSchoolApplicationInput>({
    resolver: zodResolver(FullSchoolApplicationSchema),
    defaultValues: {
      name: "",
      tagline: "",
      description: "",
      schoolType: "DAY",
      genderPolicy: "CO_ED",
      boardCurriculum: "CAMBRIDGE",
      establishedYear: 2015,
      studentTeacherRatio: "12:1",
      academicSession: "August to May",
      website: "https://example-school.edu.pk",
      address: "",
      city: "Lahore",
      area: "",
      state: "Punjab",
      pincode: "54000",
      mapCoordinates: "",
      phone: "+92 300 112 2334",
      email: currentUser.email || "admissions@newschool.edu.pk",
      campusSizeAcres: 8.5,
      coverImage: "",
      minAnnualFee: 280000,
      maxAnnualFee: 540000,
      gradeLevels: [
        "Early Years (Nursery - KG)",
        "Primary (Grade 1 - 5)",
        "Middle / Prep (Grade 6 - 8)",
        "Cambridge O-Levels / Matric",
      ],
      facilities: ["Smart Classrooms", "Robotics & AI Lab", "Olympic Swimming Pool", "Auditorium"],
      documents: [],
    },
  });

  const selectedGrades = watch("gradeLevels") || [];
  const selectedFacilities = watch("facilities") || [];
  const documents = watch("documents") || [];

  const toggleGrade = (grade: string) => {
    const updated = selectedGrades.includes(grade)
      ? selectedGrades.filter((g) => g !== grade)
      : [...selectedGrades, grade];
    setValue("gradeLevels", updated, { shouldValidate: true });
  };

  const toggleFacility = (facility: string) => {
    const updated = selectedFacilities.includes(facility)
      ? selectedFacilities.filter((f) => f !== facility)
      : [...selectedFacilities, facility];
    setValue("facilities", updated, { shouldValidate: true });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError(null);

    if (!["application/pdf", "image/jpeg", "image/png"].includes(file.type)) {
      setUploadError("Invalid file format. Please upload PDF, JPG, or PNG certificates only.");
      e.target.value = "";
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setUploadError("File exceeds 10 MB maximum certificate limit.");
      e.target.value = "";
      return;
    }

    setUploadingFile(true);
    try {
      const uploaded = await uploadPrivateDocument(file, currentUser.id);
      setValue(
        "documents",
        [
          ...documents,
          {
            documentType: selectedDocType,
            title: customDocTitle.trim() || file.name,
            ...uploaded,
            fileUrl: `firebase-storage://${uploaded.storageKey}`,
          },
        ],
        { shouldValidate: true }
      );
      setCustomDocTitle("");
    } catch (err: any) {
      setUploadError(err.message || "Failed to upload document to private vault.");
    } finally {
      setUploadingFile(false);
      e.target.value = "";
    }
  };

  const removeDocument = (idx: number) => {
    if (documents.length <= 1) {
      setUploadError("At least one statutory document must remain attached.");
      return;
    }
    const next = documents.filter((_, i) => i !== idx);
    setValue("documents", next, { shouldValidate: true });
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError(null);
    setUploadingImage(true);
    try {
      const uploaded = await uploadSchoolImage(file, currentUser.id);
      setHeroImageKey(uploaded.imageKey);
      setValue("coverImage", uploaded.downloadUrl, { shouldValidate: true });
    } catch (error) {
      setUploadError(
        error instanceof Error ? error.message : "School cover upload failed."
      );
    } finally {
      setUploadingImage(false);
      e.target.value = "";
    }
  };

  const nextStep = async () => {
    let fieldsToValidate: any[] = [];
    if (currentStep === 1) {
      fieldsToValidate = [
        "name",
        "tagline",
        "description",
        "schoolType",
        "genderPolicy",
        "boardCurriculum",
        "establishedYear",
        "studentTeacherRatio",
      ];
    } else if (currentStep === 2) {
      fieldsToValidate = [
        "address",
        "city",
        "area",
        "state",
        "pincode",
        "mapCoordinates",
        "phone",
        "email",
        "campusSizeAcres",
        "coverImage",
      ];
    } else if (currentStep === 3) {
      fieldsToValidate = ["minAnnualFee", "maxAnnualFee", "gradeLevels", "facilities"];
    } else if (currentStep === 4) {
      fieldsToValidate = ["documents"];
    }

    const isValid = await trigger(fieldsToValidate);
    if (isValid) {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const prevStep = () => setCurrentStep((prev) => Math.max(prev - 1, 1));

  const onSubmit = async (data: FullSchoolApplicationInput) => {
    if (!currentUser.id) {
      setSubmissionError("Sign in with Google before submitting a school application.");
      return;
    }

    setIsSubmitting(true);
    setSubmissionError(null);

    if (!heroImageKey) {
      setIsSubmitting(false);
      setSubmissionError("Upload a campus cover image before submitting.");
      setCurrentStep(2);
      return;
    }

    let result: { success: boolean; error?: string };
    try {
      await createSchoolApplication(data, currentUser.id, heroImageKey);
      result = { success: true };
    } catch (error) {
      console.error("School application submission failed:", error);
      result = {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to submit school application.",
      };
    } finally {
      setIsSubmitting(false);
    }

    if (result.success) {
      setSubmissionSuccess(true);
    } else {
      setSubmissionError(result.error || "Submission failed. Please check form inputs.");
    }
  };

  const stepsHeader = [
    { num: 1, title: "Identity & Affiliation" },
    { num: 2, title: "Location & Campus" },
    { num: 3, title: "Grades & PKR Fees" },
    { num: 4, title: "Statutory Vault" },
    { num: 5, title: "Review & Submit" },
  ];

  if (submissionSuccess) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-ivory-50 rounded-3xl p-8 sm:p-12 border border-ivory-300 shadow-card text-center max-w-2xl mx-auto space-y-6"
      >
        <div className="w-16 h-16 rounded-full bg-forest-100 text-forest-800 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-10 h-10 text-forest-700" />
        </div>
        <h2 className="font-serif text-3xl font-bold text-charcoal-950">
          Application Successfully Submitted
        </h2>
        <p className="text-sm text-charcoal-700 leading-relaxed">
          Your institutional dossier has been entered into the SchoolDekho Pakistan verification queue with status <strong className="text-forest-900">SUBMITTED</strong>. Our compliance committee will review your board affiliation, PEIRA / provincial NOC, and Rescue 1122 fire clearance within 3 business days.
        </p>

        <div className="p-4 rounded-xl bg-ivory-200 border border-ivory-300 text-xs text-charcoal-700 text-left space-y-2">
          <div className="flex items-center gap-2 font-semibold text-forest-900">
            <ShieldCheck className="w-4 h-4 text-forest-700" />
            <span>Next Steps in Committee Verification</span>
          </div>
          <p className="text-[11px] text-charcoal-600">
            You can monitor real-time review progress, respond to auditor correction requests, or inspect your submitted vault documents in the School Representative Portal.
          </p>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            onClick={() => router.push("/school/application")}
            className="w-full sm:w-auto px-6 py-3 rounded-xl text-xs sm:text-sm font-semibold bg-forest-900 text-ivory-50 hover:bg-forest-800 transition-all shadow-subtle"
          >
            Go to Application Portal
          </button>
          <button
            onClick={() => router.push("/admin/applications")}
            className="w-full sm:w-auto px-5 py-3 rounded-xl text-xs sm:text-sm font-semibold border border-forest-900/30 text-forest-950 hover:bg-forest-900 hover:text-ivory-50 transition-all"
          >
            View in Admin Queue (Demo)
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="bg-ivory-50 rounded-3xl p-6 sm:p-10 border border-ivory-300 shadow-card max-w-4xl mx-auto space-y-8">
      {/* Stepper Header */}
      <div>
        <div className="flex items-center justify-between pb-6 border-b border-ivory-200">
          {stepsHeader.map((step) => {
            const isDone = currentStep > step.num;
            const isCurrent = currentStep === step.num;
            return (
              <div key={step.num} className="flex items-center gap-2">
                <div
                  className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                    isDone
                      ? "bg-forest-900 text-ivory-50"
                      : isCurrent
                      ? "bg-forest-700 text-ivory-50 ring-4 ring-forest-100"
                      : "bg-ivory-200 text-charcoal-400"
                  }`}
                >
                  {isDone ? <CheckCircle2 className="w-4 h-4 text-brass-400" /> : step.num}
                </div>
                <span className="hidden md:inline text-xs font-semibold text-charcoal-800">
                  {step.title}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <AnimatePresence mode="wait">
          {/* Step 1: Identity & Affiliation */}
          {currentStep === 1 && (
            <motion.div
              key="step-1"
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.2 }}
              className="space-y-5"
            >
              <div>
                <h3 className="font-serif text-xl font-bold text-charcoal-950">
                  1. Institutional Identity & Board Affiliation
                </h3>
                <p className="text-xs text-charcoal-600 mt-1">
                  Provide legal establishment identity and educational board accreditation details.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-charcoal-700 block mb-1">
                    Official School Name *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Margalla Crescent Grammar School"
                    {...register("name")}
                    className="w-full bg-ivory-100 border border-ivory-300 rounded-xl px-3.5 py-2.5 text-xs text-charcoal-900 focus:outline-none focus:border-forest-700"
                  />
                  {errors.name && <p className="text-[11px] text-red-600 mt-1">{errors.name.message}</p>}
                </div>

                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-charcoal-700 block mb-1">
                    Tagline / Motto *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Cultivating intellectual rigor and ethical leadership in Pakistan"
                    {...register("tagline")}
                    className="w-full bg-ivory-100 border border-ivory-300 rounded-xl px-3.5 py-2.5 text-xs text-charcoal-900 focus:outline-none focus:border-forest-700"
                  />
                  {errors.tagline && <p className="text-[11px] text-red-600 mt-1">{errors.tagline.message}</p>}
                </div>

                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-charcoal-700 block mb-1">
                    Institutional Overview & Pedagogical Ethos *
                  </label>
                  <textarea
                    rows={4}
                    placeholder="Describe campus philosophy, faculty qualifications, science & sports programs..."
                    {...register("description")}
                    className="w-full bg-ivory-100 border border-ivory-300 rounded-xl p-3.5 text-xs text-charcoal-900 focus:outline-none focus:border-forest-700"
                  />
                  {errors.description && <p className="text-[11px] text-red-600 mt-1">{errors.description.message}</p>}
                </div>

                <div>
                  <label className="text-xs font-semibold text-charcoal-700 block mb-1">
                    Board / Curriculum *
                  </label>
                  <select
                    {...register("boardCurriculum")}
                    className="w-full bg-ivory-100 border border-ivory-300 rounded-xl px-3.5 py-2.5 text-xs text-charcoal-900 focus:outline-none"
                  >
                    <option value="CAMBRIDGE">Cambridge (CAIE O/A Levels & IGCSE)</option>
                    <option value="IB">International Baccalaureate (IB)</option>
                    <option value="FBISE">Federal Board (FBISE)</option>
                    <option value="AKU_EB">Aga Khan Board (AKU-EB)</option>
                    <option value="MATRIC_FSC">Provincial Boards (Matric / FSc)</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-charcoal-700 block mb-1">
                    Institution Format *
                  </label>
                  <select
                    {...register("schoolType")}
                    className="w-full bg-ivory-100 border border-ivory-300 rounded-xl px-3.5 py-2.5 text-xs text-charcoal-900 focus:outline-none"
                  >
                    <option value="DAY">Day School</option>
                    <option value="BOARDING">Full Boarding (Residential)</option>
                    <option value="DAY_BOARDING">Day-Boarding</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-charcoal-700 block mb-1">
                    Gender Policy *
                  </label>
                  <select
                    {...register("genderPolicy")}
                    className="w-full bg-ivory-100 border border-ivory-300 rounded-xl px-3.5 py-2.5 text-xs text-charcoal-900 focus:outline-none"
                  >
                    <option value="CO_ED">Co-Educational</option>
                    <option value="BOYS_ONLY">Boys Only</option>
                    <option value="GIRLS_ONLY">Girls Only</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-charcoal-700 block mb-1">
                    Established Year *
                  </label>
                  <input
                    type="number"
                    {...register("establishedYear")}
                    className="w-full bg-ivory-100 border border-ivory-300 rounded-xl px-3.5 py-2.5 text-xs text-charcoal-900 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-charcoal-700 block mb-1">
                    Student-Teacher Ratio *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 12:1"
                    {...register("studentTeacherRatio")}
                    className="w-full bg-ivory-100 border border-ivory-300 rounded-xl px-3.5 py-2.5 text-xs text-charcoal-900 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-charcoal-700 block mb-1">
                    Official Website
                  </label>
                  <input
                    type="url"
                    placeholder="https://school.edu.pk"
                    {...register("website")}
                    className="w-full bg-ivory-100 border border-ivory-300 rounded-xl px-3.5 py-2.5 text-xs text-charcoal-900 focus:outline-none"
                  />
                </div>
              </div>
            </motion.div>
          )}

          {/* Step 2: Location & Campus */}
          {currentStep === 2 && (
            <motion.div
              key="step-2"
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.2 }}
              className="space-y-5"
            >
              <div>
                <h3 className="font-serif text-xl font-bold text-charcoal-950">
                  2. Campus Location, Contacts & Physical Scale
                </h3>
                <p className="text-xs text-charcoal-600 mt-1">
                  Parents will use these Pakistani campus details to arrange in-person visits.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-charcoal-700 block mb-1">
                    Street Address *
                  </label>
                  <input
                    type="text"
                    placeholder="Plot / Sector / Road (e.g. Phase 6, DHA)"
                    {...register("address")}
                    className="w-full bg-ivory-100 border border-ivory-300 rounded-xl px-3.5 py-2.5 text-xs text-charcoal-900 focus:outline-none"
                  />
                  {errors.address && <p className="text-[11px] text-red-600 mt-1">{errors.address.message}</p>}
                </div>

                <div>
                  <label className="text-xs font-semibold text-charcoal-700 block mb-1">
                    City *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Lahore, Karachi, Islamabad"
                    {...register("city")}
                    className="w-full bg-ivory-100 border border-ivory-300 rounded-xl px-3.5 py-2.5 text-xs text-charcoal-900 focus:outline-none"
                  />
                  {errors.city && <p className="text-[11px] text-red-600 mt-1">{errors.city.message}</p>}
                </div>

                <div>
                  <label className="text-xs font-semibold text-charcoal-700 block mb-1">
                    Area / Neighborhood *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. DHA Phase 6"
                    {...register("area")}
                    className="w-full bg-ivory-100 border border-ivory-300 rounded-xl px-3.5 py-2.5 text-xs text-charcoal-900 focus:outline-none"
                  />
                  {errors.area && <p className="text-[11px] text-red-600 mt-1">{errors.area.message}</p>}
                </div>

                <div>
                  <label className="text-xs font-semibold text-charcoal-700 block mb-1">
                    Province / Region *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Punjab, Sindh, Federal Capital, KPK"
                    {...register("state")}
                    className="w-full bg-ivory-100 border border-ivory-300 rounded-xl px-3.5 py-2.5 text-xs text-charcoal-900 focus:outline-none"
                  />
                  {errors.state && <p className="text-[11px] text-red-600 mt-1">{errors.state.message}</p>}
                </div>

                <div>
                  <label className="text-xs font-semibold text-charcoal-700 block mb-1">
                    Map Coordinates (latitude, longitude) *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 31.5204, 74.3587"
                    {...register("mapCoordinates")}
                    className="w-full bg-ivory-100 border border-ivory-300 rounded-xl px-3.5 py-2.5 text-xs text-charcoal-900 focus:outline-none"
                  />
                  {errors.mapCoordinates && <p className="text-[11px] text-red-600 mt-1">{errors.mapCoordinates.message}</p>}
                </div>

                <div>
                  <label className="text-xs font-semibold text-charcoal-700 block mb-1">
                    Postal Code (5-Digit) *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 54000, 75500, 44000"
                    {...register("pincode")}
                    className="w-full bg-ivory-100 border border-ivory-300 rounded-xl px-3.5 py-2.5 text-xs text-charcoal-900 focus:outline-none"
                  />
                  {errors.pincode && <p className="text-[11px] text-red-600 mt-1">{errors.pincode.message}</p>}
                </div>

                <div>
                  <label className="text-xs font-semibold text-charcoal-700 block mb-1">
                    Campus Area (Acres) *
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    {...register("campusSizeAcres")}
                    className="w-full bg-ivory-100 border border-ivory-300 rounded-xl px-3.5 py-2.5 text-xs text-charcoal-900 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-charcoal-700 block mb-1">
                    Admissions Office Phone (Pakistan) *
                  </label>
                  <input
                    type="tel"
                    placeholder="+92 300 112 2334"
                    {...register("phone")}
                    className="w-full bg-ivory-100 border border-ivory-300 rounded-xl px-3.5 py-2.5 text-xs text-charcoal-900 focus:outline-none"
                  />
                  {errors.phone && <p className="text-[11px] text-red-600 mt-1">{errors.phone.message}</p>}
                </div>

                <div>
                  <label className="text-xs font-semibold text-charcoal-700 block mb-1">
                    Admissions Contact Email *
                  </label>
                  <input
                    type="email"
                    {...register("email")}
                    className="w-full bg-ivory-100 border border-ivory-300 rounded-xl px-3.5 py-2.5 text-xs text-charcoal-900 focus:outline-none"
                  />
                  {errors.email && <p className="text-[11px] text-red-600 mt-1">{errors.email.message}</p>}
                </div>

                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-charcoal-700 block mb-1">
                    Primary Campus Photograph *
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    disabled={uploadingImage}
                    onChange={handleCoverUpload}
                    className="w-full bg-ivory-100 border border-ivory-300 rounded-xl px-3.5 py-2.5 text-xs text-charcoal-900 focus:outline-none"
                  />
                  {uploadingImage && <p className="text-[11px] text-charcoal-600 mt-1">Uploading campus photograph…</p>}
                  {heroImageKey && <p className="text-[11px] text-forest-800 mt-1">Campus image uploaded.</p>}
                  {errors.coverImage && <p className="text-[11px] text-red-600 mt-1">{errors.coverImage.message}</p>}
                </div>
              </div>
            </motion.div>
          )}

          {/* Step 3: Grades & Fees */}
          {currentStep === 3 && (
            <motion.div
              key="step-3"
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.2 }}
              className="space-y-5"
            >
              <div>
                <h3 className="font-serif text-xl font-bold text-charcoal-950">
                  3. Grade Offerings & Annual Tuition Bracket (PKR)
                </h3>
                <p className="text-xs text-charcoal-600 mt-1">
                  Provide transparent fee ranges in Pakistani Rupees and check the grade cohorts offered at your campus.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-charcoal-700 block mb-1">
                    Minimum Annual Tuition (PKR / Rs.) *
                  </label>
                  <input
                    type="number"
                    step="10000"
                    {...register("minAnnualFee")}
                    className="w-full bg-ivory-100 border border-ivory-300 rounded-xl px-3.5 py-2.5 text-xs text-charcoal-900 focus:outline-none"
                  />
                  {errors.minAnnualFee && <p className="text-[11px] text-red-600 mt-1">{errors.minAnnualFee.message}</p>}
                </div>

                <div>
                  <label className="text-xs font-semibold text-charcoal-700 block mb-1">
                    Maximum Annual Tuition (PKR / Rs.) *
                  </label>
                  <input
                    type="number"
                    step="10000"
                    {...register("maxAnnualFee")}
                    className="w-full bg-ivory-100 border border-ivory-300 rounded-xl px-3.5 py-2.5 text-xs text-charcoal-900 focus:outline-none"
                  />
                  {errors.maxAnnualFee && <p className="text-[11px] text-red-600 mt-1">{errors.maxAnnualFee.message}</p>}
                </div>

                {/* Grade Cohorts */}
                <div className="sm:col-span-2 pt-2">
                  <label className="text-xs font-semibold text-charcoal-700 block mb-2">
                    Select Grade Offerings *
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {[
                      "Early Years (Nursery - KG)",
                      "Primary (Grade 1 - 5)",
                      "Middle / Prep (Grade 6 - 8)",
                      "Cambridge O-Levels / Matric",
                      "Cambridge A-Levels / FSc / IBDP",
                    ].map((g) => (
                      <button
                        type="button"
                        key={g}
                        onClick={() => toggleGrade(g)}
                        className={`p-2.5 rounded-xl text-xs font-semibold border text-left transition-all ${
                          selectedGrades.includes(g)
                            ? "bg-forest-900 text-ivory-50 border-forest-800"
                            : "bg-ivory-100 text-charcoal-700 border-ivory-300 hover:border-forest-600"
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                  {errors.gradeLevels && <p className="text-[11px] text-red-600 mt-1">{errors.gradeLevels.message}</p>}
                </div>

                {/* Key Facilities */}
                <div className="sm:col-span-2 pt-2">
                  <label className="text-xs font-semibold text-charcoal-700 block mb-2">
                    Select Signature Facilities *
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {[
                      "Smart Classrooms",
                      "Robotics & AI Lab",
                      "Olympic Swimming Pool",
                      "Auditorium & Arts Wing",
                      "Cricket & Football Grounds",
                      "Equestrian Arena",
                      "24/7 Medical Infirmary",
                      "GPS-Monitored Transport Fleet",
                    ].map((fac) => (
                      <button
                        type="button"
                        key={fac}
                        onClick={() => toggleFacility(fac)}
                        className={`p-2.5 rounded-xl text-xs font-medium border text-left transition-all ${
                          selectedFacilities.includes(fac)
                            ? "bg-forest-100 text-forest-950 border-forest-400 font-semibold"
                            : "bg-ivory-100 text-charcoal-700 border-ivory-300 hover:border-forest-600"
                        }`}
                      >
                        {fac}
                      </button>
                    ))}
                  </div>
                  {errors.facilities && <p className="text-[11px] text-red-600 mt-1">{errors.facilities.message}</p>}
                </div>
              </div>
            </motion.div>
          )}

          {/* Step 4: Verification Documents */}
          {currentStep === 4 && (
            <motion.div
              key="step-4"
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.2 }}
              className="space-y-5"
            >
              <div>
                <h3 className="font-serif text-xl font-bold text-charcoal-950">
                  4. Statutory Compliance & Evidence Vault
                </h3>
                <p className="text-xs text-charcoal-600 mt-1">
                  Upload legitimate certification records (PDF, JPG, or PNG up to 10 MB). Uploaded files are written to an isolated private directory outside public static hosting and inspected only by verification officers.
                </p>
              </div>

              {/* Attached Documents List */}
              <div className="space-y-3">
                {documents.map((doc, idx) => (
                  <div
                    key={`${doc.storageKey}-${idx}`}
                    className="p-4 rounded-xl bg-ivory-100 border border-ivory-300 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-forest-900 text-ivory-50 flex items-center justify-center flex-shrink-0">
                        <FileText className="w-4 h-4 text-brass-400" />
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-semibold text-charcoal-900 truncate">{doc.title}</h4>
                        <span className="text-[10px] text-charcoal-500 block truncate">
                          {doc.fileName} • {doc.fileSizeKb} KB • {doc.documentType}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-forest-100 text-forest-900 border border-forest-200 inline-flex items-center gap-1">
                        <Lock className="w-2.5 h-2.5" /> Vault Ready
                      </span>
                      <button
                        type="button"
                        onClick={() => removeDocument(idx)}
                        aria-label={`Remove ${doc.title}`}
                        className="p-1.5 rounded-lg text-charcoal-500 hover:text-red-700 hover:bg-red-50 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Local Private Upload Controls */}
              <div className="p-5 border-2 border-dashed border-ivory-300 rounded-2xl bg-ivory-100/60 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-semibold text-charcoal-700 block mb-1">
                      Certificate Type
                    </label>
                    <select
                      value={selectedDocType}
                      onChange={(e) => setSelectedDocType(e.target.value)}
                      className="w-full bg-ivory-50 border border-ivory-300 rounded-xl px-3 py-2 text-xs text-charcoal-900 focus:outline-none"
                    >
                      <option value="AFFILIATION_CERTIFICATE">Board Affiliation Certificate (CAIE / IB / FBISE)</option>
                      <option value="NOC_STATE">PEIRA / Provincial Education NOC</option>
                      <option value="FIRE_SAFETY_CERT">Rescue 1122 / Civil Defence Fire Clearance</option>
                      <option value="LAND_REGISTRATION">Campus Ownership / Lease Deed</option>
                      <option value="AUDITED_BALANCE_SHEET">Audited Financial Statement</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-charcoal-700 block mb-1">
                      Document Label
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. PEIRA Registration Renewal 2026"
                      value={customDocTitle}
                      onChange={(e) => setCustomDocTitle(e.target.value)}
                      className="w-full bg-ivory-50 border border-ivory-300 rounded-xl px-3 py-2 text-xs text-charcoal-900 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="text-center space-y-2 pt-1">
                  <label className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-forest-900 text-ivory-50 hover:bg-forest-800 cursor-pointer transition-all shadow-subtle">
                    <Upload className="w-4 h-4 text-brass-400" />
                    <span>{uploadingFile ? "Encrypting & Storing..." : "Upload Certificate File (PDF / PNG / JPG)"}</span>
                    <input
                      type="file"
                      accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg"
                      disabled={uploadingFile}
                      onChange={handleFileUpload}
                      className="sr-only"
                    />
                  </label>
                  <p className="text-[11px] text-charcoal-500">
                    Development local vault (`private_uploads/` outside `public/`). Max 10 MB per file.
                  </p>
                </div>

                {uploadError && (
                  <div className="p-3 rounded-xl bg-red-100 border border-red-300 text-xs text-red-900 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-red-700 flex-shrink-0" />
                    <span>{uploadError}</span>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* Step 5: Final Review & Submit */}
          {currentStep === 5 && (
            <motion.div
              key="step-5"
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.2 }}
              className="space-y-5"
            >
              <div>
                <h3 className="font-serif text-xl font-bold text-charcoal-950">
                  5. Review Institutional Dossier & Authorize
                </h3>
                <p className="text-xs text-charcoal-600 mt-1">
                  Verify accuracy before submitting for formal statutory audit.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-ivory-100 border border-ivory-300 space-y-3 text-xs text-charcoal-800">
                <div className="grid grid-cols-2 gap-4 pb-3 border-b border-ivory-200">
                  <div>
                    <span className="text-charcoal-500 font-semibold block">Institution</span>
                    <span className="font-bold text-sm text-forest-950">{watch("name")}</span>
                  </div>
                  <div>
                    <span className="text-charcoal-500 font-semibold block">Board & Format</span>
                    <span>{watch("boardCurriculum")} • {watch("schoolType")}</span>
                  </div>
                  <div>
                    <span className="text-charcoal-500 font-semibold block">Location</span>
                    <span>{watch("city")}, {watch("state")} ({watch("pincode")})</span>
                  </div>
                  <div>
                    <span className="text-charcoal-500 font-semibold block">Annual Tuition Range (PKR)</span>
                    <span>Rs. {Number(watch("minAnnualFee") || 0).toLocaleString()} – Rs. {Number(watch("maxAnnualFee") || 0).toLocaleString()}</span>
                  </div>
                </div>

                <div className="pt-1">
                  <span className="text-charcoal-500 font-semibold block mb-1">Uploaded Evidence:</span>
                  <span className="font-medium text-forest-900">
                    {documents.length} statutory certificate{documents.length === 1 ? "" : "s"} staged in private vault
                  </span>
                </div>
              </div>

              {submissionError && (
                <div className="p-3.5 rounded-xl bg-red-100 border border-red-300 text-xs text-red-900 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-red-700 flex-shrink-0" />
                  <span>{submissionError}</span>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Navigation Buttons */}
        <div className="pt-4 border-t border-ivory-200 flex items-center justify-between">
          {currentStep > 1 ? (
            <button
              type="button"
              onClick={prevStep}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold border border-ivory-300 bg-ivory-50 text-charcoal-800 hover:bg-ivory-200 transition-all flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Previous</span>
            </button>
          ) : <div />}

          {currentStep < 5 ? (
            <button
              type="button"
              onClick={nextStep}
              className="px-6 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-forest-900 text-ivory-50 hover:bg-forest-800 transition-all flex items-center gap-1.5 shadow-subtle"
            >
              <span>Continue</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-7 py-3 rounded-xl text-xs sm:text-sm font-semibold bg-brass-400 text-charcoal-950 hover:bg-brass-300 transition-all flex items-center gap-2 shadow-subtle disabled:opacity-50 font-bold"
            >
              <ShieldCheck className="w-4 h-4 text-charcoal-900" />
              <span>{isSubmitting ? "Submitting Dossier..." : "Submit for Accreditation Audit"}</span>
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
