import { describe, it, expect } from 'vitest';
import { calculateStreaks } from '../streaks';
import { DEFAULT_SETTINGS, createEmptyDailyRecord, getLocalDateString } from '../../services/storage';

describe('Streak Calculation & Recovery Day Logic', () => {
  it('returns encouraging message when no records exist', () => {
    const analysis = calculateStreaks({}, DEFAULT_SETTINGS);
    expect(analysis.overallStreak).toBe(0);
    expect(analysis.friendlyMessage).toBe('Start your baseline today.');
    expect(analysis.canUseRecoveryDay).toBe(true);
  });

  it('calculates continuous streaks correctly and uses respectful non-punishing copy', () => {
    const records: Record<string, any> = {};
    const today = new Date();

    // Create 3 consistent days leading up to today
    for (let i = 0; i < 3; i++) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dStr = getLocalDateString(d);
      const rec = createEmptyDailyRecord(dStr);
      rec.waterMl = 2500;
      rec.proteinGrams = 100;
      rec.steps = 7000;
      rec.walkingMinutes = 30;
      rec.editingBreaks = 3; // 5 habits -> consistent day
      records[dStr] = rec;
    }

    const analysis = calculateStreaks(records, DEFAULT_SETTINGS);
    expect(analysis.overallStreak).toBe(3);
    expect(analysis.friendlyMessage).toBe('3-day consistency.');
  });

  it('supports recovery day to preserve streak without shaming', () => {
    const records: Record<string, any> = {};
    const today = new Date();

    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = getLocalDateString(yesterday);

    const dayBefore = new Date(today);
    dayBefore.setDate(dayBefore.getDate() - 2);
    const dayBeforeStr = getLocalDateString(dayBefore);

    // Day before was consistent
    const recDayBefore = createEmptyDailyRecord(dayBeforeStr);
    recDayBefore.waterMl = 2500;
    recDayBefore.proteinGrams = 100;
    recDayBefore.steps = 7000;
    recDayBefore.walkingMinutes = 30;
    recDayBefore.editingBreaks = 3;
    records[dayBeforeStr] = recDayBefore;

    // Yesterday was an off-day (hectic editing session, missed habits)
    const recYesterday = createEmptyDailyRecord(yesterdayStr);
    records[yesterdayStr] = recYesterday;

    // Without recovery day:
    const withoutRecovery = calculateStreaks(records, DEFAULT_SETTINGS);
    expect(withoutRecovery.overallStreak).toBe(0);
    expect(withoutRecovery.friendlyMessage).toBe('Yesterday was off. Today is a new day.');

    // With recovery day applied to yesterday:
    const withRecovery = calculateStreaks(records, DEFAULT_SETTINGS, [
      { date: yesterdayStr, usedAt: new Date().toISOString() },
    ]);
    expect(withRecovery.overallStreak).toBe(2);
  });
});
