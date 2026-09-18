import type { DailyRecord, UserSettings, HabitCompletionStatus, LevelInfo } from '../types';

export const LEVELS: Array<{ level: number; title: string; minXp: number; maxXp: number }> = [
  { level: 1, title: 'Restart', minXp: 0, maxXp: 499 },
  { level: 2, title: 'Building', minXp: 500, maxXp: 999 },
  { level: 3, title: 'Consistent', minXp: 1000, maxXp: 1499 },
  { level: 4, title: 'Foundation', minXp: 1500, maxXp: 2499 },
  { level: 5, title: 'Locked In', minXp: 2500, maxXp: 999999 },
];

export function calculateLevel(totalXp: number): LevelInfo {
  const currentLevelObj =
    LEVELS.slice().reverse().find((l) => totalXp >= l.minXp) || LEVELS[0];

  const range = currentLevelObj.maxXp - currentLevelObj.minXp;
  const progressWithinLevel = Math.max(0, totalXp - currentLevelObj.minXp);
  const progressPercent =
    currentLevelObj.level === 5
      ? 100
      : Math.min(100, Math.round((progressWithinLevel / range) * 100));

  return {
    level: currentLevelObj.level,
    title: currentLevelObj.title,
    minXp: currentLevelObj.minXp,
    maxXp: currentLevelObj.maxXp,
    progressPercent,
  };
}

export function evaluateHabitCompletion(
  record: DailyRecord,
  settings: UserSettings
): HabitCompletionStatus {
  const waterDone = record.waterMl >= settings.waterTargetMl;
  const proteinDone = record.proteinGrams >= settings.proteinTargetGrams;
  // All three standard meals recorded
  const mealsDone = record.breakfast && record.lunch && record.dinner;
  const stepsDone = record.steps >= settings.stepTarget;
  const walkingDone = record.walkingMinutes >= settings.walkingTargetMinutes;
  const sleepDone = record.sleepMinutes >= settings.sleepTargetMinutes;
  const breaksDone = record.editingBreaks >= settings.editingBreakTarget;
  const daylightDone = record.daylight;

  const habits = [
    waterDone,
    proteinDone,
    mealsDone,
    stepsDone,
    walkingDone,
    sleepDone,
    breaksDone,
    daylightDone,
  ];

  const totalCompleted = habits.filter(Boolean).length;
  const totalHabits = habits.length; // 8
  // 5 or more completed counts as a consistent day
  const isConsistentDay = totalCompleted >= 5;

  return {
    waterDone,
    proteinDone,
    mealsDone,
    stepsDone,
    walkingDone,
    sleepDone,
    breaksDone,
    daylightDone,
    totalCompleted,
    totalHabits,
    isConsistentDay,
  };
}

export const XP_VALUES = {
  HABIT_INCREMENT: 10,
  TARGET_COMPLETED: 25,
  CHALLENGE_COMPLETED: 100,
};
