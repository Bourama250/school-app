import { EntityDetail } from "@/components/shared/entity-detail";

interface StudentDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function StudentDetailPage({ params }: StudentDetailPageProps) {
  const { id } = await params;

  return <EntityDetail kind="students" id={id} title="Students" />;
}
