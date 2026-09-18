import { describe, it, expect } from 'vitest';
import { calculateWeekComparison } from '../insights';
import { DEFAULT_SETTINGS, createEmptyDailyRecord, getLocalDateString } from '../../services/storage';

describe('Insights & Self-Competition Analytics', () => {
  it('computes week-over-week deltas accurately comparing user only against themselves', () => {
    const records: Record<string, any> = {};
    const refDate = new Date();

    // 7 days of this week: 8,000 steps, 40 min walking
    for (let i = 0; i < 7; i++) {
      const d = new Date(refDate);
      d.setDate(d.getDate() - i);
      const dStr = getLocalDateString(d);
      const rec = createEmptyDailyRecord(dStr);
      rec.steps = 8000;
      rec.walkingMinutes = 40;
      rec.waterMl = 3000;
      rec.proteinGrams = 110;
      rec.sleepMinutes = 480; // 8h
      rec.editingBreaks = 4;
      records[dStr] = rec;
    }

    // 7 days of last week: 5,000 steps, 20 min walking
    for (let i = 7; i < 14; i++) {
      const d = new Date(refDate);
      d.setDate(d.getDate() - i);
      const dStr = getLocalDateString(d);
      const rec = createEmptyDailyRecord(dStr);
      rec.steps = 5000;
      rec.walkingMinutes = 20;
      rec.waterMl = 2000;
      rec.proteinGrams = 80;
      rec.sleepMinutes = 420; // 7h
      rec.editingBreaks = 2;
      records[dStr] = rec;
    }

    const stats = calculateWeekComparison(records, DEFAULT_SETTINGS, refDate);

    expect(stats.thisWeekAvgSteps).toBe(8000);
    expect(stats.lastWeekAvgSteps).toBe(5000);
    expect(stats.stepsDiff).toBe(3000); // +3,000 avg steps

    expect(stats.thisWeekTotalWalkingMin).toBe(280); // 7 * 40
    expect(stats.lastWeekTotalWalkingMin).toBe(140); // 7 * 20
    expect(stats.walkingDiffMin).toBe(140);

    expect(stats.sleepDiffMin).toBe(60); // +60 min avg sleep
    expect(stats.waterDiffMl).toBe(1000); // +1000 ml avg water
    expect(stats.proteinDiffG).toBe(30); // +30 g avg protein
  });
});
