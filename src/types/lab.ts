export type ExperimentTier = 'basic' | 'comprehensive' | 'innovative';

export type ObeGoalId = 'G1' | 'G2' | 'G3' | 'G4';

export type StepCategory = 'safety' | 'operation' | 'analysis' | 'mechanism';

export interface OperationOption {
  id: string;
  label: string;
  isCorrect: boolean;
  feedback: string;
}

export interface ExperimentStep {
  id: string;
  stepNumber: number;
  title: string;
  category: StepCategory;
  categoryLabel: string;
  obeGoal: ObeGoalId;
  taskPrompt: string;
  interactiveHint: string;
  question: string;
  options: OperationOption[];
  principleNote: string;
}

export interface ExperimentDefinition {
  id: number;
  code: string;
  title: string;
  shortTitle: string;
  tier: ExperimentTier;
  tierLabel: string;
  groupLabel: string;
  hours: string;
  products: string[];
  carrierSummary: string;
  obeGoals: ObeGoalId[];
  principles: string;
  evidence: string;
  safetyNotice: string;
  allergenNotice?: string;
  steps: ExperimentStep[];
}

export interface StepAttemptState {
  stepId: string;
  wrongOptionIds: string[];
  solved: boolean;
  score: number;
}

export interface ExperimentRecord {
  experimentId: number;
  bestScore: number;
  latestScore: number;
  attemptsCount: number;
  firstTrySteps: number;
  totalSteps: number;
  completed: boolean;
  lastCompletedAt: string;
  stepScores: Record<string, number>;
}

export interface MistakeEntry {
  id: string;
  experimentId: number;
  experimentCode: string;
  experimentTitle: string;
  stepId: string;
  stepNumber: number;
  stepTitle: string;
  category: StepCategory;
  categoryLabel: string;
  obeGoal: ObeGoalId;
  question: string;
  wrongOptionId: string;
  wrongOptionLabel: string;
  correctOptionLabel: string;
  explanation: string;
  principleNote: string;
  wrongCount: number;
  mastered: boolean;
  lastOccurredAt: string;
}

export interface StudentProfile {
  name: string;
  studentId: string;
  className: string;
}

export interface LabStorageState {
  profile: StudentProfile;
  records: Record<number, ExperimentRecord>;
  mistakes: MistakeEntry[];
}
