import { ResourceManager } from "@/components/shared/resource-manager";

export default function RoomsPage() {
  return <ResourceManager resource="rooms" title="Rooms" singular="room" description="Define the physical spaces available for classrooms and timetabled lessons." fields={[{ key: "name", label: "Room name", required: true }, { key: "capacity", label: "Capacity", type: "number" }]} columns={[{ key: "name", label: "Room" }, { key: "capacity", label: "Capacity" }]} />;
}
