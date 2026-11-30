export interface Student {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  grade: string;
  enrollmentDate: Date;
  status: 'active' | 'inactive';
}

export type CreateStudentInput = Omit<Student, 'id' | 'enrollmentDate'>;
