import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import { getCurrentUser } from "@/lib/auth";

interface DashboardLayoutProps {
  children: ReactNode;
}

export default async function DashboardLayout({ children }: DashboardLayoutProps) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "ADMIN" && user.role !== "STAFF" && user.role !== "STUDENT")
    redirect("/access-denied");
  const canManageSchool = user.role === "ADMIN" || user.role === "STAFF";

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-950">
      <Sidebar isAdmin={user.role === "ADMIN"} canManageSchool={canManageSchool} />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Topbar userName={user.name} email={user.email} />
        <main className="flex-1 overflow-y-auto p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
