import { EntityManager } from "@/components/shared/entity-manager";

export default function StudentsPage() {
  return <EntityManager kind="students" title="Students" singular="student" description="Keep enrollment records, contact details, and student status in one dependable directory." />;
}
