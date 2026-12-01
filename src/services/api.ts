import type {
  ApiErrorPayload,
  ApiSuccess,
  AuthSessionData,
  AuthUser,
  UpdateProfilePayload,
} from '../types/auth';
import type {
  ClassroomDto,
  ClassStudentDto,
  CreateClassPayload,
} from '../types/classroom';
import type {
  ExamDetailDto,
  ExamQuestion,
  ExamSection,
  ExamStatus,
  ExamTreeData,
  GradeLevelCode,
  UnitDto,
} from '../types/exam';
import type {
  ActiveAttemptSession,
  AntiCheatConfig,
  AssignmentReportDto,
  AttemptResultPayload,
  NotificationDto,
  ParsedPdfDraftDto,
  ReportViolationPayload,
  StudentAnswerPayload,
  StudentAssignmentDto,
  StudentDashboardDto,
  TeacherAssignmentDto,
  TeacherDashboardDto,
  TeacherEntryDto,
  ViolationResponse,
} from '../types/lms';
import type {
  AiVocabDraftDto,
  PersonalWordDto,
  SrsRating,
  VocabProgressItemDto,
  VocabSetDetailDto,
  VocabSetStatus,
  VocabTreeData,
  VocabWord,
} from '../types/vocab';

const API_BASE = (import.meta.env.VITE_API_URL as string | undefined) || 'http://localhost:4000/api';

let inMemoryAccessToken: string | null = null;

export function setAccessToken(token: string | null): void {
  inMemoryAccessToken = token;
}

export function getAccessToken(): string | null {
  return inMemoryAccessToken;
}

export class ApiClientError extends Error {
  status: number;
  code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  retryOnUnauthorized = true
): Promise<T> {
  const headers = new Headers(options.headers);
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (inMemoryAccessToken) {
    headers.set('Authorization', `Bearer ${inMemoryAccessToken}`);
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    credentials: 'include',
  });

  if (res.status === 401 && retryOnUnauthorized && path !== '/auth/refresh' && path !== '/auth/google') {
    try {
      const refreshed = await postRefreshSession();
      setAccessToken(refreshed.accessToken);
      return request<T>(path, options, false);
    } catch {
      setAccessToken(null);
    }
  }

  const json = (await res.json().catch(() => null)) as ApiSuccess<T> | ApiErrorPayload | null;

  if (!res.ok || !json || !json.success) {
    const errPayload = json && !json.success ? json.error : null;
    throw new ApiClientError(
      res.status,
      errPayload?.code ?? 'REQUEST_FAILED',
      errPayload?.message ?? 'Không thể kết nối máy chủ API.'
    );
  }

  return json.data;
}

export async function postGoogleLogin(credential: string): Promise<AuthSessionData> {
  const data = await request<AuthSessionData>(
    '/auth/google',
    {
      method: 'POST',
      body: JSON.stringify({ credential }),
    },
    false
  );
  setAccessToken(data.accessToken);
  return data;
}

export async function postRefreshSession(): Promise<AuthSessionData> {
  const data = await request<AuthSessionData>(
    '/auth/refresh',
    { method: 'POST' },
    false
  );
  setAccessToken(data.accessToken);
  return data;
}

export async function postLogout(): Promise<void> {
  try {
    await fetch(`${API_BASE}/auth/logout`, {
      method: 'POST',
      credentials: 'include',
    });
  } finally {
    setAccessToken(null);
  }
}

export async function getCurrentUser(): Promise<{ user: AuthUser }> {
  return request<{ user: AuthUser }>('/auth/me', { method: 'GET' });
}

