import type { DailyRecord, UserSettings, HabitCompletionStatus } from '../types';

export function formatShareSummary(
  record: DailyRecord,
  settings: UserSettings,
  completion: HabitCompletionStatus,
  streak: number
): string {
  const dateStr = new Date(record.date + 'T00:00:00').toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  const lines = [
    `RESET — Lifestyle Baseline (${dateStr})`,
    `Progress: ${completion.totalCompleted} / ${completion.totalHabits} habits complete`,
    streak > 0 ? `Consistency: 🔥 ${streak}-day momentum` : null,
    `--------------------------`,
    `💧 Water: ${(record.waterMl / 1000).toFixed(2)} / ${(settings.waterTargetMl / 1000).toFixed(1)} L`,
    `🥩 Protein: ${record.proteinGrams} / ${settings.proteinTargetGrams} g`,
    `🍽️ Meals: ${[record.breakfast && 'Breakfast', record.lunch && 'Lunch', record.dinner && 'Dinner'].filter(Boolean).join(', ') || 'None'}`,
    `🚶 Steps: ${record.steps.toLocaleString()} / ${settings.stepTarget.toLocaleString()}`,
    `⏱️ Walking: ${record.walkingMinutes} / ${settings.walkingTargetMinutes} min`,
    `😴 Sleep: ${Math.floor(record.sleepMinutes / 60)}h ${record.sleepMinutes % 60}m`,
    `☕ Editing Breaks: ${record.editingBreaks} / ${settings.editingBreakTarget}`,
    record.daylight ? `☀️ Got Natural Daylight` : null,
    `--------------------------`,
    `Rebuilding baseline habits step by step.`,
  ].filter(Boolean);

  return lines.join('\n');
}

export async function shareProgress(text: string): Promise<{ shared: boolean; copied: boolean }> {
  if (navigator.share) {
    try {
      await navigator.share({
        title: 'RESET — My Daily Habits',
        text,
      });
      return { shared: true, copied: false };
    } catch {
      // User cancelled or share failed, fallback to clipboard
    }
  }

  if (navigator.clipboard) {
    try {
      await navigator.clipboard.writeText(text);
      return { shared: false, copied: true };
    } catch {
      // Clipboard failed
    }
  }

  return { shared: false, copied: false };
}
