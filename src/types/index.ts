export type Stage = 1 | 2 | 3;
export type DayMode = 'green' | 'yellow' | 'red';
export type Rank = 'E' | 'D' | 'C' | 'B' | 'A' | 'S';

export interface UserProfile {
  id?: number;
  username: string;
  startDate: string;
  startWeek: number;
  currentStage: Stage;
  wakeTimeTarget: string;
  trainingIntensity: 'beginner' | 'intermediate' | 'advanced';
  defaultDayMode: DayMode;
  hardcoreMode: boolean;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  theme: 'cote' | 'solo-leveling' | 'hybrid';
  accentColor: 'neon' | 'purple' | 'green';
  onboardingComplete: boolean;
  createdAt: string;
}

export interface XPRecord {
  id?: number;
  level: number;
  currentXP: number;
  totalXP: number;
  updatedAt: string;
}

export interface DailyRecord {
  id?: number;
  date: string;
  dayMode: DayMode;
  stage: Stage;
  week: number;
  wakeTime?: string;
  wakeAdherence?: boolean;
  training?: boolean;
  trainingNotes?: string;
  trainingType?: string;
  observationComplete?: boolean;
  observationEnv?: string;
  observationFacts?: string;
  observationMicroBehaviors?: string;
  observationInference?: string;
  observationConfidence?: number;
  observationAccuracy?: 'correct' | 'wrong' | 'unknown';
  journalComplete?: boolean;
  journalWhatDid?: string;
  journalWhatChanged?: string;
  journalImprovement?: string;
  journalMood?: number;
  journalStress?: number;
  microSkillComplete?: boolean;
  microSkillDuration?: number;
  microSkillNotes?: string;
  phoneBoundary?: boolean;
  // Stage 2
  influenceAttempt?: boolean;
  influenceTarget?: string;
  influenceTactic?: string;
  influenceResult?: 'success' | 'fail' | 'partial';
  influenceNotes?: string;
  emotionalControl?: boolean;
  // Stage 3
  chaosSession?: boolean;
  calmPercent?: number;
  completionPercent: number;
  xpEarned: number;
  createdAt: string;
}

export interface WeeklyRecord {
  id?: number;
  week: number;
  stage: Stage;
  startDate: string;
  endDate: string;
  compliancePercent: number;
  stageScore: number;
  passed: boolean;
  // Stage 1 specific
  deepDrillComplete?: boolean;
  deepDrillAccuracy?: number;
  deepDrillNotes?: string;
  // Stage 2 specific
  predictionsCount?: number;
  influenceReflection?: string;
  weeklyTacticLearned?: boolean;
  weeklyTacticApplied?: boolean;
  // Stage 3 specific
  failureCycleComplete?: boolean;
  failureCycleChallenge?: string;
  failureCycleOutcome?: string;
  xpEarned: number;
  createdAt: string;
}

export interface Prediction {
  id?: number;
  statement: string;
  createdDate: string;
  expectedDate: string;
  confidence: number;
  locked: boolean;
  result?: 'correct' | 'wrong' | 'partial';
  resultNotes?: string;
  resolvedDate?: string;
}

export interface Mission {
  id?: number;
  title: string;
  description: string;
  week: number;
  month: number;
  planningScore: number;
  executionScore: number;
  outcomeScore: number;
  debriefScore: number;
  totalScore: number;
  rank: Rank;
  notes?: string;
  completedAt?: string;
  createdAt: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  xpReward: number;
  unlockedAt?: string;
  unlocked: boolean;
}

export interface WorkoutLog {
  id?: number;
  date: string;
  type: string;
  duration: number;
  notes?: string;
  xpEarned: number;
  completed: boolean;
}

export interface RPGAttributes {
  strength: number;
  perception: number;
  intelligence: number;
  charisma: number;
  discipline: number;
  adaptability: number;
}

export interface Playlist {
  id?: number;
  name: string;
  tracks: Track[];
  createdAt: string;
}

export interface Track {
  id: string;
  name: string;
  duration?: number;
  url?: string;
  dataUrl?: string;
}

export interface SystemQuote {
  text: string;
  source: 'cote' | 'sololeveling';
  author: string;
}
