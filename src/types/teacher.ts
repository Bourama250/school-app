export interface Teacher {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  subject: string;
  hireDate: Date;
  status: 'active' | 'inactive';
}

export type CreateTeacherInput = Omit<Teacher, 'id' | 'hireDate'>;
