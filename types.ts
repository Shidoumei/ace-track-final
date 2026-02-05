
export enum ExamLevel {
  IGCSE = 'IGCSE',
  AS_LEVEL = 'AS Level',
  A_LEVEL = 'A Level',
  O_LEVEL = 'O Level'
}

export enum PaperStatus {
  NOT_STARTED = 'Not Started',
  IN_PROGRESS = 'In Progress',
  COMPLETED = 'Completed'
}

export type Grade = 'A*' | 'A' | 'B' | 'C' | 'D' | 'E' | 'U';

export type MistakeCategory = 'Silly Error' | 'Conceptual Gap' | 'Time Management' | 'Misread Question' | 'Other';

export interface Mistake {
  id: string;
  category: MistakeCategory;
  description: string;
  topic?: string;
}

export interface WrongQuestion {
  id: string;
  number: string;
  topic?: string;
}

export interface Paper {
  id: string;
  year: number;
  series: 'May/June' | 'Oct/Nov' | 'Feb/March';
  variant: number;
  component: string;
}

export interface Subject {
  id: string;
  code: string;
  name: string;
  level: ExamLevel;
  examBoard: string;
  papers: Paper[];
  syllabus?: string;
  targetGrade?: Grade;
}

export interface PaperProgress {
  paperId: string;
  subjectId: string;
  status: PaperStatus;
  userMark?: number;
  totalMarks?: number;
  score?: number; // percentage
  grade?: Grade;
  timeTaken?: number; // in seconds
  dateCompleted?: string;
  notes?: string;
  mistakes?: Mistake[];
  wrongQuestions?: WrongQuestion[];
  // Metadata for robust filtering
  year?: number;
  session?: string;
  variant?: number;
  component?: string;
}

export interface TopicalProgress {
  id: string;
  subjectId: string;
  topicName: string;
  chapter: string;
  userMark?: number;
  totalMarks?: number;
  score?: number;
  timeTaken?: number;
  dateCompleted: string;
  mistakes?: Mistake[];
}
