import { ResourceManager } from "@/components/shared/resource-manager";

export default function AcademicYearsPage() {
  return <ResourceManager resource="academic-years" title="Academic years" singular="academic year" description="Manage school years and keep classes, enrollments, and reports tied to the right period." fields={[{ key: "name", label: "Name", required: true }, { key: "startDate", label: "Start date", type: "date", required: true }, { key: "endDate", label: "End date", type: "date", required: true }]} columns={[{ key: "name", label: "Name" }, { key: "startDate", label: "Starts" }, { key: "endDate", label: "Ends" }, { key: "status", label: "Status" }]} />;
}
