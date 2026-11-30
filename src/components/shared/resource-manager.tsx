"use client";

import { FormEvent, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SearchBar } from "@/components/shared/search-bar";

type Field = { key: string; label: string; type?: string; required?: boolean };
type Row = { id: string; [key: string]: unknown };

interface ResourceManagerProps {
  resource: string;
  title: string;
  description: string;
  singular: string;
  fields: readonly Field[];
  columns: readonly { key: string; label: string }[];
}

export function ResourceManager({ resource, title, description, singular, fields, columns }: ResourceManagerProps) {
  const [rows, setRows] = useState<Row[]>([]);
  const [form, setForm] = useState<Record<string, string>>({});
  const [editing, setEditing] = useState<Row | null>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    try {
      const response = await fetch(`/api/${resource}`, { cache: "no-store" });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "Unable to load records");
      setRows(payload.data ?? []);
    } catch (loadError) { setError(loadError instanceof Error ? loadError.message : "Unable to load records"); }
    finally { setLoading(false); }
  }

  useEffect(() => {
    let active = true;
    fetch(`/api/${resource}`, { cache: "no-store" }).then(async (response) => {
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "Unable to load records");
      if (active) setRows(payload.data ?? []);
    }).catch((loadError: unknown) => { if (active) setError(loadError instanceof Error ? loadError.message : "Unable to load records"); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [resource]);

  function openCreate() { setEditing(null); setForm(Object.fromEntries(fields.map((field) => [field.key, ""]))); setOpen(true); setError(""); }
  function openEdit(row: Row) { setEditing(row); setForm(Object.fromEntries(fields.map((field) => [field.key, row[field.key] ? String(row[field.key]).slice(0, 10) : ""]))); setOpen(true); setError(""); }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setError("");
    try {
      const response = await fetch(editing ? `/api/${resource}/${editing.id}` : `/api/${resource}`, { method: editing ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const payload = await response.json(); if (!response.ok) throw new Error(payload.error ?? "Unable to save record");
      setOpen(false); await load();
    } catch (saveError) { setError(saveError instanceof Error ? saveError.message : "Unable to save record"); }
    finally { setSaving(false); }
  }

  async function remove(row: Row) {
    if (!window.confirm(`Delete this ${singular}?`)) return;
    try { const response = await fetch(`/api/${resource}/${row.id}`, { method: "DELETE" }); if (!response.ok) { const payload = await response.json(); throw new Error(payload.error); } setRows((current) => current.filter((item) => item.id !== row.id)); }
    catch (deleteError) { setError(deleteError instanceof Error ? deleteError.message : "Unable to delete record"); }
  }

  const filtered = rows.filter((row) => columns.map((column) => String(row[column.key] ?? "")).join(" ").toLowerCase().includes(query.toLowerCase()));
  return <div className="mx-auto max-w-7xl space-y-7"><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-sm font-semibold uppercase tracking-[0.16em] text-blue-600">School operations</p><h1 className="mt-2 text-3xl font-bold text-gray-950 dark:text-white">{title}</h1><p className="mt-2 max-w-2xl text-sm text-gray-500 dark:text-gray-400">{description}</p></div><Button onClick={openCreate}>+ Add {singular}</Button></div>{error && <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}<section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900"><div className="border-b border-gray-200 p-4 dark:border-gray-800"><SearchBar value={query} onChange={setQuery} placeholder={`Search ${title.toLowerCase()}...`} className="sm:max-w-sm" /></div><div className="overflow-x-auto"><table className="w-full min-w-180 text-left text-sm"><thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase tracking-wide text-gray-500 dark:border-gray-800 dark:bg-gray-950/50"><tr>{columns.map((column) => <th key={column.key} className="px-5 py-3">{column.label}</th>)}<th className="px-5 py-3 text-right">Actions</th></tr></thead><tbody className="divide-y divide-gray-100 dark:divide-gray-800">{loading ? <tr><td colSpan={columns.length + 1} className="px-5 py-12 text-center text-gray-500">Loading...</td></tr> : filtered.length === 0 ? <tr><td colSpan={columns.length + 1} className="px-5 py-12 text-center text-gray-500">No records found.</td></tr> : filtered.map((row) => <tr key={row.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/40">{columns.map((column) => <td key={column.key} className="px-5 py-4 text-gray-700 dark:text-gray-300">{String(row[column.key] ?? "-")}</td>)}<td className="px-5 py-4"><div className="flex justify-end gap-2"><Button size="sm" variant="outline" onClick={() => openEdit(row)}>Edit</Button><Button size="sm" variant="ghost" className="text-red-600" onClick={() => void remove(row)}>Delete</Button></div></td></tr>)}</tbody></table></div></section>{open && <div className="fixed inset-0 z-50 flex items-end justify-center bg-gray-950/40 p-0 sm:items-center sm:p-6"><div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-t-2xl bg-white p-6 shadow-2xl sm:rounded-2xl dark:bg-gray-900"><div className="flex items-start justify-between"><div><p className="text-xs font-semibold uppercase tracking-wide text-blue-600">School operations</p><h2 className="mt-1 text-xl font-bold text-gray-950 dark:text-white">{editing ? `Edit ${singular}` : `Add ${singular}`}</h2></div><button type="button" onClick={() => setOpen(false)} className="text-2xl text-gray-400" aria-label="Close">×</button></div><form onSubmit={save} className="mt-6 space-y-4">{fields.map((field) => <Input key={field.key} label={field.label} type={field.type ?? "text"} required={field.required} value={form[field.key] ?? ""} onChange={(event) => setForm({ ...form, [field.key]: event.target.value })} />)}<div className="flex justify-end gap-3 border-t border-gray-200 pt-5 dark:border-gray-800"><Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button><Button type="submit" disabled={saving}>{saving ? "Saving..." : "Save"}</Button></div></form></div></div>}</div>;
}
