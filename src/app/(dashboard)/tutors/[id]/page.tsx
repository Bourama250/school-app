import { EntityDetail } from "@/components/shared/entity-detail";

interface TutorDetailPageProps { params: Promise<{ id: string }> }

export default async function TutorDetailPage({ params }: TutorDetailPageProps) {
  const { id } = await params;
  return <EntityDetail kind="tutors" id={id} title="Tutors" />;
}