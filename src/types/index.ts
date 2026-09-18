export interface UserSettings {
  waterTargetMl: number;
  proteinTargetGrams: number;
  stepTarget: number;
  walkingTargetMinutes: number;
  sleepTargetMinutes: number;
  editingBreakTarget: number;
  gamificationEnabled: boolean;
  xpEnabled: boolean;
  streaksEnabled: boolean;
  challengesEnabled: boolean;
  achievementNotificationsEnabled: boolean;
  notificationsEnabled: boolean;
  breakTimerIntervalMinutes: number;
  unitSystem: 'metric' | 'imperial';
  theme: 'dark' | 'light' | 'oled';
  onboardingCompleted: boolean;
}

export interface DailyRecord {
  date: string; // YYYY-MM-DD
  waterMl: number;
  proteinGrams: number;
  breakfast: boolean;
  lunch: boolean;
  dinner: boolean;
  snack: boolean;
  steps: number;
  walkingMinutes: number;
  sleepMinutes: number;
  sleepQuality: number; // 1-5, 0 = unrated
  daylight: boolean;
  daylightMinutes: number;
  editingBreaks: number;
  energy: number; // 1-5, 0 = unrated
  mood: number; // 1-5, 0 = unrated
  weightKg: number | null;
  notes: string;
  updatedAt: string;
}

export interface WeeklyChallengeProgress {
  id: string;
  title: string;
  description: string;
  category: 'movement' | 'hydration' | 'consistency' | 'sleep' | 'breaks';
  currentCount: number;
  targetCount: number;
  completed: boolean;
  xpReward: number;
  weekStartDate: string; // Monday of current week
}

export interface UnlockedAchievement {
  id: string;
  unlockedAt: string;
}

export interface GamificationState {
  totalXp: number;
  currentStreak: number;
  longestStreak: number;
  lastTrackedDate: string | null;
  recoveryDaysAvailable: number;
  recoveryDaysUsed: Array<{ date: string; usedAt: string }>;
  unlockedAchievements: UnlockedAchievement[];
  achievedMilestones: string[];
  activeChallenges: WeeklyChallengeProgress[];
}

export interface LevelInfo {
  level: number;
  title: string;
  minXp: number;
  maxXp: number;
  progressPercent: number;
}

export interface HabitCompletionStatus {
  waterDone: boolean;
  proteinDone: boolean;
  mealsDone: boolean;
  stepsDone: boolean;
  walkingDone: boolean;
  sleepDone: boolean;
  breaksDone: boolean;
  daylightDone: boolean;
  totalCompleted: number;
  totalHabits: number;
  isConsistentDay: boolean; // >= 5 of 8 core habits completed
}

export interface WeekComparisonStats {
  thisWeekAvgSteps: number;
  lastWeekAvgSteps: number;
  stepsDiff: number;

  thisWeekAvgSleepMin: number;
  lastWeekAvgSleepMin: number;
  sleepDiffMin: number;

  thisWeekAvgWaterMl: number;
  lastWeekAvgWaterMl: number;
  waterDiffMl: number;

  thisWeekAvgProteinG: number;
  lastWeekAvgProteinG: number;
  proteinDiffG: number;

  thisWeekTotalWalkingMin: number;
  lastWeekTotalWalkingMin: number;
  walkingDiffMin: number;

  thisWeekConsistentDays: number;
  lastWeekConsistentDays: number;

  thisWeekTotalBreaks: number;
  lastWeekTotalBreaks: number;
}
