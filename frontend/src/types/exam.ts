export type OptionId = 'A' | 'B' | 'C' | 'D';

export type QuestionType =
  | 'CLOZE_CHOICE'
  | 'SENTENCE_ARRANGEMENT'
  | 'PASSAGE_COMPLETION'
  | 'READING_COMPREHENSION';

export type SkillCategory =
  | 'LISTENING'
  | 'READING'
  | 'SPEAKING'
  | 'WRITING'
  | 'VOCAB_GRAMMAR';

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
  correctOptionId: OptionId;
  explanation: string;
  points: number;
  verified: boolean;
}

export type SectionCode = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';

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
  unit: string;
  durationMinutes: number;
  totalQuestions: number;
  sections: ExamSection[];
  questions: ExamQuestion[];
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
