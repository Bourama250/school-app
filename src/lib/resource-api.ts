import { prisma } from "@/lib/db";

export const resources = {
  "academic-years": "academicYear",
  subjects: "subject",
  guardians: "guardian",
  enrollments: "enrollment",
  "teaching-assignments": "teachingAssignment",
  evaluations: "evaluation",
  grades: "grade",
  attendance: "attendance",
  rooms: "room",
  schedules: "schedule",
  announcements: "announcement",
  notifications: "notification",
  "report-cards": "reportCard",
} as const;

export type ResourceName = keyof typeof resources;

const includeByResource: Partial<Record<ResourceName, object>> = {
  "academic-years": {
    _count: { select: { classes: true, enrollments: true } },
  },
  subjects: {
    _count: { select: { teachingAssignments: true, evaluations: true } },
  },
  guardians: { students: { include: { student: true } } },
  enrollments: { student: true, class: true, academicYear: true },
  "teaching-assignments": {
    teacher: true,
    subject: true,
    class: true,
    academicYear: true,
  },
  evaluations: {
    subject: true,
    class: true,
    teacher: true,
    _count: { select: { grades: true } },
  },
  grades: { student: true, evaluation: true },
  attendance: { student: true, class: true },
  rooms: { _count: { select: { schedules: true } } },
  schedules: { class: true, subject: true, teacher: true, room: true },
  announcements: { createdBy: true },
  notifications: { user: true },
  "report-cards": { student: true, academicYear: true },
};

export function getResource(resource: string) {
  if (!(resource in resources)) return null;
  const key = resource as ResourceName;
  return {
    key,
    model: resources[key],
    delegate: (prisma as unknown as Record<string, unknown>)[
      resources[key]
    ] as ResourceDelegate,
    include: includeByResource[key],
  };
}

export interface ResourceDelegate {
  findMany(args?: unknown): Promise<unknown[]>;
  findUnique(args: unknown): Promise<unknown | null>;
  create(args: unknown): Promise<unknown>;
  update(args: unknown): Promise<unknown>;
  delete(args: unknown): Promise<unknown>;
}

export function normalizeData(value: Record<string, unknown>) {
  const data = { ...value };
  for (const key of ["startDate", "endDate", "date", "enrolledAt"]) {
    if (typeof data[key] === "string") data[key] = new Date(data[key]);
  }
  return data;
}
