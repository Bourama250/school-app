import { EntityDetail } from "@/components/shared/entity-detail";

interface TeacherDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function TeacherDetailPage({ params }: TeacherDetailPageProps) {
  const { id } = await params;

  return <EntityDetail kind="teachers" id={id} title="Teachers" />;
}
