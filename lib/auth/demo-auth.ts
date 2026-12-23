export type UserRole = "PARENT" | "SCHOOL_REPRESENTATIVE" | "PLATFORM_ADMIN";

export interface DemoUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  designation?: string;
  schoolId?: string;
  schoolName?: string;
  phone?: string;
}

export const DEMO_USERS: Record<UserRole, DemoUser> = {
  PARENT: {
    id: "user-parent-demo",
    name: "Dr. Asad Qureshi",
    email: "asad.qureshi@example.com",
    phone: "+92 300 845 1290",
    role: "PARENT",
    designation: "Prospective Parent (Grade 7, Lahore)",
  },
  SCHOOL_REPRESENTATIVE: {
    id: "user-rep-demo",
    name: "Hamza Tariq",
    email: "admissions@millenniumschools.edu.pk",
    phone: "+92 321 556 7890",
    role: "SCHOOL_REPRESENTATIVE",
    designation: "Head of Admissions & Institutional Relations",
    schoolId: "school-demo-pending",
    schoolName: "Cedar College Clifton Campus",
  },
  PLATFORM_ADMIN: {
    id: "user-admin-demo",
    name: "Tariq Mehmood Khan",
    email: "admin@schooldekho.com",
    phone: "+92 333 445 6789",
    role: "PLATFORM_ADMIN",
    designation: "Senior Accreditation Officer (PEIRA / Inspection Directorate)",
  },
};
