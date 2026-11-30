import { EntityDetail } from "@/components/shared/entity-detail";

interface AdminDetailPageProps { params: Promise<{ id: string }> }

export default async function AdminDetailPage({ params }: AdminDetailPageProps) {
  const { id } = await params;
  return <EntityDetail kind="admins" id={id} title="Administrators" />;
}