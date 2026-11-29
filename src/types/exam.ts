export type OptionId = 'A' | 'B' | 'C' | 'D';

export type QuestionType =
  | 'CLOZE_CHOICE'
  | 'SENTENCE_ARRANGEMENT'
  | 'PASSAGE_COMPLETION'
  | 'READING_COMPREHENSION'
  | 'MULTIPLE_CHOICE'
  | 'MULTIPLE_SELECT'
  | 'TRUE_FALSE'
  | 'FILL_IN_BLANK'
  | 'ESSAY_WRITING';

export type SkillCategory =
  | 'LISTENING'
  | 'READING'
  | 'SPEAKING'
  | 'WRITING'
  | 'VOCAB_GRAMMAR';

export type GradeLevelCode =
  | 'LOP_1'
  | 'LOP_2'
  | 'LOP_3'
  | 'LOP_4'
  | 'LOP_5'
  | 'LOP_6'
  | 'LOP_7'
  | 'LOP_8'
  | 'LOP_9'
  | 'LOP_10'
  | 'LOP_11'
  | 'LOP_12'
  | 'CAMBRIDGE'
  | 'IELTS_60'
  | 'IELTS_70';

export type GradeGroupCode = 'TIEU_HOC' | 'THCS' | 'THPT' | 'CHUNG_CHI';

export interface GradeLevelMeta {
  code: GradeLevelCode;
  label: string;
  group: GradeGroupCode;
  groupLabel: string;
  order: number;
}

export const GRADE_LEVELS: GradeLevelMeta[] = [
  { code: 'LOP_1', label: 'Lớp 1', group: 'TIEU_HOC', groupLabel: 'Tiểu học', order: 1 },
  { code: 'LOP_2', label: 'Lớp 2', group: 'TIEU_HOC', groupLabel: 'Tiểu học', order: 2 },
  { code: 'LOP_3', label: 'Lớp 3', group: 'TIEU_HOC', groupLabel: 'Tiểu học', order: 3 },
  { code: 'LOP_4', label: 'Lớp 4', group: 'TIEU_HOC', groupLabel: 'Tiểu học', order: 4 },
  { code: 'LOP_5', label: 'Lớp 5', group: 'TIEU_HOC', groupLabel: 'Tiểu học', order: 5 },
  { code: 'LOP_6', label: 'Lớp 6', group: 'THCS', groupLabel: 'THCS', order: 6 },
  { code: 'LOP_7', label: 'Lớp 7', group: 'THCS', groupLabel: 'THCS', order: 7 },
  { code: 'LOP_8', label: 'Lớp 8', group: 'THCS', groupLabel: 'THCS', order: 8 },
  { code: 'LOP_9', label: 'Lớp 9', group: 'THCS', groupLabel: 'THCS', order: 9 },
  { code: 'LOP_10', label: 'Lớp 10', group: 'THPT', groupLabel: 'THPT', order: 10 },
  { code: 'LOP_11', label: 'Lớp 11', group: 'THPT', groupLabel: 'THPT', order: 11 },
  { code: 'LOP_12', label: 'Lớp 12', group: 'THPT', groupLabel: 'THPT', order: 12 },
  { code: 'CAMBRIDGE', label: 'Cambridge', group: 'CHUNG_CHI', groupLabel: 'Chứng chỉ quốc tế', order: 13 },
  { code: 'IELTS_60', label: 'IELTS 6.0+', group: 'CHUNG_CHI', groupLabel: 'Chứng chỉ quốc tế', order: 14 },
  { code: 'IELTS_70', label: 'IELTS 7.0+', group: 'CHUNG_CHI', groupLabel: 'Chứng chỉ quốc tế', order: 15 },
];

export type ExamStatus = 'DRAFT' | 'PUBLISHED';

export interface QuestionOption {
  id: OptionId;
  text: string;
}

export interface ArrangementLine {
  label: string;
  speaker?: string;
  text: string;
}

export interface ArrangementContext {
  header?: string;
  intro?: string;
  lines: ArrangementLine[];
  closing?: string;
  signature?: string;
  source?: string;
}

export interface ExamQuestion {
  id: number;
  sectionId: SectionCode;
  type: QuestionType;
  skill: SkillCategory;
  tag: string;
  prompt: string;
  arrangementContext?: ArrangementContext;
  options: QuestionOption[];
  correctOptionId?: OptionId;
  correctOptionIds?: OptionId[];
  acceptedAnswers?: string[];
  explanation: string;
  points: number;
  verified: boolean;
}

export type SectionCode = string;

export interface ExamPassage {
  title?: string;
  tagline?: string;
  style: 'advertisement' | 'leaflet' | 'editorial' | 'academic';
  paragraphs: string[];
  callout?: string;
  source?: string;
}

export interface ExamSection {
  id: SectionCode;
  code: SectionCode;
  shortTitle: string;
  title: string;
  instruction: string;
  accentHex: string;
  accentTextHex: string;
  passage?: ExamPassage;
  questionIds: number[];
}

export interface ExamData {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  sourceFile: string;
  sourcePages: number;
  grade: number;
  gradeCode?: GradeLevelCode;
  gradeLabel?: string;
  unit: string;
  unitId?: string;
  status?: ExamStatus;
  durationMinutes: number;
  totalQuestions: number;
  sections: ExamSection[];
  questions: ExamQuestion[];
}

export interface UnitDto {
  id: string;
  teacherId?: string;
  teacherName?: string;
  gradeCode: GradeLevelCode;
  gradeLabel: string;
  unitNumber: number;
  title: string;
  description: string;
  examCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface ExamSummaryDto {
  id: string;
  teacherId?: string;
  teacherName?: string;
  gradeCode: GradeLevelCode;
  gradeLabel: string;
  unitId: string;
  unitTitle: string;
  unitNumber: number;
  code: string;
  title: string;
  subtitle: string;
  sourceFile: string;
  durationMinutes: number;
  status: ExamStatus;
  sectionCount: number;
  questionCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface ExamDetailDto extends ExamSummaryDto {
  sourcePages: number;
  sections: ExamSection[];
  questions: ExamQuestion[];
}

export interface ExamTreeData {
  grades: GradeLevelMeta[];
  units: UnitDto[];
  exams: ExamSummaryDto[];
}

export interface ExamAttemptState {
  answers: Record<number, OptionId>;
  flagged: number[];
  remainingSeconds: number;
  submitted: boolean;
  submittedAt: string | null;
  timeSpentSeconds: number;
}

export interface MistakeItem {
  questionId: number;
  selectedOptionId?: OptionId;
  savedAt: string;
}
