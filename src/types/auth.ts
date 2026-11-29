export type UserRole = 'STUDENT' | 'TEACHER';

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  avatar: string | null;
  role: UserRole;
  status: string;
  profile: {
    grade?: number | null;
    school?: string | null;
    targetBand?: string | null;
  };
  lastLoginAt: string;
  createdAt: string;
}

export interface AuthSessionData {
  accessToken: string;
  user: AuthUser;
}

export interface ApiSuccess<T> {
  success: true;
  data: T;
  message?: string;
}

export interface ApiErrorPayload {
  success: false;
  error: {
    code: string;
    message: string;
    details?: Record<string, string[]>;
  };
}
