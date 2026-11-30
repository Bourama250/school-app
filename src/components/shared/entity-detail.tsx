"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

type EntityKind = "students" | "teachers" | "tutors" | "admins";

interface EntityRecord {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string | null;
  status: "ACTIVE" | "INACTIVE";
  grade?: string;
  subject?: string;
  role?: string;
  enrollmentDate?: string;
  hireDate?: string;
  createdAt?: string;
}

interface EntityDetailProps {
  kind: EntityKind;
  id: string;
  title: string;
}

export function EntityDetail({ kind, id, title }: EntityDetailProps) {
  const [record, setRecord] = useState<EntityRecord | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    void fetch(`/api/${kind}/${id}`, { cache: "no-store" })
      .then(async (response) => {
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.error ?? "Record not found");
        setRecord(payload.data);
      })
      .catch((loadError: unknown) => setError(loadError instanceof Error ? loadError.message : "Record not found"));
  }, [kind, id]);

  return (
    <div className="mx-auto max-w-4xl space-y-7">
      <Link href={`/${kind}`} className="text-sm font-semibold text-blue-600 hover:text-blue-700">← Back to {title}</Link>
      {error ? <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">{error}</div> : !record ? <div className="rounded-xl border border-gray-200 bg-white p-8 text-sm text-gray-500 dark:border-gray-800 dark:bg-gray-900">Loading record...</div> : <>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-sm font-semibold uppercase tracking-[0.16em] text-blue-600">School directory</p><h1 className="mt-2 text-3xl font-bold text-gray-950 dark:text-white">{record.firstName} {record.lastName}</h1><p className="mt-2 text-sm text-gray-500">{title.slice(0, -1)} record</p></div><span className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${record.status === "ACTIVE" ? "bg-emerald-50 text-emerald-700" : "bg-gray-100 text-gray-600"}`}>{record.status === "ACTIVE" ? "Active" : "Inactive"}</span></div>
        <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900"><h2 className="text-base font-bold text-gray-950 dark:text-white">Profile information</h2><dl className="mt-5 grid gap-5 sm:grid-cols-2"><div><dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">Email</dt><dd className="mt-1 text-sm text-gray-800 dark:text-gray-200">{record.email}</dd></div><div><dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">Phone</dt><dd className="mt-1 text-sm text-gray-800 dark:text-gray-200">{record.phone || "Not provided"}</dd></div>{record.grade && <div><dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">Grade</dt><dd className="mt-1 text-sm text-gray-800 dark:text-gray-200">{record.grade}</dd></div>}{record.subject && <div><dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">Subject</dt><dd className="mt-1 text-sm text-gray-800 dark:text-gray-200">{record.subject}</dd></div>}{record.role && <div><dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">Role</dt><dd className="mt-1 text-sm text-gray-800 dark:text-gray-200">{record.role}</dd></div>}<div><dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">Record ID</dt><dd className="mt-1 break-all font-mono text-xs text-gray-600 dark:text-gray-400">{record.id}</dd></div></dl></section>
        <Link href={`/${kind}`}><Button variant="outline">Return to directory</Button></Link>
      </>}
    </div>
  );
}