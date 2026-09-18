import type { DailyRecord, UserSettings, WeeklyChallengeProgress } from '../types';
import { evaluateHabitCompletion } from './gamification';
import { getLocalDateString } from '../services/storage';

export function getMondayOfCurrentWeek(d: Date = new Date()): Date {
  const date = new Date(d);
  const day = date.getDay();
  // day 0 is Sunday, so if Sunday, diff is -6, else 1 - day
  const diff = date.getDate() - day + (day === 0 ? -6 : 1);
  date.setDate(diff);
  date.setHours(0, 0, 0, 0);
  return date;
}

export const CHALLENGE_TEMPLATES = [
  {
    id: 'foundation_walk',
    title: 'Foundation Week',
    description: 'Walk target minutes on 5 days this week.',
    category: 'movement' as const,
    targetCount: 5,
    xpReward: 100,
  },
  {
    id: 'hydration_focus',
    title: 'Hydration Week',
    description: 'Hit your daily water target on 5 days.',
    category: 'hydration' as const,
    targetCount: 5,
    xpReward: 100,
  },
  {
    id: 'consistency_streak',
    title: 'Consistency Week',
    description: 'Complete at least 6 core habits on 5 days.',
    category: 'consistency' as const,
    targetCount: 5,
    xpReward: 100,
  },
  {
    id: 'adequate_sleep',
    title: 'Recovery Week',
    description: 'Reach your sleep target on 4 days.',
    category: 'sleep' as const,
    targetCount: 4,
    xpReward: 100,
  },
  {
    id: 'editor_pacing',
    title: 'Editor Pacing Week',
    description: 'Take at least 3 editing breaks on 5 days.',
    category: 'breaks' as const,
    targetCount: 5,
    xpReward: 100,
  },
];

export function getWeeklyChallenges(
  records: Record<string, DailyRecord>,
  settings: UserSettings,
  now: Date = new Date()
): WeeklyChallengeProgress[] {
  const monday = getMondayOfCurrentWeek(now);
  const mondayStr = getLocalDateString(monday);

  // Pick 2 challenges deterministically based on week number
  const weekNum = Math.floor(monday.getTime() / (7 * 86400000));
  const idx1 = Math.abs(weekNum) % CHALLENGE_TEMPLATES.length;
  const idx2 = (idx1 + 2) % CHALLENGE_TEMPLATES.length;
  const selectedTemplates = [CHALLENGE_TEMPLATES[idx1], CHALLENGE_TEMPLATES[idx2]];

  // Gather records for Monday through Sunday of this week
  const weekRecords: DailyRecord[] = [];
  for (let i = 0; i < 7; i++) {
    const day = new Date(monday);
    day.setDate(day.getDate() + i);
    const dayStr = getLocalDateString(day);
    if (records[dayStr]) {
      weekRecords.push(records[dayStr]);
    }
  }

  return selectedTemplates.map((template) => {
    let currentCount = 0;

    for (const rec of weekRecords) {
      if (template.id === 'foundation_walk') {
        if (rec.walkingMinutes >= settings.walkingTargetMinutes) currentCount++;
      } else if (template.id === 'hydration_focus') {
        if (rec.waterMl >= settings.waterTargetMl) currentCount++;
      } else if (template.id === 'consistency_streak') {
        const evalResult = evaluateHabitCompletion(rec, settings);
        if (evalResult.totalCompleted >= 6) currentCount++;
      } else if (template.id === 'adequate_sleep') {
        if (rec.sleepMinutes >= settings.sleepTargetMinutes) currentCount++;
      } else if (template.id === 'editor_pacing') {
        if (rec.editingBreaks >= settings.editingBreakTarget) currentCount++;
      }
    }

    const completed = currentCount >= template.targetCount;

    return {
      id: template.id,
      title: template.title,
      description: template.description,
      category: template.category,
      currentCount: Math.min(currentCount, template.targetCount),
      targetCount: template.targetCount,
      completed,
      xpReward: template.xpReward,
      weekStartDate: mondayStr,
    };
  });
}
