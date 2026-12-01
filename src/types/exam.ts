export type Subtest = "TWK" | "TIU" | "TKP";

export type OptionLabel = "A" | "B" | "C" | "D" | "E";

export interface QuestionOption {
  label: OptionLabel;
  text: string;
  /** Optional inline SVG markup for Figural TIU options */
  svg?: string;
  /** TWK/TIU: 5 for correct, 0 for incorrect. TKP: 1..5 */
  score: number;
}

export interface QuestionTable {
  headers: string[];
  rows: string[][];
}

export interface Question {
  id: string;
  subtest: Subtest;
  topic: string;
  difficulty: "Mudah" | "Sedang" | "HOTS";
  prompt: string;
  /** Optional structured data table for Numerik questions */
  table?: QuestionTable;
  /** Optional inline SVG markup for Figural TIU prompt */
  svg?: string;
  options: QuestionOption[];
  explanation: string;
}

export interface QuestionPackage {
  id: string;
  name: string;
  description: string;
  isCompleteSkd: boolean;
  questions: Question[];
}

export type ExamMode = "tryout_cat" | "practice_subtest" | "practice_topic";

export interface ExamSession {
  id: string;
  title: string;
  packageId?: string;
  mode: ExamMode;
  subtestFilter?: Subtest;
  topicFilter?: string;
  questionIds: string[];
  /** 0 means untimed (practice mode) */
  durationSeconds: number;
  remainingSeconds: number;
  startedAt: number;
  finishedAt?: number;
  currentIndex: number;
  answers: Record<string, OptionLabel>;
  flaggedIds: string[];
  status: "in_progress" | "completed";
}

export interface SubtestScore {
  subtest: Subtest;
  score: number;
  maxScore: number;
  passingGrade: number;
  passed: boolean;
  answeredCount: number;
  totalCount: number;
  /** Count of +5 answers (TWK/TIU) or 5-point answers (TKP) */
  optimalCount: number;
}

export interface TopicStat {
  topic: string;
  subtest: Subtest;
  earnedScore: number;
  maxScore: number;
  totalQuestions: number;
  percentage: number;
}

export interface ExamEvaluation {
  sessionId: string;
  title: string;
  mode: ExamMode;
  completedAt: number;
  durationUsedSeconds: number;
  subtestScores: Record<Subtest, SubtestScore>;
  totalScore: number;
  maxTotalScore: number;
  passedAllPassingGrades: boolean;
  topicStats: TopicStat[];
}