export async function updateProfileApi(
  payload: UpdateProfilePayload
): Promise<{ user: AuthUser }> {
  return request<{ user: AuthUser }>('/auth/profile', {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function getTeacherCheck(): Promise<{
  authorized: boolean;
  role: string;
  email: string;
}> {
  return request('/auth/teacher-check', { method: 'GET' });
}

// ==================== CLASSROOM APIs (Stage 2) ====================

export async function fetchMyClasses(): Promise<{ classes: ClassroomDto[] }> {
  return request<{ classes: ClassroomDto[] }>('/classes', { method: 'GET' });
}

export async function createClassroomApi(
  payload: CreateClassPayload
): Promise<{ classroom: ClassroomDto }> {
  return request<{ classroom: ClassroomDto }>('/classes', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function joinClassroomApi(joinCode: string): Promise<{ classroom: ClassroomDto }> {
  return request<{ classroom: ClassroomDto }>('/classes/join', {
    method: 'POST',
    body: JSON.stringify({ joinCode: joinCode.trim().toUpperCase() }),
  });
}

export async function fetchClassStudents(
  classId: string
): Promise<{ classroom: ClassroomDto; students: ClassStudentDto[] }> {
  return request<{ classroom: ClassroomDto; students: ClassStudentDto[] }>(
    `/classes/${classId}/students`,
    { method: 'GET' }
  );
}

export async function regenerateJoinCodeApi(
  classId: string
): Promise<{ classroom: ClassroomDto }> {
  return request<{ classroom: ClassroomDto }>(`/classes/${classId}/regenerate-code`, {
    method: 'POST',
  });
}

export async function removeClassStudentApi(
  classId: string,
  studentId: string
): Promise<{ removed: boolean }> {
  return request<{ removed: boolean }>(`/classes/${classId}/students/${studentId}`, {
    method: 'DELETE',
  });
}

export async function deleteClassroomApi(classId: string): Promise<{ deleted: boolean }> {
  return request<{ deleted: boolean }>(`/classes/${classId}`, {
    method: 'DELETE',
  });
}

// ==================== EXAM HIERARCHY & BUILDER APIs (Grade -> Unit -> Exam) ====================

export async function fetchExamTree(): Promise<ExamTreeData> {
  return request<ExamTreeData>('/exams/tree', { method: 'GET' });
}

export async function seedSampleExamApi(): Promise<{
  created: boolean;
  unit: UnitDto;
  exam: ExamDetailDto;
}> {
  return request('/exams/seed-sample', { method: 'POST' });
}

export async function createUnitApi(payload: {
  gradeCode: GradeLevelCode;
  unitNumber?: number;
  title: string;
  description?: string;
}): Promise<{ unit: UnitDto }> {
  return request<{ unit: UnitDto }>('/exams/units', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function deleteUnitApi(unitId: string): Promise<{ deleted: boolean }> {
  return request<{ deleted: boolean }>(`/exams/units/${unitId}`, {
    method: 'DELETE',
  });
}

export async function createExamApi(payload: {
  gradeCode: GradeLevelCode;
  unitId: string;
  title: string;
  subtitle?: string;
  durationMinutes: number;
  status: ExamStatus;
  sourceFile?: string;
  sections: ExamSection[];
  questions: ExamQuestion[];
}): Promise<{ exam: ExamDetailDto }> {
  return request<{ exam: ExamDetailDto }>('/exams', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function fetchExamByIdApi(examId: string): Promise<{ exam: ExamDetailDto }> {
  return request<{ exam: ExamDetailDto }>(`/exams/${examId}`, { method: 'GET' });
}

export async function updateExamApi(
  examId: string,
  payload: {
    unitId?: string;
    title?: string;
    subtitle?: string;
    durationMinutes?: number;
    status?: ExamStatus;
    sections?: ExamSection[];
    questions?: ExamQuestion[];
  }
): Promise<{ exam: ExamDetailDto }> {
  return request<{ exam: ExamDetailDto }>(`/exams/${examId}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function deleteExamApi(examId: string): Promise<{ deleted: boolean }> {
  return request<{ deleted: boolean }>(`/exams/${examId}`, {
    method: 'DELETE',
  });
}

// ==================== MULTI-FORMAT EXAM FILE IMPORT (PDF, DOCX, DOC, TXT, MD, RTF) ====================

export async function importExamFileApi(
  file: File,
  retryOnUnauthorized = true
): Promise<{ draft: ParsedPdfDraftDto }> {
  const form = new FormData();
  form.append('file', file);

  const headers = new Headers();
  if (inMemoryAccessToken) {
    headers.set('Authorization', `Bearer ${inMemoryAccessToken}`);
  }

  const res = await fetch(`${API_BASE}/exams/import-file`, {
    method: 'POST',
    headers,
    body: form,
    credentials: 'include',
  });

  if (res.status === 401 && retryOnUnauthorized) {
    try {
      const refreshed = await postRefreshSession();
      setAccessToken(refreshed.accessToken);
      return importExamFileApi(file, false);
    } catch {
      setAccessToken(null);
    }
  }

  const json = (await res.json().catch(() => null)) as
    | ApiSuccess<{ draft: ParsedPdfDraftDto }>
    | ApiErrorPayload
    | null;

  if (!res.ok || !json || !json.success) {
    const errPayload = json && !json.success ? json.error : null;
    throw new ApiClientError(
      res.status,
      errPayload?.code ?? 'EXAM_FILE_IMPORT_FAILED',
      errPayload?.message ?? 'Không thể đọc nội dung file đề.'
    );
  }
  return json.data;
}

export const importPdfExamApi = importExamFileApi;

// ==================== ASSIGNMENTS, ATTEMPTS & GRADING APIs ====================

export async function fetchTeacherAssignments(): Promise<{ assignments: TeacherAssignmentDto[] }> {
  return request('/assignments', { method: 'GET' });
}

export async function fetchStudentAssignments(): Promise<{ assignments: StudentAssignmentDto[] }> {
  return request('/assignments', { method: 'GET' });
}

export async function createAssignmentApi(payload: {
  classId: string;
  examId: string;
  title?: string;
  instructions?: string;
  durationMinutes?: number;
  dueAt?: string | null;
  maxAttempts?: number;
  showAnswersAfterSubmit?: boolean;
  antiCheatConfig?: Partial<AntiCheatConfig>;
}): Promise<{ assignment: TeacherAssignmentDto }> {
  return request('/assignments', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateAssignmentAntiCheatApi(
  assignmentId: string,
  antiCheatConfig: Partial<AntiCheatConfig>
): Promise<{ assignment: TeacherAssignmentDto }> {
  return request(`/assignments/${assignmentId}`, {
    method: 'PATCH',
    body: JSON.stringify({ antiCheatConfig }),
  });
}

export async function updateAssignmentStatusApi(
  assignmentId: string,
  status: 'ACTIVE' | 'CLOSED'
): Promise<{ id: string; status: 'ACTIVE' | 'CLOSED' }> {
  return request(`/assignments/${assignmentId}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

export async function deleteAssignmentApi(assignmentId: string): Promise<{ deleted: boolean }> {
  return request(`/assignments/${assignmentId}`, { method: 'DELETE' });
}

export async function fetchAssignmentReportApi(assignmentId: string): Promise<AssignmentReportDto> {
  return request(`/assignments/${assignmentId}/report`, { method: 'GET' });
}

export async function downloadAssignmentCsvApi(assignmentId: string, fallbackName: string): Promise<void> {
  const headers = new Headers();
  if (inMemoryAccessToken) {
    headers.set('Authorization', `Bearer ${inMemoryAccessToken}`);
  }
  const res = await fetch(`${API_BASE}/assignments/${assignmentId}/export`, {
    method: 'GET',
    headers,
    credentials: 'include',
  });
  if (!res.ok) {
    throw new ApiClientError(res.status, 'EXPORT_FAILED', 'Không thể xuất file bảng điểm.');
  }
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${fallbackName}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export async function startAttemptApi(payload: {
  assignmentId?: string;
  examId?: string;
  studentFullName?: string;
}): Promise<ActiveAttemptSession> {
  return request('/attempts/start', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function autosaveAttemptApi(
  attemptId: string,
  answers: StudentAnswerPayload[],
  flaggedQuestionIds: number[],
  sessionToken?: string
): Promise<{ savedAt: string; answeredCount: number; remainingSeconds: number }> {
  return request(`/attempts/${attemptId}/answers`, {
    method: 'PUT',
    body: JSON.stringify({
      answers,
      flaggedQuestionIds,
      ...(sessionToken ? { sessionToken } : {}),
    }),
  });
}

export async function submitAttemptApi(
  attemptId: string,
  answers: StudentAnswerPayload[],
  flaggedQuestionIds: number[],
  sessionToken?: string
): Promise<AttemptResultPayload> {
  return request(`/attempts/${attemptId}/submit`, {
    method: 'POST',
    body: JSON.stringify({
      answers,
      flaggedQuestionIds,
      ...(sessionToken ? { sessionToken } : {}),
    }),
  });
}

export async function reportAttemptViolationApi(
  attemptId: string,
  payload: ReportViolationPayload
): Promise<ViolationResponse> {
  return request(`/attempts/${attemptId}/violation`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function fetchAttemptResultApi(attemptId: string): Promise<AttemptResultPayload> {
  return request(`/attempts/${attemptId}/result`, { method: 'GET' });
}

export async function manualGradeAttemptApi(
  attemptId: string,
  payload: {
    questionGrades: { questionId: number; earnedPoints: number; teacherComment?: string }[];
    teacherFeedback: string;
  }
): Promise<AttemptResultPayload> {
  return request(`/attempts/${attemptId}/grade`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

// ==================== DASHBOARDS, MISTAKES & NOTIFICATIONS ====================

export async function fetchTeacherDashboardApi(): Promise<TeacherDashboardDto> {
  return request('/dashboard/teacher', { method: 'GET' });
}

export async function fetchStudentDashboardApi(): Promise<StudentDashboardDto> {
  return request('/dashboard/student', { method: 'GET' });
}

export async function toggleMistakeMasteredApi(
  mistakeId: string
): Promise<{ id: string; mastered: boolean }> {
  return request(`/dashboard/mistakes/${mistakeId}/toggle`, { method: 'PATCH' });
}

export async function deleteMistakeNoteApi(mistakeId: string): Promise<{ deleted: boolean }> {
  return request(`/dashboard/mistakes/${mistakeId}`, { method: 'DELETE' });
}

export async function fetchNotificationsApi(): Promise<{
  unreadCount: number;
  notifications: NotificationDto[];
}> {
  return request('/dashboard/notifications', { method: 'GET' });
}

export async function markAllNotificationsReadApi(): Promise<{ ok: boolean }> {
  return request('/dashboard/notifications/read-all', { method: 'PATCH' });
}

// ==================== TEACHER TEAM MANAGEMENT ====================

export async function fetchTeachersApi(): Promise<{ teachers: TeacherEntryDto[] }> {
  return request<{ teachers: TeacherEntryDto[] }>('/teachers', { method: 'GET' });
}

export async function addTeacherByEmailApi(email: string): Promise<{
  teacher: TeacherEntryDto;
  upgradedExistingUser: boolean;
}> {
  return request('/teachers', {
    method: 'POST',
    body: JSON.stringify({ email: email.trim().toLowerCase() }),
  });
}

export async function removeTeacherByEmailApi(email: string): Promise<{ removed: boolean }> {
  return request(`/teachers/${encodeURIComponent(email.trim().toLowerCase())}`, {
    method: 'DELETE',
  });
}

// ==================== VOCABULARY STUDIO & SRS APIs ====================

export async function fetchVocabTreeApi(): Promise<VocabTreeData> {
  return request<VocabTreeData>('/vocab/tree', { method: 'GET' });
}

export async function fetchVocabSetByIdApi(setId: string): Promise<{ set: VocabSetDetailDto }> {
  return request<{ set: VocabSetDetailDto }>(`/vocab/sets/${setId}`, { method: 'GET' });
}

export async function createVocabSetApi(payload: {
  unitId: string;
  title: string;
  description?: string;
  status: VocabSetStatus;
  words: VocabWord[];
}): Promise<{ set: VocabSetDetailDto }> {
  return request('/vocab/sets', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateVocabSetApi(
  setId: string,
  payload: {
    unitId?: string;
    title?: string;
    description?: string;
    status?: VocabSetStatus;
    words?: VocabWord[];
  }
): Promise<{ set: VocabSetDetailDto }> {
  return request(`/vocab/sets/${setId}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function deleteVocabSetApi(setId: string): Promise<{ deleted: boolean }> {
  return request(`/vocab/sets/${setId}`, { method: 'DELETE' });
}

export async function aiGenerateVocabApi(payload: {
  unitId: string;
  mode: 'word_list' | 'topic';
  input: string;
  count?: number;
}): Promise<{ draft: AiVocabDraftDto }> {
  return request('/vocab/ai-generate', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function aiExtractVocabFromExamApi(
  examId: string,
  count?: number
): Promise<{ draft: AiVocabDraftDto }> {
  return request(`/vocab/ai-from-exam/${examId}`, {
    method: 'POST',
    body: JSON.stringify({ count }),
  });
}

export async function recordVocabReviewApi(
  setId: string,
  items: { wordId: string; rating: SrsRating }[]
): Promise<{ updated: Record<string, VocabProgressItemDto>; xpEarned: number }> {
  return request(`/vocab/sets/${setId}/review`, {
    method: 'POST',
    body: JSON.stringify({ items }),
  });
}

export async function fetchPersonalWordsApi(): Promise<{ words: PersonalWordDto[] }> {
  return request('/vocab/personal', { method: 'GET' });
}

export async function savePersonalWordApi(
  payload: Partial<VocabWord> & { sourceLabel?: string }
): Promise<{ word: PersonalWordDto }> {
  return request('/vocab/personal', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function togglePersonalWordMasteredApi(
  wordId: string
): Promise<{ word: PersonalWordDto }> {
  return request(`/vocab/personal/${wordId}/toggle`, { method: 'PATCH' });
}

export async function deletePersonalWordApi(wordId: string): Promise<{ deleted: boolean }> {
  return request(`/vocab/personal/${wordId}`, { method: 'DELETE' });
}

export async function aiLookupWordApi(
  term: string,
  context?: string
): Promise<{ word: VocabWord; providerLabel: string }> {
  return request('/vocab/lookup', {
    method: 'POST',
    body: JSON.stringify({ term, context }),
  });
}
