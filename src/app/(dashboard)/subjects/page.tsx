import { ResourceManager } from "@/components/shared/resource-manager";

export default function SubjectsPage() {
  return <ResourceManager resource="subjects" title="Subjects" singular="subject" description="Maintain the curriculum catalogue used by teaching assignments, schedules, and evaluations." fields={[{ key: "name", label: "Subject name", required: true }, { key: "code", label: "Code", required: true }, { key: "description", label: "Description" }]} columns={[{ key: "name", label: "Name" }, { key: "code", label: "Code" }, { key: "description", label: "Description" }]} />;
}
