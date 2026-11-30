export interface Admin {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: "superadmin" | "admin" | "moderator";
  createdAt: Date;
  status: "active" | "inactive";
}

export type CreateAdminInput = Omit<Admin, "id" | "createdAt">;
