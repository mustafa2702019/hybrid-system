import type { DailyRecord, Stage, WeeklyRecord } from '../types';

export const STAGE1_WEIGHTS = {
  wakeTime: 0.15,
  training: 0.20,
  observationDaily: 0.20,
  observationWeeklyAccuracy: 0.15,
  journaling: 0.15,
  phoneBoundary: 0.075,
  microSkill: 0.075,
};

export const STAGE2_WEIGHTS = {
  predictionAccuracy: 0.20,
  emotionalControl: 0.20,
  influenceDailySuccess: 0.25,
  influenceReflection: 0.05,
  influenceThemeProgress: 0.10,
  physicalContinuation: 0.10,
  systematicLearning: 0.05,
  journaling: 0.05,
};

export const STAGE3_WEIGHTS = {
  failureCycles: 0.20,
  chaosAdaptation: 0.20,
  missionScore: 0.20,
  influenceAdoption: 0.20,
  physicalMaintenance: 0.10,
  systemLog: 0.10,
};

export function calcStage1DailyScore(record: Partial<DailyRecord>): number {
  const checks = [
    record.wakeAdherence ? 1 : 0,
    record.training ? 1 : 0,
    record.observationComplete ? 1 : 0,
    record.journalComplete ? 1 : 0,
    record.phoneBoundary ? 1 : 0,
    record.microSkillComplete ? 1 : 0,
  ];
  return checks.reduce((a, b) => a + b, 0) / checks.length;
}

export function calcStage2DailyScore(record: Partial<DailyRecord>): number {
  const checks = [
    record.training ? 1 : 0,
    record.observationComplete ? 1 : 0,
    record.journalComplete ? 1 : 0,
    record.influenceAttempt ? 1 : 0,
    record.emotionalControl ? 1 : 0,
  ];
  return checks.reduce((a, b) => a + b, 0) / checks.length;
}

export function calcStage3DailyScore(record: Partial<DailyRecord>): number {
  const checks = [
    record.training ? 1 : 0,
    record.journalComplete ? 1 : 0,
    record.chaosSession ? 1 : 0,
  ];
  return checks.reduce((a, b) => a + b, 0) / checks.length;
}

export function calcDailyCompletion(record: Partial<DailyRecord>, stage: Stage): number {
  switch (stage) {
    case 1: return calcStage1DailyScore(record);
    case 2: return calcStage2DailyScore(record);
    case 3: return calcStage3DailyScore(record);
  }
}

export function calcXPForDay(record: Partial<DailyRecord>, stage: Stage): number {
  const base = calcDailyCompletion(record, stage);
  const dayModeMultiplier = record.dayMode === 'green' ? 1.0 : record.dayMode === 'yellow' ? 0.7 : 0.4;
  return Math.round(base * 100 * dayModeMultiplier);
}

export function getWeekNumber(startDate: string, startWeek: number): number {
  const start = new Date(startDate);
  const now = new Date();
  const diffMs = now.getTime() - start.getTime();
  const diffWeeks = Math.floor(diffMs / (7 * 24 * 60 * 60 * 1000));
  return startWeek + diffWeeks;
}

export function getStageForWeek(week: number, currentStage: Stage): Stage {
  return currentStage;
}

export function getMissionRank(score: number): 'E' | 'D' | 'C' | 'B' | 'A' | 'S' {
  if (score >= 91) return 'S';
  if (score >= 81) return 'A';
  if (score >= 71) return 'B';
  if (score >= 56) return 'C';
  if (score >= 41) return 'D';
  return 'E';
}

export function checkStage1Advancement(records: WeeklyRecord[]): boolean {
  const last2 = records.slice(-2);
  return last2.length >= 2 && last2.every(r => r.stageScore >= 85);
}

export function checkStage2Advancement(
  records: WeeklyRecord[],
  predictionAccuracy: number,
  influenceSuccess: number,
  emotionalControl: number
): boolean {
  const last = records[records.length - 1];
  return !!last &&
    last.stageScore >= 80 &&
    influenceSuccess >= 60 &&
    predictionAccuracy >= 70 &&
    emotionalControl >= 85;
}

export function checkStage3Completion(
  records: WeeklyRecord[],
  latestMissionScore: number,
  chaosCalm: number,
  adoption: number
): boolean {
  const last = records[records.length - 1];
  return !!last &&
    last.stageScore >= 75 &&
    latestMissionScore >= 80 &&
    chaosCalm >= 80 &&
    adoption >= 60;
}

