"use client";

import { FormEvent, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SearchBar } from "@/components/shared/search-bar";

type Status = "ACTIVE" | "INACTIVE";
interface Teacher { id: string; firstName: string; lastName: string }
interface Student { id: string; firstName: string; lastName: string; email: string; classId?: string | null }
interface Classroom { id: string; name: string; number: string; code: string; grade?: string | null; subject?: string | null; room?: string | null; schedule?: string | null; capacity?: number | null; academicYear?: string | null; status: Status; teacher?: Teacher | null; students?: Student[]; _count?: { students: number } }

const emptyForm = { name: "", number: "", code: "", grade: "", subject: "", room: "", schedule: "", capacity: "", academicYear: "", teacherId: "", status: "ACTIVE" as Status };

export function ClassroomManager() {
  const [classrooms, setClassrooms] = useState<Classroom[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Classroom | null>(null);
  const [editing, setEditing] = useState<Classroom | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function loadData() {
    setLoading(true);
    setError("");
    try {
      const [classResponse, teacherResponse, studentResponse] = await Promise.all([fetch("/api/classes", { cache: "no-store" }), fetch("/api/teachers", { cache: "no-store" }), fetch("/api/students", { cache: "no-store" })]);
      const [classPayload, teacherPayload, studentPayload] = await Promise.all([classResponse.json(), teacherResponse.json(), studentResponse.json()]);
      if (!classResponse.ok || !teacherResponse.ok || !studentResponse.ok) throw new Error("Unable to load classroom data");
      setClassrooms(classPayload.data ?? []);
      setTeachers(teacherPayload.data ?? []);
      setStudents(studentPayload.data ?? []);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Unable to load classroom data");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    async function fetchData() {
      try {
        const [classResponse, teacherResponse, studentResponse] = await Promise.all([fetch("/api/classes", { cache: "no-store" }), fetch("/api/teachers", { cache: "no-store" }), fetch("/api/students", { cache: "no-store" })]);
        const [classPayload, teacherPayload, studentPayload] = await Promise.all([classResponse.json(), teacherResponse.json(), studentResponse.json()]);
        if (!classResponse.ok || !teacherResponse.ok || !studentResponse.ok) throw new Error("Unable to load classroom data");
        if (active) { setClassrooms(classPayload.data ?? []); setTeachers(teacherPayload.data ?? []); setStudents(studentPayload.data ?? []); }
      } catch (loadError) { if (active) setError(loadError instanceof Error ? loadError.message : "Unable to load classroom data"); }
      finally { if (active) setLoading(false); }
    }
    void fetchData();
    return () => { active = false; };
  }, []);

  function openCreate() { setEditing(null); setForm({ ...emptyForm }); setIsFormOpen(true); setError(""); }
  function openEdit(classroom: Classroom) {
    setEditing(classroom);
    setForm({ name: classroom.name, number: classroom.number, code: classroom.code, grade: classroom.grade ?? "", subject: classroom.subject ?? "", room: classroom.room ?? "", schedule: classroom.schedule ?? "", capacity: classroom.capacity?.toString() ?? "", academicYear: classroom.academicYear ?? "", teacherId: classroom.teacher?.id ?? "", status: classroom.status });
    setIsFormOpen(true); setError("");
  }

  async function saveClassroom(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setError("");
    const body = { ...form, capacity: form.capacity ? Number(form.capacity) : null, teacherId: form.teacherId || null };
    try {
      const response = await fetch(editing ? `/api/classes/${editing.id}` : "/api/classes", { method: editing ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const payload = await response.json(); if (!response.ok) throw new Error(payload.error ?? "Unable to save classroom");
      setIsFormOpen(false); await loadData();
    } catch (saveError) { setError(saveError instanceof Error ? saveError.message : "Unable to save classroom"); }
    finally { setSaving(false); }
  }

  async function deleteClassroom(classroom: Classroom) {
    if (!window.confirm(`Delete classroom ${classroom.name}? Assigned students will become unassigned.`)) return;
    try { const response = await fetch(`/api/classes/${classroom.id}`, { method: "DELETE" }); if (!response.ok) { const payload = await response.json(); throw new Error(payload.error); } setSelected(null); await loadData(); }
    catch (deleteError) { setError(deleteError instanceof Error ? deleteError.message : "Unable to delete classroom"); }
  }

  async function assignStudent(studentId: string, classId: string | null) {
    try {
      const response = await fetch(`/api/students/${studentId}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ classId }) });
      const payload = await response.json(); if (!response.ok) throw new Error(payload.error ?? "Unable to update assignment");
      await loadData();
      if (selected) { const refreshed = await fetch(`/api/classes/${selected.id}`, { cache: "no-store" }); const refreshedPayload = await refreshed.json(); setSelected(refreshedPayload.data); }
    } catch (assignmentError) { setError(assignmentError instanceof Error ? assignmentError.message : "Unable to update assignment"); }
  }

  const visible = classrooms.filter((classroom) => `${classroom.name} ${classroom.number} ${classroom.code} ${classroom.grade ?? ""} ${classroom.room ?? ""}`.toLowerCase().includes(query.toLowerCase()));
  const assignedStudents = selected?.students ?? [];
  const availableStudents = students.filter((student) => !student.classId || student.classId === selected?.id);

  return <div className="mx-auto max-w-7xl space-y-7">
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-sm font-semibold uppercase tracking-[0.16em] text-blue-600">Academic structure</p><h1 className="mt-2 text-3xl font-bold tracking-tight text-gray-950 dark:text-white">Classrooms</h1><p className="mt-2 max-w-2xl text-sm text-gray-500 dark:text-gray-400">Create classrooms, set capacity, assign teachers, and place enrolled students in the right room.</p></div><Button onClick={openCreate}>+ Add classroom</Button></div>
    {error && <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
    <div className="grid gap-3 sm:grid-cols-3"><div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900"><p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Classrooms</p><p className="mt-2 text-2xl font-bold text-gray-950 dark:text-white">{classrooms.length}</p></div><div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900"><p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Assigned students</p><p className="mt-2 text-2xl font-bold text-blue-600">{students.filter((student) => student.classId).length}</p></div><div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900"><p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Unassigned</p><p className="mt-2 text-2xl font-bold text-amber-600">{students.filter((student) => !student.classId).length}</p></div></div>
    <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900"><div className="border-b border-gray-200 p-4 dark:border-gray-800"><SearchBar value={query} onChange={setQuery} placeholder="Search classrooms..." className="sm:max-w-sm" /></div><div className="overflow-x-auto"><table className="w-full min-w-220 text-left text-sm"><thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase tracking-wide text-gray-500 dark:border-gray-800 dark:bg-gray-950/50"><tr><th className="px-5 py-3">Classroom</th><th className="px-5 py-3">Teacher</th><th className="px-5 py-3">Room / schedule</th><th className="px-5 py-3">Occupancy</th><th className="px-5 py-3 text-right">Actions</th></tr></thead><tbody className="divide-y divide-gray-100 dark:divide-gray-800">{loading ? <tr><td colSpan={5} className="px-5 py-12 text-center text-gray-500">Loading classrooms...</td></tr> : visible.length === 0 ? <tr><td colSpan={5} className="px-5 py-12 text-center text-gray-500">No classrooms match this search.</td></tr> : visible.map((classroom) => { const count = classroom._count?.students ?? 0; return <tr key={classroom.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/40"><td className="px-5 py-4"><button type="button" className="text-left font-semibold text-gray-900 hover:text-blue-600 dark:text-white" onClick={() => setSelected(classroom)}>{classroom.name}</button><p className="mt-1 text-xs text-gray-500">#{classroom.number} · {classroom.code}{classroom.grade ? ` · Grade ${classroom.grade}` : ""}</p></td><td className="px-5 py-4 text-gray-700 dark:text-gray-300">{classroom.teacher ? `${classroom.teacher.firstName} ${classroom.teacher.lastName}` : "Unassigned"}</td><td className="px-5 py-4 text-gray-700 dark:text-gray-300">{classroom.room || "No room"}<p className="mt-1 text-xs text-gray-500">{classroom.schedule || "No schedule"}</p></td><td className="px-5 py-4"><span className={`font-semibold ${classroom.capacity && count >= classroom.capacity ? "text-red-600" : "text-emerald-600"}`}>{count}{classroom.capacity ? ` / ${classroom.capacity}` : " students"}</span></td><td className="px-5 py-4"><div className="flex justify-end gap-2"><Button size="sm" variant="outline" onClick={() => openEdit(classroom)}>Edit</Button><Button size="sm" variant="ghost" className="text-red-600 hover:bg-red-50" onClick={() => void deleteClassroom(classroom)}>Delete</Button></div></td></tr>; })}</tbody></table></div></section>
    {selected && <div className="fixed inset-0 z-40 flex items-end justify-center bg-gray-950/40 p-0 sm:items-center sm:p-6"><section className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-2xl bg-white p-6 shadow-2xl sm:rounded-2xl dark:bg-gray-900"><div className="flex items-start justify-between"><div><p className="text-xs font-semibold uppercase tracking-wide text-blue-600">Classroom roster</p><h2 className="mt-1 text-2xl font-bold text-gray-950 dark:text-white">{selected.name}</h2><p className="mt-1 text-sm text-gray-500">{assignedStudents.length}{selected.capacity ? ` of ${selected.capacity}` : ""} students assigned</p></div><button type="button" onClick={() => setSelected(null)} className="text-2xl text-gray-400" aria-label="Close">×</button></div><div className="mt-6 space-y-3"><h3 className="text-sm font-semibold text-gray-900 dark:text-white">Assigned students</h3>{assignedStudents.length === 0 ? <p className="rounded-lg bg-gray-50 p-4 text-sm text-gray-500 dark:bg-gray-800">No students assigned yet.</p> : assignedStudents.map((student) => <div key={student.id} className="flex items-center justify-between rounded-lg border border-gray-200 p-3 dark:border-gray-800"><div><p className="font-medium text-gray-900 dark:text-white">{student.firstName} {student.lastName}</p><p className="text-xs text-gray-500">{student.email}</p></div><Button size="sm" variant="ghost" className="text-red-600" onClick={() => void assignStudent(student.id, null)}>Remove</Button></div>)}<h3 className="pt-4 text-sm font-semibold text-gray-900 dark:text-white">Assign an unassigned student</h3><div className="space-y-2">{availableStudents.filter((student) => student.classId !== selected.id).slice(0, 8).map((student) => <div key={student.id} className="flex items-center justify-between rounded-lg border border-gray-200 p-3 dark:border-gray-800"><div><p className="font-medium text-gray-900 dark:text-white">{student.firstName} {student.lastName}</p><p className="text-xs text-gray-500">{student.email}</p></div><Button size="sm" onClick={() => void assignStudent(student.id, selected.id)}>Assign</Button></div>)}{availableStudents.filter((student) => student.classId !== selected.id).length === 0 && <p className="rounded-lg bg-gray-50 p-4 text-sm text-gray-500 dark:bg-gray-800">No unassigned students available.</p>}</div></div></section></div>}
    {isFormOpen && <div className="fixed inset-0 z-50 flex items-end justify-center bg-gray-950/40 p-0 sm:items-center sm:p-6"><div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-2xl bg-white p-6 shadow-2xl sm:rounded-2xl dark:bg-gray-900"><div className="flex items-start justify-between"><div><p className="text-xs font-semibold uppercase tracking-wide text-blue-600">Classroom setup</p><h2 className="mt-1 text-xl font-bold text-gray-950 dark:text-white">{editing ? "Edit classroom" : "Add classroom"}</h2></div><button type="button" onClick={() => setIsFormOpen(false)} className="text-2xl text-gray-400" aria-label="Close">×</button></div><form onSubmit={saveClassroom} className="mt-6 space-y-4"><div className="grid gap-4 sm:grid-cols-2"><Input label="Class name" required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /><Input label="Class number" placeholder="e.g. A-101" required value={form.number} onChange={(event) => setForm({ ...form, number: event.target.value })} /><Input label="Class code" placeholder="e.g. MATH-7A" required value={form.code} onChange={(event) => setForm({ ...form, code: event.target.value })} /><Input label="Grade" value={form.grade} onChange={(event) => setForm({ ...form, grade: event.target.value })} /><Input label="Subject" value={form.subject} onChange={(event) => setForm({ ...form, subject: event.target.value })} /><Input label="Capacity" type="number" min="1" value={form.capacity} onChange={(event) => setForm({ ...form, capacity: event.target.value })} /><Input label="Room" value={form.room} onChange={(event) => setForm({ ...form, room: event.target.value })} /><Input label="Schedule" placeholder="Mon/Wed 09:00" value={form.schedule} onChange={(event) => setForm({ ...form, schedule: event.target.value })} /><Input label="Academic year" placeholder="2026-2027" value={form.academicYear} onChange={(event) => setForm({ ...form, academicYear: event.target.value })} /></div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Teacher<select value={form.teacherId} onChange={(event) => setForm({ ...form, teacherId: event.target.value })} className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-800 dark:text-white"><option value="">Unassigned</option>{teachers.map((teacher) => <option key={teacher.id} value={teacher.id}>{teacher.firstName} {teacher.lastName}</option>)}</select></label><label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Status<select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value as Status })} className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-800 dark:text-white"><option value="ACTIVE">Active</option><option value="INACTIVE">Inactive</option></select></label><div className="flex justify-end gap-3 border-t border-gray-200 pt-5 dark:border-gray-800"><Button variant="outline" onClick={() => setIsFormOpen(false)}>Cancel</Button><Button type="submit" disabled={saving}>{saving ? "Saving..." : editing ? "Save changes" : "Create classroom"}</Button></div></form></div></div>}
  </div>;
}
