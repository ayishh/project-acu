export type Language = "en" | "bm";

export type UserRole = "parent" | "child";

export type SchoolYear = 1 | 5;

export type DifficultyTier = "LOTS" | "MOTS" | "HOTS";

export interface BilingualText {
  en: string;
  bm: string;
}

export interface SyllabusNode {
  code: string;
  unitCode: string;
  schoolYear: SchoolYear;
  title: BilingualText;
}

export interface SyllabusUnit {
  code: string;
  schoolYear: SchoolYear;
  title: BilingualText;
  limits: BilingualText;
  nodes: SyllabusNode[];
}

export type VisualType =
  | "fraction_bar"
  | "polygon"
  | "composite_area"
  | "volume_3d"
  | "coord_grid"
  | "pie_chart"
  | "bar_chart"
  | "number_bond"
  | "coins_notes"
  | "clock_hours"
  | "cm_ruler"
  | "pictograph";

export interface VisualPayload {
  type: VisualType;
  data: Record<string, unknown>;
}

export interface GeneratedQuestion {
  id: string;
  nodeCode: string;
  tier: DifficultyTier;
  prompt: BilingualText;
  inputType: "mcq" | "numeric";
  options?: string[];
  correctAnswer: string;
  steps: {
    en: string[];
    bm: string[];
  };
  visual?: VisualPayload;
}

export interface ChildProfile {
  id: string;
  displayName: string;
  schoolYear: SchoolYear;
  linkedToParent: boolean;
  activeNodes: string[];
  completedNodes: string[];
  dailyTarget: number;
  gemsBalance: number;
  starsTotal: number;
  currentStreak: number;
  longestStreak: number;
  lastDrillDate: string | null;
}

export interface LinkCodeRecord {
  code: string;
  childId: string;
  expiresAt: string;
  usedAt: string | null;
}

export interface RewardItem {
  id: string;
  title: BilingualText;
  description: BilingualText;
  gemCost: number;
  isActive: boolean;
}

export interface RewardRedemption {
  id: string;
  rewardId: string;
  childId: string;
  gemCostSnapshot: number;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
  resolvedAt: string | null;
}

export interface ActivityLogItem {
  id: string;
  childId: string;
  title: BilingualText;
  scoreLabel: string;
  gemsEarned: number;
  createdAt: string;
}

export type DrillSlotType = "active" | "mistake" | "spiral" | "retry";

export interface MistakeQueueItem {
  nodeCode: string;
  consecutiveCorrect: number;
  nextReviewDate: string;
  cleared: boolean;
  updatedAt: string;
}

export interface DrillQuestionItem {
  attemptId: string;
  slotType: DrillSlotType;
  question: GeneratedQuestion;
  childAnswer: string | null;
  isCorrect: boolean | null;
  gemsAwarded: number;
  scratchpadUsed: boolean;
  answeredAt: string | null;
}

export interface DailyDrillSession {
  id: string;
  childId: string;
  drillDate: string;
  status: "in_progress" | "completed";
  items: DrillQuestionItem[];
  retryItems: DrillQuestionItem[];
  score: number;
  totalQs: number;
  starsEarned: number;
  gemsEarned: number;
  bonusAwarded: boolean;
  completedAt: string | null;
}
