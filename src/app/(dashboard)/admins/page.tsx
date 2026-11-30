import { EntityManager } from "@/components/shared/entity-manager";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";

export default async function AdminsPage() {
  const user = await getCurrentUser();
  if (user?.role !== "ADMIN") redirect("/dashboard");
  return <EntityManager kind="admins" title="Administrators" singular="administrator" description="Keep the school operations team organized with clear roles and contact records." />;
}