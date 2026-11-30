import { EntityManager } from "@/components/shared/entity-manager";

export default function TutorsPage() {
  return <EntityManager kind="tutors" title="Tutors" singular="tutor" description="Coordinate the people who support students beyond the classroom." />;
}