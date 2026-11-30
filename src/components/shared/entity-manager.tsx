"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SearchBar } from "@/components/shared/search-bar";

type EntityKind = "students" | "teachers" | "tutors" | "admins";
type Status = "ACTIVE" | "INACTIVE";

interface EntityRecord {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string | null;
  status: Status;
  grade?: string;
  subject?: string;
  role?: string;
  enrollmentDate?: string;
  hireDate?: string;
}

interface EntityManagerProps {
  kind: EntityKind;
  title: string;
  description: string;
  singular: string;
}

const emptyForm = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  grade: "",
  subject: "",
  role: "admin",
  status: "ACTIVE" as Status,
};

function formatDate(value?: string) {
  if (!value) return "-";
  return new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(new Date(value));
}

export function EntityManager({ kind, title, description, singular }: EntityManagerProps) {
  const [records, setRecords] = useState<EntityRecord[]>([]);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | Status>("ALL");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editing, setEditing] = useState<EntityRecord | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function loadRecords() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`/api/${kind}`, { cache: "no-store" });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "Unable to load records");
      setRecords(payload.data ?? []);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Unable to load records");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;

    async function fetchRecords() {
      setLoading(true);
      setError("");
      try {
        const response = await fetch(`/api/${kind}`, { cache: "no-store" });
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.error ?? "Unable to load records");
        if (active) setRecords(payload.data ?? []);
      } catch (loadError) {
        if (active) setError(loadError instanceof Error ? loadError.message : "Unable to load records");
      } finally {
        if (active) setLoading(false);
      }
    }

    void fetchRecords();
    return () => { active = false; };
  }, [kind]);

  function openCreate() {
    setEditing(null);
    setForm({ ...emptyForm });
    setError("");
    setIsFormOpen(true);
  }

  function openEdit(record: EntityRecord) {
    setEditing(record);
    setForm({
      firstName: record.firstName,
      lastName: record.lastName,
      email: record.email,
      phone: record.phone ?? "",
      grade: record.grade ?? "",
      subject: record.subject ?? "",
      role: record.role ?? "admin",
      status: record.status,
    });
    setError("");
    setIsFormOpen(true);
  }

  async function saveRecord(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    const body: Record<string, string> = {
      firstName: form.firstName,
      lastName: form.lastName,
      email: form.email,
      phone: form.phone,
      status: form.status,
    };
    if (kind === "students") body.grade = form.grade;
    if (kind === "teachers" || kind === "tutors") body.subject = form.subject;
    if (kind === "admins") body.role = form.role;

    try {
      const response = await fetch(editing ? `/api/${kind}/${editing.id}` : `/api/${kind}`, {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "Unable to save record");
      setIsFormOpen(false);
      await loadRecords();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Unable to save record");
    } finally {
      setSaving(false);
    }
  }

  async function removeRecord(record: EntityRecord) {
    if (!window.confirm(`Delete ${record.firstName} ${record.lastName}?`)) return;
    setError("");
    try {
      const response = await fetch(`/api/${kind}/${record.id}`, { method: "DELETE" });
      const payload = response.status === 204 ? null : await response.json();
      if (!response.ok) throw new Error(payload?.error ?? "Unable to delete record");
      setRecords((current) => current.filter((item) => item.id !== record.id));
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Unable to delete record");
    }
  }

  const filteredRecords = records.filter((record) => {
    const searchable = `${record.firstName} ${record.lastName} ${record.email} ${record.subject ?? ""} ${record.grade ?? ""}`.toLowerCase();
    return searchable.includes(query.toLowerCase()) && (statusFilter === "ALL" || record.status === statusFilter);
  });
  const hasSpecialField = kind === "students" || kind === "teachers" || kind === "tutors" || kind === "admins";
  const specialLabel = kind === "students" ? "Grade" : kind === "admins" ? "Role" : "Subject";

  return (
    <div className="mx-auto max-w-7xl space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-blue-600">School directory</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-gray-950 dark:text-white">{title}</h1>
          <p className="mt-2 max-w-2xl text-sm text-gray-500 dark:text-gray-400">{description}</p>
        </div>
        <Button onClick={openCreate}>+ Add {singular}</Button>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Total records</p>
          <p className="mt-2 text-2xl font-bold text-gray-950 dark:text-white">{records.length}</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Active</p>
          <p className="mt-2 text-2xl font-bold text-emerald-600">{records.filter((record) => record.status === "ACTIVE").length}</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Showing</p>
          <p className="mt-2 text-2xl font-bold text-gray-950 dark:text-white">{filteredRecords.length}</p>
        </div>
      </div>

      <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
        <div className="flex flex-col gap-3 border-b border-gray-200 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-gray-800">
          <SearchBar value={query} onChange={setQuery} placeholder={`Search ${title.toLowerCase()}...`} className="sm:max-w-sm" />
          <div className="flex items-center gap-2">
            {(["ALL", "ACTIVE", "INACTIVE"] as const).map((status) => (
              <button key={status} type="button" onClick={() => setStatusFilter(status)} className={`rounded-md px-3 py-2 text-xs font-semibold transition-colors ${statusFilter === status ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300"}`}>
                {status === "ALL" ? "All" : status === "ACTIVE" ? "Active" : "Inactive"}
              </button>
            ))}
          </div>
        </div>

        {error && <div className="border-b border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
        <div className="overflow-x-auto">
          <table className="w-full min-w-180 text-left text-sm">
            <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase tracking-wide text-gray-500 dark:border-gray-800 dark:bg-gray-950/50">
              <tr><th className="px-5 py-3">Name</th><th className="px-5 py-3">Contact</th>{hasSpecialField && <th className="px-5 py-3">{specialLabel}</th>}<th className="px-5 py-3">Status</th><th className="px-5 py-3 text-right">Actions</th></tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {loading ? <tr><td colSpan={5} className="px-5 py-12 text-center text-gray-500">Loading directory...</td></tr> : filteredRecords.length === 0 ? <tr><td colSpan={5} className="px-5 py-12 text-center text-gray-500">No records match this view.</td></tr> : filteredRecords.map((record) => <tr key={record.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/40">
                <td className="px-5 py-4"><Link href={`/${kind}/${record.id}`} className="font-semibold text-gray-900 hover:text-blue-600 dark:text-white">{record.firstName} {record.lastName}</Link><p className="mt-1 text-xs text-gray-500">Added {formatDate(record.enrollmentDate ?? record.hireDate)}</p></td>
                <td className="px-5 py-4"><p className="text-gray-700 dark:text-gray-300">{record.email}</p><p className="mt-1 text-xs text-gray-500">{record.phone || "No phone"}</p></td>
                {hasSpecialField && <td className="px-5 py-4 text-gray-700 dark:text-gray-300">{record.grade ?? record.subject ?? record.role ?? "-"}</td>}
                <td className="px-5 py-4"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${record.status === "ACTIVE" ? "bg-emerald-50 text-emerald-700" : "bg-gray-100 text-gray-600"}`}>{record.status === "ACTIVE" ? "Active" : "Inactive"}</span></td>
                <td className="px-5 py-4"><div className="flex justify-end gap-2"><Button size="sm" variant="outline" onClick={() => openEdit(record)}>Edit</Button><Button size="sm" variant="ghost" className="text-red-600 hover:bg-red-50" onClick={() => void removeRecord(record)}>Delete</Button></div></td>
              </tr>)}
            </tbody>
          </table>
        </div>
      </section>

      {isFormOpen && <div className="fixed inset-0 z-50 flex items-end justify-center bg-gray-950/40 p-0 sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-labelledby="entity-form-title">
        <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-t-2xl bg-white p-6 shadow-2xl sm:rounded-2xl dark:bg-gray-900">
          <div className="flex items-start justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-wide text-blue-600">Directory record</p><h2 id="entity-form-title" className="mt-1 text-xl font-bold text-gray-950 dark:text-white">{editing ? `Edit ${singular}` : `Add ${singular}`}</h2></div><button type="button" onClick={() => setIsFormOpen(false)} className="text-2xl leading-none text-gray-400 hover:text-gray-700" aria-label="Close">×</button></div>
          <form onSubmit={saveRecord} className="mt-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2"><Input label="First name" required value={form.firstName} onChange={(event) => setForm({ ...form, firstName: event.target.value })} /><Input label="Last name" required value={form.lastName} onChange={(event) => setForm({ ...form, lastName: event.target.value })} /></div>
            <div className="grid gap-4 sm:grid-cols-2"><Input label="Email" type="email" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /><Input label="Phone" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} /></div>
            {kind === "students" && <Input label="Grade" required value={form.grade} onChange={(event) => setForm({ ...form, grade: event.target.value })} />}
            {(kind === "teachers" || kind === "tutors") && <Input label="Subject" required value={form.subject} onChange={(event) => setForm({ ...form, subject: event.target.value })} />}
            {kind === "admins" && <Input label="Role" required value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })} />}
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Status<select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value as Status })} className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"><option value="ACTIVE">Active</option><option value="INACTIVE">Inactive</option></select></label>
            <div className="flex justify-end gap-3 border-t border-gray-200 pt-5 dark:border-gray-800"><Button variant="outline" onClick={() => setIsFormOpen(false)}>Cancel</Button><Button type="submit" disabled={saving}>{saving ? "Saving..." : editing ? "Save changes" : `Create ${singular}`}</Button></div>
          </form>
        </div>
      </div>}
    </div>
  );
}