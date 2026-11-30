import type { GradeLevelCode, GradeLevelMeta } from './exam';

export type VocabSetStatus = 'DRAFT' | 'PUBLISHED';
export type CefrLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1';
export type VocabMastery = 'NEW' | 'LEARNING' | 'REVIEW' | 'MASTERED';
export type SrsRating = 'AGAIN' | 'HARD' | 'GOOD' | 'EASY';

export interface VocabWord {
  id: string;
  term: string;
  partOfSpeech: string;
  ipa: string;
  meaningVi: string;
  definitionEn: string;
  example: string;
  exampleVi: string;
  collocations: string[];
  wordFamily: string[];
  synonyms: string[];
  level: CefrLevel;
}

export interface VocabProgressItemDto {
  wordId: string;
  box: number;
  mastery: VocabMastery;
  correctStreak: number;
  wrongCount: number;
  reviewCount: number;
  nextReviewAt: string;
  isDue: boolean;
}

export interface VocabSetSummaryDto {
  id: string;
  teacherId: string;
  teacherName?: string;
  gradeCode: GradeLevelCode;
  gradeLabel: string;
  unitId: string;
  unitTitle: string;
  unitNumber: number;
  title: string;
  description: string;
  status: VocabSetStatus;
  wordCount: number;
  previewTerms: string[];
  progress?: {
    masteredCount: number;
    learningCount: number;
    dueCount: number;
    percentMastered: number;
  };
  createdAt: string;
  updatedAt: string;
}

export interface VocabSetDetailDto extends VocabSetSummaryDto {
  words: VocabWord[];
  wordProgress?: Record<string, VocabProgressItemDto>;
}

export interface VocabUnitItemDto {
  id: string;
  teacherName?: string;
  gradeCode: GradeLevelCode;
  gradeLabel: string;
  unitNumber: number;
  title: string;
  description: string;
  setCount: number;
}

export interface VocabTreeData {
  grades: GradeLevelMeta[];
  units: VocabUnitItemDto[];
  sets: VocabSetSummaryDto[];
  availableExams?: {
    id: string;
    unitId: string;
    gradeCode: GradeLevelCode;
    title: string;
    questionCount: number;
  }[];
  studentStats?: {
    totalWords: number;
    masteredCount: number;
    learningCount: number;
    dueCount: number;
    personalWordCount: number;
  };
}

export interface PersonalWordDto extends VocabWord {
  sourceLabel: string;
  mastered: boolean;
  createdAt: string;
}

export interface AiVocabDraftDto {
  title: string;
  description: string;
  words: VocabWord[];
  providerLabel: string;
}
