export interface TeacherSummaryDto {
  id: string;
  fullName: string;
  email: string;
  avatar: string | null;
}

export interface ClassroomDto {
  id: string;
  name: string;
  description: string;
  gradeLabel: string;
  joinCode: string;
  status: string;
  studentCount: number;
  teacher: TeacherSummaryDto | null;
  joinedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ClassStudentDto {
  id: string;
  fullName: string;
  email: string;
  avatar: string | null;
  joinedAt: string;
}

export interface CreateClassPayload {
  name: string;
  description?: string;
  gradeLabel: string;
}
