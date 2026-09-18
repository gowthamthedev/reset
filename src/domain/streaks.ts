import type { DailyRecord, UserSettings } from '../types';
import { evaluateHabitCompletion } from './gamification';
import { getLocalDateString } from '../services/storage';

export interface StreakAnalysis {
  overallStreak: number;
  longestStreak: number;
  movementStreak: number;
  hydrationStreak: number;
  sleepStreak: number;
  missedYesterday: boolean;
  canUseRecoveryDay: boolean;
  friendlyMessage: string;
}

export function calculateStreaks(
  records: Record<string, DailyRecord>,
  settings: UserSettings,
  recoveryDaysUsed: Array<{ date: string; usedAt: string }> = []
): StreakAnalysis {
  const dates = Object.keys(records).sort(); // ascending
  if (dates.length === 0) {
    return {
      overallStreak: 0,
      longestStreak: 0,
      movementStreak: 0,
      hydrationStreak: 0,
      sleepStreak: 0,
      missedYesterday: false,
      canUseRecoveryDay: true,
      friendlyMessage: 'Start your baseline today.',
    };
  }

  const todayStr = getLocalDateString(new Date());
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = getLocalDateString(yesterday);

  // Check if recovery day used in last 7 days
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const sevenDaysAgoStr = getLocalDateString(sevenDaysAgo);

  const usedRecently = recoveryDaysUsed.some((r) => r.date >= sevenDaysAgoStr);
  const canUseRecoveryDay = !usedRecently;

  // Let's compute continuous streak ending today or yesterday
  let currentStreak = 0;
  let longestStreak = 0;
  let tempStreak = 0;

  // Check yesterday's status
  const yesterdayRec = records[yesterdayStr];
  const yesterdayEval = yesterdayRec ? evaluateHabitCompletion(yesterdayRec, settings) : null;
  const yesterdayWasConsistent =
    (yesterdayEval && yesterdayEval.isConsistentDay) ||
    recoveryDaysUsed.some((r) => r.date === yesterdayStr);

  const todayRec = records[todayStr];
  const todayEval = todayRec ? evaluateHabitCompletion(todayRec, settings) : null;
  const todayIsConsistent = todayEval && todayEval.isConsistentDay;

  // Walk backwards from today or yesterday
  let checkDate = new Date();
  // If today is not yet consistent, start counting from yesterday
  if (!todayIsConsistent) {
    checkDate.setDate(checkDate.getDate() - 1);
  }

  let streakActive = true;
  while (streakActive) {
    const dStr = getLocalDateString(checkDate);
    const rec = records[dStr];
    const isRecovery = recoveryDaysUsed.some((r) => r.date === dStr);

    if (rec) {
      const evaluation = evaluateHabitCompletion(rec, settings);
      if (evaluation.isConsistentDay || isRecovery) {
        currentStreak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        streakActive = false;
      }
    } else if (isRecovery) {
      currentStreak++;
      checkDate.setDate(checkDate.getDate() - 1);
    } else {
      streakActive = false;
    }
  }

  // Calculate longest historical streak
  let prevDateNum: number | null = null;
  tempStreak = 0;
  for (const dStr of dates) {
    const rec = records[dStr];
    const isRecovery = recoveryDaysUsed.some((r) => r.date === dStr);
    const evalResult = evaluateHabitCompletion(rec, settings);
    const dateObj = new Date(dStr);
    const dateNum = Math.floor(dateObj.getTime() / 86400000);

    if (evalResult.isConsistentDay || isRecovery) {
      if (prevDateNum !== null && dateNum === prevDateNum + 1) {
        tempStreak++;
      } else {
        tempStreak = 1;
      }
      prevDateNum = dateNum;
      if (tempStreak > longestStreak) {
        longestStreak = tempStreak;
      }
    } else {
      tempStreak = 0;
      prevDateNum = null;
    }
  }

  if (currentStreak > longestStreak) {
    longestStreak = currentStreak;
  }

  // Secondary streaks (last N consecutive days)
  let movementStreak = 0;
  let hydrationStreak = 0;
  let sleepStreak = 0;

  // Movement streak
  let moveDate = new Date();
  if (todayRec && (todayRec.steps >= settings.stepTarget || todayRec.walkingMinutes >= settings.walkingTargetMinutes)) {
    // today counts
  } else {
    moveDate.setDate(moveDate.getDate() - 1);
  }
  while (true) {
    const dStr = getLocalDateString(moveDate);
    const r = records[dStr];
    if (r && (r.steps >= settings.stepTarget || r.walkingMinutes >= settings.walkingTargetMinutes)) {
      movementStreak++;
      moveDate.setDate(moveDate.getDate() - 1);
    } else {
      break;
    }
  }

  // Hydration streak
  let hydroDate = new Date();
  if (todayRec && todayRec.waterMl >= settings.waterTargetMl) {
    // today counts
  } else {
    hydroDate.setDate(hydroDate.getDate() - 1);
  }
  while (true) {
    const dStr = getLocalDateString(hydroDate);
    const r = records[dStr];
    if (r && r.waterMl >= settings.waterTargetMl) {
      hydrationStreak++;
      hydroDate.setDate(hydroDate.getDate() - 1);
    } else {
      break;
    }
  }

  // Sleep streak
  let sleepDate = new Date();
  if (todayRec && todayRec.sleepMinutes >= settings.sleepTargetMinutes) {
    // today counts
  } else {
    sleepDate.setDate(sleepDate.getDate() - 1);
  }
  while (true) {
    const dStr = getLocalDateString(sleepDate);
    const r = records[dStr];
    if (r && r.sleepMinutes >= settings.sleepTargetMinutes) {
      sleepStreak++;
      sleepDate.setDate(sleepDate.getDate() - 1);
    } else {
      break;
    }
  }

  // Helpful non-shaming message
  let friendlyMessage = 'Keep the momentum.';
  const missedYesterday = !yesterdayWasConsistent && Boolean(records[yesterdayStr]);

  if (currentStreak === 0) {
    if (missedYesterday) {
      friendlyMessage = 'Yesterday was off. Today is a new day.';
    } else {
      friendlyMessage = 'Build your baseline step by step.';
    }
  } else if (currentStreak === 1) {
    friendlyMessage = 'Day 1 complete. Foundation started.';
  } else {
    friendlyMessage = `${currentStreak}-day consistency.`;
  }

  return {
    overallStreak: currentStreak,
    longestStreak,
    movementStreak,
    hydrationStreak,
    sleepStreak,
    missedYesterday,
    canUseRecoveryDay,
    friendlyMessage,
  };
}
