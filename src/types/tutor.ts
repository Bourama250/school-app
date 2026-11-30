export interface Tutor {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  subject: string;
  status: "active" | "inactive";
}
export type CreateTutorInput = Omit<Tutor, "id">;