export const STAGE1_WORKOUT_SCHEDULE: Record<number, { type: string; description: string; isRest: boolean }> = {
  0: { type: 'Strength & Core', description: 'Heavy compound lifts + core stability work', isRest: false },
  1: { type: 'Endurance & Agility', description: 'Cardio intervals + ladder drills + agility', isRest: false },
  2: { type: 'Core & Stability', description: 'Planks, balance work, rotational strength', isRest: false },
  3: { type: 'Strength & Plyometrics', description: 'Power movements + explosive training', isRest: false },
  4: { type: 'Mental Toughness', description: 'Conditioning circuit + mental fortitude drills', isRest: false },
  5: { type: 'Active Recovery', description: 'Light movement, stretching, mobility work', isRest: true },
  6: { type: 'Active Recovery', description: 'Light movement, stretching, mobility work', isRest: true },
};

export const MICRO_SKILL_THEMES: Record<number, string> = {
  1: 'Memory Enhancement',
  2: 'Public Speaking',
  3: 'Basic Coding / Logic',
};

export const INFLUENCE_THEMES: Record<number, string> = {
  1: 'Framing',
  2: 'Rapport & Mirroring',
  3: 'Seeding Ideas',
  4: 'Subtle Leadership',
};

export const SYSTEM_QUOTES = [
  { text: "Arise.", source: 'sololeveling', author: 'System' },
  { text: "I have never lost. Either I win, or I learn.", source: 'sololeveling', author: 'Sung Jin-Woo' },
  { text: "The strong survive. The strongest thrive.", source: 'sololeveling', author: 'System' },
  { text: "Knowledge is power, but only if you know how to use it.", source: 'cote', author: 'Ayanokoji' },
  { text: "People who say effort is enough have already given up.", source: 'cote', author: 'Ayanokoji' },
  { text: "The world does not need heroes. It needs architects.", source: 'cote', author: 'Ayanokoji' },
  { text: "I don't fight battles I can't win. I engineer victories before they begin.", source: 'cote', author: 'Ayanokoji' },
  { text: "Every step forward is a step away from who you were.", source: 'sololeveling', author: 'System' },
  { text: "You don't get stronger by avoiding discomfort. You get stronger by mastering it.", source: 'sololeveling', author: 'System' },
  { text: "The gap between you and your ideal self is made of daily choices.", source: 'cote', author: 'Ayanokoji' },
  { text: "In the shadows, I observe. In the light, I execute.", source: 'cote', author: 'Ayanokoji' },
  { text: "Class does not determine fate. Effort does. But only consistent, strategic effort.", source: 'cote', author: 'Ayanokoji' },
];

export function getDailyQuote(date: string): typeof SYSTEM_QUOTES[0] {
  const dateNum = new Date(date).getDate() + new Date(date).getMonth() * 31;
  return SYSTEM_QUOTES[dateNum % SYSTEM_QUOTES.length];
}

export const ACHIEVEMENTS_CATALOG = [
  { id: 'streak_7', title: '7-Day Discipline Streak', description: 'Complete tasks for 7 consecutive days', icon: '🔥', xpReward: 500, unlocked: false },
  { id: 'streak_30', title: '30-Day Iron Will', description: '30 consecutive days of compliance', icon: '⚡', xpReward: 2000, unlocked: false },
  { id: 'first_weekly_pass', title: 'First Weekly Pass', description: 'Score ≥85% in your first week', icon: '✅', xpReward: 300, unlocked: false },
  { id: 'obs_80', title: 'Ayanokoji\'s Eye', description: 'Reach 80% observation accuracy', icon: '👁', xpReward: 600, unlocked: false },
  { id: 'first_mission', title: 'First Mission', description: 'Complete your first mission simulation', icon: '🎯', xpReward: 400, unlocked: false },
  { id: 's_rank_mission', title: 'S-Rank Operator', description: 'Score 91+ on a mission', icon: '⭐', xpReward: 1000, unlocked: false },
  { id: 'training_100', title: '100 Training Sessions', description: 'Complete 100 workout sessions', icon: '💪', xpReward: 1500, unlocked: false },
  { id: 'prediction_master', title: 'Prediction Master', description: 'Reach 70% prediction accuracy', icon: '🔮', xpReward: 800, unlocked: false },
  { id: 'stage2_unlock', title: 'Stage 2 Operator', description: 'Advance to Stage 2', icon: '🚀', xpReward: 1000, unlocked: false },
  { id: 'stage3_unlock', title: 'Stage 3 Elite', description: 'Advance to Stage 3', icon: '👑', xpReward: 2000, unlocked: false },
  { id: 'early_graduation', title: 'Early Graduation', description: 'Advance to Stage 2 before Week 6', icon: '🎓', xpReward: 1500, unlocked: false },
  { id: 'level_10', title: 'Ranked Up', description: 'Reach Level 10', icon: '📈', xpReward: 500, unlocked: false },
  { id: 'level_50', title: 'Mid-Boss Energy', description: 'Reach Level 50', icon: '🌟', xpReward: 2000, unlocked: false },
  { id: 'level_100', title: 'Monarch', description: 'Reach Level 100', icon: '💎', xpReward: 5000, unlocked: false },
];
