import {
  BriefcaseBusiness,
  FileClock,
  FileText,
  FolderKanban,
  LayoutDashboard,
  MessageSquareText,
  ReceiptText,
  TimerReset,
} from "lucide-react";

export const navigationItems = [
  { href: "/", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/clients", icon: BriefcaseBusiness, label: "Clients" },
  { href: "/proposals", icon: FileText, label: "Proposals" },
  { href: "/projects", icon: FolderKanban, label: "Projects" },
  { href: "/time-entries", icon: TimerReset, label: "Time Entries" },
  { href: "/invoices", icon: ReceiptText, label: "Invoices" },
  { href: "/deliverables", icon: FileClock, label: "Deliverables" },
  { href: "/communications", icon: MessageSquareText, label: "Communications" },
] as const;
