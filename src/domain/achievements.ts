import type { DailyRecord, UserSettings, UnlockedAchievement } from '../types';

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  category: 'getting_started' | 'streak' | 'hydration' | 'movement' | 'sleep' | 'breaks' | 'consistency';
  icon: string;
  target: number;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first_day',
    title: 'First Day',
    description: 'Complete and record your first day.',
    category: 'getting_started',
    icon: 'Flag',
    target: 1,
  },
  {
    id: 'streak_7',
    title: '7 Days',
    description: 'Seven consecutive tracked days.',
    category: 'streak',
    icon: 'Flame',
    target: 7,
  },
  {
    id: 'hydrated_7',
    title: 'Hydrated',
    description: 'Hit hydration target seven times.',
    category: 'hydration',
    icon: 'Droplets',
    target: 7,
  },
  {
    id: 'moving_100',
    title: 'Moving',
    description: 'Log 100 walking sessions.',
    category: 'movement',
    icon: 'Footprints',
    target: 100,
  },
  {
    id: 'recovered_week',
    title: 'Recovered',
    description: 'Hit sleep target five times in one week.',
    category: 'sleep',
    icon: 'Moon',
    target: 5,
  },
  {
    id: 'first_month',
    title: 'First Month',
    description: 'Thirty days of recorded lifestyle baselines.',
    category: 'consistency',
    icon: 'Calendar',
    target: 30,
  },
  {
    id: 'break_pacer',
    title: 'Posture & Eyes',
    description: 'Log 50 editing movement breaks.',
    category: 'breaks',
    icon: 'Coffee',
    target: 50,
  },
];

export interface MilestoneProgress {
  id: string;
  label: string;
  category: string;
  current: number;
  target: number;
  achieved: boolean;
  unit: string;
}

export function evaluateAchievements(
  records: Record<string, DailyRecord>,
  settings: UserSettings,
  currentUnlocked: UnlockedAchievement[],
  overallStreak: number
): {
  newlyUnlocked: AchievementDef[];
  updatedList: UnlockedAchievement[];
  progressMap: Record<string, { current: number; target: number; percent: number }>;
} {
  const dates = Object.keys(records);
  const totalDays = dates.length;

  let totalWalkSessions = 0;
  let totalHydratedDays = 0;
  let totalBreaks = 0;

  for (const d of dates) {
    const r = records[d];
    if (r.walkingMinutes > 0) totalWalkSessions++;
    if (r.waterMl >= settings.waterTargetMl) totalHydratedDays++;
    totalBreaks += r.editingBreaks;
  }

  // Check past 7 days for recovered_week
  let recentSleepDays = 0;
  const last7Records = Object.values(records)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 7);
  for (const r of last7Records) {
    if (r.sleepMinutes >= settings.sleepTargetMinutes) recentSleepDays++;
  }

  const progressMap: Record<string, { current: number; target: number; percent: number }> = {
    first_day: { current: Math.min(totalDays, 1), target: 1, percent: Math.min(100, totalDays * 100) },
    streak_7: { current: Math.min(overallStreak, 7), target: 7, percent: Math.min(100, Math.round((overallStreak / 7) * 100)) },
    hydrated_7: { current: Math.min(totalHydratedDays, 7), target: 7, percent: Math.min(100, Math.round((totalHydratedDays / 7) * 100)) },
    moving_100: { current: Math.min(totalWalkSessions, 100), target: 100, percent: Math.min(100, totalWalkSessions) },
    recovered_week: { current: Math.min(recentSleepDays, 5), target: 5, percent: Math.min(100, Math.round((recentSleepDays / 5) * 100)) },
    first_month: { current: Math.min(totalDays, 30), target: 30, percent: Math.min(100, Math.round((totalDays / 30) * 100)) },
    break_pacer: { current: Math.min(totalBreaks, 50), target: 50, percent: Math.min(100, Math.round((totalBreaks / 50) * 100)) },
  };

  const unlockedIds = new Set(currentUnlocked.map((u) => u.id));
  const newlyUnlocked: AchievementDef[] = [];
  const nowStr = new Date().toISOString();

  for (const def of ACHIEVEMENTS) {
    if (!unlockedIds.has(def.id)) {
      const p = progressMap[def.id];
      if (p && p.current >= p.target) {
        newlyUnlocked.push(def);
        currentUnlocked.push({ id: def.id, unlockedAt: nowStr });
      }
    }
  }

  return {
    newlyUnlocked,
    updatedList: currentUnlocked,
    progressMap,
  };
}

export function calculateMilestones(
  records: Record<string, DailyRecord>,
  settings: UserSettings
): MilestoneProgress[] {
  const recordList = Object.values(records);
  let walkCount = 0;
  let hydrationDays = 0;
  let sleepDays = 0;
  let mealCount = 0;

  for (const r of recordList) {
    if (r.walkingMinutes > 0) walkCount++;
    if (r.waterMl >= settings.waterTargetMl) hydrationDays++;
    if (r.sleepMinutes >= settings.sleepTargetMinutes) sleepDays++;
    if (r.breakfast) mealCount++;
    if (r.lunch) mealCount++;
    if (r.dinner) mealCount++;
  }

  const milestones = [
    {
      id: 'walks_10',
      label: '10 walks completed',
      category: 'Movement',
      current: walkCount,
      target: 10,
      achieved: walkCount >= 10,
      unit: 'walks',
    },
    {
      id: 'walks_50',
      label: '50 walks completed',
      category: 'Movement',
      current: walkCount,
      target: 50,
      achieved: walkCount >= 50,
      unit: 'walks',
    },
    {
      id: 'walks_100',
      label: '100 walks completed',
      category: 'Movement',
      current: walkCount,
      target: 100,
      achieved: walkCount >= 100,
      unit: 'walks',
    },
    {
      id: 'hydration_10',
      label: '10 hydration target days',
      category: 'Hydration',
      current: hydrationDays,
      target: 10,
      achieved: hydrationDays >= 10,
      unit: 'days',
    },
    {
      id: 'hydration_30',
      label: '30 hydration target days',
      category: 'Hydration',
      current: hydrationDays,
      target: 30,
      achieved: hydrationDays >= 30,
      unit: 'days',
    },
    {
      id: 'sleep_30',
      label: '30 adequate sleep days',
      category: 'Recovery',
      current: sleepDays,
      target: 30,
      achieved: sleepDays >= 30,
      unit: 'days',
    },
    {
      id: 'meals_100',
      label: '100 structured meals logged',
      category: 'Nutrition',
      current: mealCount,
      target: 100,
      achieved: mealCount >= 100,
      unit: 'meals',
    },
  ];

  return milestones;
}
