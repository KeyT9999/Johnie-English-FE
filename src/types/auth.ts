export type UserRole = 'STUDENT' | 'TEACHER';

export interface UserProfileFields {
  phone?: string | null;
  dateOfBirth?: string | null;
  grade?: number | null;
  className?: string | null;
  school?: string | null;
  targetBand?: string | null;
  bio?: string | null;
}

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  isCustomName?: boolean;
  avatar: string | null;
  role: UserRole;
  status: string;
  profile: UserProfileFields;
  lastLoginAt: string;
  createdAt: string;
}

export interface UpdateProfilePayload {
  fullName?: string;
  profile?: UserProfileFields;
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
