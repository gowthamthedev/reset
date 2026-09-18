import type { DailyRecord, UserSettings, WeekComparisonStats } from '../types';
import { getLocalDateString } from '../services/storage';
import { evaluateHabitCompletion } from './gamification';

export function calculateWeekComparison(
  records: Record<string, DailyRecord>,
  settings: UserSettings,
  referenceDate: Date = new Date()
): WeekComparisonStats {
  const thisWeekRecords: DailyRecord[] = [];
  const lastWeekRecords: DailyRecord[] = [];

  // 7 days ending today (this week window)
  for (let i = 0; i < 7; i++) {
    const d = new Date(referenceDate);
    d.setDate(d.getDate() - i);
    const dStr = getLocalDateString(d);
    if (records[dStr]) {
      thisWeekRecords.push(records[dStr]);
    }
  }

  // previous 7 days (last week window: day 7 to 13)
  for (let i = 7; i < 14; i++) {
    const d = new Date(referenceDate);
    d.setDate(d.getDate() - i);
    const dStr = getLocalDateString(d);
    if (records[dStr]) {
      lastWeekRecords.push(records[dStr]);
    }
  }

  const calcAvg = (recs: DailyRecord[], getter: (r: DailyRecord) => number) => {
    if (recs.length === 0) return 0;
    const sum = recs.reduce((acc, curr) => acc + getter(curr), 0);
    return Math.round(sum / 7); // average per day over 7-day period
  };

  const calcTotal = (recs: DailyRecord[], getter: (r: DailyRecord) => number) => {
    return recs.reduce((acc, curr) => acc + getter(curr), 0);
  };

  const countConsistent = (recs: DailyRecord[]) => {
    return recs.filter((r) => evaluateHabitCompletion(r, settings).isConsistentDay).length;
  };

  const thisWeekAvgSteps = calcAvg(thisWeekRecords, (r) => r.steps);
  const lastWeekAvgSteps = calcAvg(lastWeekRecords, (r) => r.steps);

  const thisWeekAvgSleepMin = calcAvg(thisWeekRecords, (r) => r.sleepMinutes);
  const lastWeekAvgSleepMin = calcAvg(lastWeekRecords, (r) => r.sleepMinutes);

  const thisWeekAvgWaterMl = calcAvg(thisWeekRecords, (r) => r.waterMl);
  const lastWeekAvgWaterMl = calcAvg(lastWeekRecords, (r) => r.waterMl);

  const thisWeekAvgProteinG = calcAvg(thisWeekRecords, (r) => r.proteinGrams);
  const lastWeekAvgProteinG = calcAvg(lastWeekRecords, (r) => r.proteinGrams);

  const thisWeekTotalWalkingMin = calcTotal(thisWeekRecords, (r) => r.walkingMinutes);
  const lastWeekTotalWalkingMin = calcTotal(lastWeekRecords, (r) => r.walkingMinutes);

  const thisWeekTotalBreaks = calcTotal(thisWeekRecords, (r) => r.editingBreaks);
  const lastWeekTotalBreaks = calcTotal(lastWeekRecords, (r) => r.editingBreaks);

  return {
    thisWeekAvgSteps,
    lastWeekAvgSteps,
    stepsDiff: thisWeekAvgSteps - lastWeekAvgSteps,

    thisWeekAvgSleepMin,
    lastWeekAvgSleepMin,
    sleepDiffMin: thisWeekAvgSleepMin - lastWeekAvgSleepMin,

    thisWeekAvgWaterMl,
    lastWeekAvgWaterMl,
    waterDiffMl: thisWeekAvgWaterMl - lastWeekAvgWaterMl,

    thisWeekAvgProteinG,
    lastWeekAvgProteinG,
    proteinDiffG: thisWeekAvgProteinG - lastWeekAvgProteinG,

    thisWeekTotalWalkingMin,
    lastWeekTotalWalkingMin,
    walkingDiffMin: thisWeekTotalWalkingMin - lastWeekTotalWalkingMin,

    thisWeekConsistentDays: countConsistent(thisWeekRecords),
    lastWeekConsistentDays: countConsistent(lastWeekRecords),

    thisWeekTotalBreaks,
    lastWeekTotalBreaks,
  };
}

export interface DayTrendPoint {
  date: string;
  dayLabel: string; // e.g. "Mon", "Tue"
  steps: number;
  waterMl: number;
  proteinG: number;
  sleepMin: number;
  walkingMin: number;
  breaks: number;
  completedHabits: number;
}

export function getLastNDaysTrend(
  records: Record<string, DailyRecord>,
  settings: UserSettings,
  days: number = 7
): DayTrendPoint[] {
  const points: DayTrendPoint[] = [];
  const now = new Date();

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const dStr = getLocalDateString(d);
    const rec = records[dStr];
    const dayLabel = d.toLocaleDateString('en-US', { weekday: 'short' });

    if (rec) {
      const evaluation = evaluateHabitCompletion(rec, settings);
      points.push({
        date: dStr,
        dayLabel,
        steps: rec.steps,
        waterMl: rec.waterMl,
        proteinG: rec.proteinGrams,
        sleepMin: rec.sleepMinutes,
        walkingMin: rec.walkingMinutes,
        breaks: rec.editingBreaks,
        completedHabits: evaluation.totalCompleted,
      });
    } else {
      points.push({
        date: dStr,
        dayLabel,
        steps: 0,
        waterMl: 0,
        proteinG: 0,
        sleepMin: 0,
        walkingMin: 0,
        breaks: 0,
        completedHabits: 0,
      });
    }
  }

  return points;
}
