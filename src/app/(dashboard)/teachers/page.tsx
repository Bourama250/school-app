import { EntityManager } from "@/components/shared/entity-manager";

export default function TeachersPage() {
  return <EntityManager kind="teachers" title="Teachers" singular="teacher" description="Manage faculty records, subjects, contact details, and availability." />;
}
