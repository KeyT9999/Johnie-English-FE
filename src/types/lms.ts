import type { ExamQuestion, ExamSection } from './exam';

export interface StudentAnswerPayload {
  questionId: number;
  selectedOptionIds?: string[];
  textAnswer?: string;
}

export interface QuestionGradeDto {
  questionId: number;
  isCorrect: boolean | null;
  earnedPoints: number;
  maxPoints: number;
  needsManualGrading: boolean;
  teacherComment?: string;
}

export interface TeacherAssignmentDto {
  id: string;
  classId: string;
  className: string;
  gradeLabel: string;
  unitTitle: string;
  examId: string;
  title: string;
  instructions: string;
  durationMinutes: number;
  dueAt: string | null;
  maxAttempts: number;
  showAnswersAfterSubmit: boolean;
  status: 'ACTIVE' | 'CLOSED';
  questionCount: number;
  totalStudents: number;
  submittedCount: number;
  pendingManualCount: number;
  averageScore10: number | null;
  createdAt: string;
}

export interface StudentAssignmentDto {
  id: string;
  classId: string;
  className: string;
  gradeLabel: string;
  unitTitle: string;
  examId: string;
  title: string;
  instructions: string;
  durationMinutes: number;
  dueAt: string | null;
  maxAttempts: number;
  showAnswersAfterSubmit: boolean;
  status: 'ACTIVE' | 'CLOSED';
  questionCount: number;
  myAttemptCount: number;
  inProgressAttemptId: string | null;
  latestAttemptId: string | null;
  latestStatus: 'IN_PROGRESS' | 'SUBMITTED' | 'GRADED' | null;
  bestScore10: number | null;
  needsManualGrading: boolean;
  isOverdue: boolean;
  canStart: boolean;
  createdAt: string;
}

export interface ActiveAttemptSession {
  attempt: {
    id: string;
    studentFullName?: string;
    assignmentId: string | null;
    examId: string;
    attemptNumber: number;
    status: 'IN_PROGRESS' | 'SUBMITTED' | 'GRADED';
    startedAt: string;
    expiresAt: string;
    remainingSeconds: number;
    answers: StudentAnswerPayload[];
    flaggedQuestionIds: number[];
  };
  exam: {
    id: string;
    code: string;
    title: string;
    subtitle: string;
    gradeLabel: string;
    unitTitle: string;
    sourceFile: string;
    durationMinutes: number;
    sections: ExamSection[];
    questions: Omit<ExamQuestion, 'correctOptionId' | 'correctOptionIds' | 'acceptedAnswers' | 'explanation' | 'verified'>[];
  };
}

export interface AttemptResultPayload {
  attempt: {
    id: string;
    assignmentId: string | null;
    examId: string;
    examTitle: string;
    examCode: string;
    student: {
      id: string;
      fullName: string;
      email: string;
      avatar: string | null;
    } | null;
    attemptNumber: number;
    status: 'IN_PROGRESS' | 'SUBMITTED' | 'GRADED';
    startedAt: string;
    submittedAt: string | null;
    timeSpentSeconds: number;
    answers: StudentAnswerPayload[];
    grading: QuestionGradeDto[];
    correctCount: number;
    wrongCount: number;
    unansweredCount: number;
    totalQuestions: number;
    earnedPoints: number;
    maxPoints: number;
    score10: number;
    needsManualGrading: boolean;
    teacherFeedback: string;
    gradedAt: string | null;
  };
  showAnswers: boolean;
  exam: {
    id: string;
    code: string;
    title: string;
    subtitle: string;
    gradeLabel: string;
    unitTitle: string;
    sourceFile: string;
    sections: ExamSection[];
    questions: (Partial<ExamQuestion> &
      Pick<
        ExamQuestion,
        'id' | 'sectionId' | 'type' | 'skill' | 'tag' | 'prompt' | 'arrangementContext' | 'options' | 'points'
      >)[];
  };
}

export interface AssignmentReportDto {
  assignment: {
    id: string;
    title: string;
    className: string;
    gradeLabel: string;
    unitTitle: string;
    durationMinutes: number;
    dueAt: string | null;
    questionCount: number;
    status: 'ACTIVE' | 'CLOSED';
  };
  summary: {
    totalStudents: number;
    submittedCount: number;
    pendingManualCount: number;
    averageScore10: number | null;
  };
  rows: {
    studentId: string;
    fullName: string;
    email: string;
    avatar: string | null;
    attemptCount: number;
    latestAttemptId: string | null;
    status: 'NOT_STARTED' | 'IN_PROGRESS' | 'SUBMITTED' | 'GRADED';
    score10: number | null;
    correctCount: number;
    totalQuestions: number;
    timeSpentSeconds: number;
    needsManualGrading: boolean;
    submittedAt: string | null;
    teacherFeedback: string;
  }[];
}

export interface TeacherDashboardDto {
  stats: {
    classCount: number;
    studentCount: number;
    examCount: number;
    assignmentCount: number;
    submissionCount: number;
    pendingManualCount: number;
    averageScore10: number | null;
  };
  recentSubmissions: {
    attemptId: string;
    examTitle: string;
    className: string;
    studentName: string;
    studentEmail: string;
    studentAvatar: string | null;
    score10: number;
    status: string;
    needsManualGrading: boolean;
    submittedAt: string;
  }[];
}

export interface StudentDashboardDto {
  stats: {
    classCount: number;
    completedAttempts: number;
    averageScore10: number | null;
    activeMistakes: number;
    masteredMistakes: number;
  };
  history: {
    attemptId: string;
    assignmentId: string | null;
    examId: string;
    examTitle: string;
    examCode: string;
    attemptNumber: number;
    status: string;
    score10: number;
    correctCount: number;
    totalQuestions: number;
    timeSpentSeconds: number;
    needsManualGrading: boolean;
    teacherFeedback: string;
    submittedAt: string;
  }[];
  mistakes: {
    id: string;
    examId: string;
    examTitle: string;
    questionId: number;
    tag: string;
    prompt: string;
    studentAnswer: string;
    correctAnswer: string;
    explanation: string;
    mastered: boolean;
    updatedAt: string;
  }[];
  leaderboard: {
    rank: number;
    studentId: string;
    fullName: string;
    avatar: string | null;
    totalPoints: number;
    avgScore10: number;
    completedCount: number;
    isCurrentUser: boolean;
  }[];
}

export interface NotificationDto {
  id: string;
  type: 'NEW_ASSIGNMENT' | 'ATTEMPT_GRADED' | 'CLASS_JOINED';
  title: string;
  message: string;
  read: boolean;
  meta: Record<string, string>;
  createdAt: string;
}

export interface ParsedPdfDraftDto {
  title: string;
  subtitle: string;
  sourceFile: string;
  sourcePages: number;
  durationMinutes: number;
  sections: ExamSection[];
  questions: ExamQuestion[];
  parserNote: string;
  detectedAnswerCount?: number;
}

export type ParsedExamDraftDto = ParsedPdfDraftDto;

export interface TeacherEntryDto {
  email: string;
  userId: string | null;
  fullName: string | null;
  avatar: string | null;
  status: 'ACTIVE' | 'PENDING';
  isRoot: boolean;
  isSelf: boolean;
  classCount: number;
  unitCount: number;
  examCount: number;
  addedByEmail: string | null;
  createdAt: string;
}
