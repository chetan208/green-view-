import {
  GraduationCap,
  Users,
  CreditCard,
  Bus,
  Settings,
  Inbox,
  BookOpen,
  Banknote,
  ClipboardList,
  Calendar,
  Mail,
  FileText,
  Image as ImageIcon,
  LucideIcon
} from "lucide-react";

export interface ModuleType {
  id: string;
  label: string;
  icon: LucideIcon;
  color: string;
  bg: string;
  description: string;
  status: "active" | "coming-soon";
}

export const websiteModules = ["website", "contact", "calendar", "toppers", "notices", "papers", "media", "admissions", "hero-images"];

export const modules: ModuleType[] = [
  {
    id: "website", label: "Website Overview", icon: ImageIcon, color: "#166534",
    bg: "rgba(22,101,52,0.1)", description: "View website activity and manage school content.", status: "active",
  },
  {
    id: "students",
    label: "Student Management",
    icon: GraduationCap,
    color: "#166534", 
    bg: "rgba(22,101,52,0.1)",
    description: "Enroll, track attendance, and manage student records.",
    status: "active",
  },
  {
    id: "fees",
    label: "Fee Management",
    icon: CreditCard,
    color: "#166534",
    bg: "rgba(22,101,52,0.1)",
    description: "Fee collection, receipts, dues, and reports.",
    status: "active",
  },
  {
    id: "transport",
    label: "Transport",
    icon: Bus,
    color: "#166534",
    bg: "rgba(22,101,52,0.1)",
    description: "Station fee rates, route management, and student bus allocation.",
    status: "active",
  },
   {
    id: "staff",
    label: "Staff & HR",
    icon: Users,
    color: "#166534",
    bg: "rgba(22,101,52,0.1)",
    description: "Employee profiles, payroll, leaves, and scheduling.",
    status: "active",
  },
  {
    id: "toppers",
    label: "Academic Toppers",
    icon: BookOpen,
    color: "#166534",
    bg: "rgba(22,101,52,0.1)",
    description: "Manage and showcase the top performing students.",
    status: "active",
  },
  {
    id: "admissions",
    label: "Admissions",
    icon: Inbox,
    color: "#166534",
    bg: "rgba(22,101,52,0.1)",
    description: "Manage online registration applications.",
    status: "active",
  },
  {
    id: "academics",
    label: "Academics",
    icon: BookOpen,
    color: "#166534",
    bg: "rgba(22,101,52,0.1)",
    description: "Manage classes, sections, and subjects.",
    status: "active",
  },

  {
    id: "contact",
    label: "Contact Inquiries",
    icon: Mail,
    color: "#4f46e5",
    bg: "rgba(79,70,229,0.1)",
    description: "View messages & feedback from visitors.",
    status: "active",
  },
  {
    id: "calendar",
    label: "Academic Calendar",
    icon: Calendar,
    color: "#e11d48",
    bg: "rgba(225,29,72,0.1)",
    description: "Schedule holidays, exams & school events.",
    status: "active",
  },
  {
    id: "notices",
    label: "Notices & Announcements",
    icon: FileText,
    color: "#059669",
    bg: "rgba(5,150,105,0.1)",
    description: "Publish circulars and school updates.",
    status: "active",
  },
  {
    id: "papers",
    label: "Study Materials",
    icon: BookOpen,
    color: "#0284c7",
    bg: "rgba(2,132,199,0.1)",
    description: "Upload question papers and syllabi.",
    status: "active",
  },
  {
    id: "media",
    label: "Media & Photo Gallery",
    icon: ImageIcon,
    color: "#9333ea",
    bg: "rgba(147,51,234,0.1)",
    description: "Manage photo albums & video clips.",
    status: "active",
  },
  {
    id: "hero-images",
    label: "Hero Images",
    icon: ImageIcon,
    color: "#ec4899",
    bg: "rgba(236,72,153,0.1)",
    description: "Manage homepage slider images.",
    status: "active",
  }
];

export const summaryStats = [
  { label: "Total Students", value: "—", color: "#166534", icon: GraduationCap },
  { label: "Teaching Staff", value: "—", color: "#166534", icon: Users },
  { label: "Pending Fees (Students)", value: "—", color: "#166534", icon: CreditCard },
  { label: "Total Collection", value: "—", color: "#166534", icon: Banknote },
  { label: "Pending Admissions", value: "—", color: "#166534", icon: ClipboardList },
  { label: "Active Session", value: "—", color: "#166534", icon: Calendar },
];
