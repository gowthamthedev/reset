import { describe, it, expect } from 'vitest';
import { calculateLevel, evaluateHabitCompletion } from '../gamification';
import { DEFAULT_SETTINGS, createEmptyDailyRecord } from '../../services/storage';

describe('Gamification & Level Logic', () => {
  it('correctly maps XP to the 5 consistency levels', () => {
    // Level 1: Restart (0-499)
    expect(calculateLevel(0).level).toBe(1);
    expect(calculateLevel(0).title).toBe('Restart');
    expect(calculateLevel(499).level).toBe(1);

    // Level 2: Building (500-999)
    expect(calculateLevel(500).level).toBe(2);
    expect(calculateLevel(500).title).toBe('Building');

    // Level 3: Consistent (1000-1499)
    expect(calculateLevel(1000).level).toBe(3);
    expect(calculateLevel(1000).title).toBe('Consistent');

    // Level 4: Foundation (1500-2499)
    expect(calculateLevel(1500).level).toBe(4);
    expect(calculateLevel(1500).title).toBe('Foundation');

    // Level 5: Locked In (2500+)
    expect(calculateLevel(2500).level).toBe(5);
    expect(calculateLevel(2500).title).toBe('Locked In');
    expect(calculateLevel(5000).level).toBe(5);
  });

  it('evaluates habit completion and consistent day threshold', () => {
    const record = createEmptyDailyRecord('2026-09-18');
    const settings = DEFAULT_SETTINGS;

    // Initially 0 of 8 complete
    const initial = evaluateHabitCompletion(record, settings);
    expect(initial.totalCompleted).toBe(0);
    expect(initial.totalHabits).toBe(8);
    expect(initial.isConsistentDay).toBe(false);

    // Complete 4 habits (below 5 threshold)
    record.waterMl = 2500;
    record.proteinGrams = 100;
    record.steps = 7000;
    record.walkingMinutes = 30;
    const partial = evaluateHabitCompletion(record, settings);
    expect(partial.totalCompleted).toBe(4);
    expect(partial.isConsistentDay).toBe(false);

    // Complete 5th habit (Editing breaks: 3) -> Reaches consistent day!
    record.editingBreaks = 3;
    const consistent = evaluateHabitCompletion(record, settings);
    expect(consistent.totalCompleted).toBe(5);
    expect(consistent.isConsistentDay).toBe(true);

    // Complete all 8
    record.breakfast = true;
    record.lunch = true;
    record.dinner = true;
    record.sleepMinutes = 450;
    record.daylight = true;
    const all = evaluateHabitCompletion(record, settings);
    expect(all.totalCompleted).toBe(8);
    expect(all.isConsistentDay).toBe(true);
  });
});
