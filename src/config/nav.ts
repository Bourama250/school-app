export interface NavItem {
  label: string;
  href: string;
  icon: string;
}

export const navItems: NavItem[] = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: "📊",
  },
  {
    label: "Students",
    href: "/students",
    icon: "👨‍🎓",
  },
  {
    label: "Teachers",
    href: "/teachers",
    icon: "👩‍🏫",
  },
  {
    label: "Tutors",
    href: "/tutors",
    icon: "🧭",
  },
  {
    label: "Admins",
    href: "/admins",
    icon: "🛡️",
  },
  {
    label: "Classes",
    href: "/classes",
    icon: "📚",
  },
  {
    label: "Academic years",
    href: "/academic-years",
    icon: "🗓️",
  },
  {
    label: "Subjects",
    href: "/subjects",
    icon: "🧪",
  },
  {
    label: "Guardians",
    href: "/guardians",
    icon: "👪",
  },
  {
    label: "Rooms",
    href: "/rooms",
    icon: "🚪",
  },
  {
    label: "Operations",
    href: "/operations",
    icon: "🧭",
  },
  {
    label: "Settings",
    href: "/settings",
    icon: "⚙️",
  },
];
