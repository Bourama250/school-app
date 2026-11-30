import { ResourceManager } from "@/components/shared/resource-manager";

export default function GuardiansPage() {
  return <ResourceManager resource="guardians" title="Guardians" singular="guardian" description="Keep parent and responsible-adult contacts available to the student support team." fields={[{ key: "firstName", label: "First name", required: true }, { key: "lastName", label: "Last name", required: true }, { key: "email", label: "Email", type: "email", required: true }, { key: "phone", label: "Phone" }, { key: "address", label: "Address" }]} columns={[{ key: "firstName", label: "First name" }, { key: "lastName", label: "Last name" }, { key: "email", label: "Email" }, { key: "phone", label: "Phone" }]} />;
}
