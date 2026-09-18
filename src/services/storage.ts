import type { UserSettings, DailyRecord, GamificationState } from '../types';

export const DEFAULT_SETTINGS: UserSettings = {
  waterTargetMl: 2500,
  proteinTargetGrams: 100,
  stepTarget: 7000,
  walkingTargetMinutes: 30,
  sleepTargetMinutes: 450, // 7.5 hours
  editingBreakTarget: 3,
  gamificationEnabled: true,
  xpEnabled: true,
  streaksEnabled: true,
  challengesEnabled: true,
  achievementNotificationsEnabled: true,
  notificationsEnabled: false,
  breakTimerIntervalMinutes: 45,
  unitSystem: 'metric',
  theme: 'dark',
  onboardingCompleted: false,
};

export const DEFAULT_GAMIFICATION: GamificationState = {
  totalXp: 0,
  currentStreak: 0,
  longestStreak: 0,
  lastTrackedDate: null,
  recoveryDaysAvailable: 1,
  recoveryDaysUsed: [],
  unlockedAchievements: [],
  achievedMilestones: [],
  activeChallenges: [],
};

const STORAGE_KEYS = {
  SETTINGS: 'reset_user_settings_v1',
  RECORDS: 'reset_daily_records_v1',
  GAMIFICATION: 'reset_gamification_state_v1',
};

// Date utilities
export function getLocalDateString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function createEmptyDailyRecord(date: string): DailyRecord {
  return {
    date,
    waterMl: 0,
    proteinGrams: 0,
    breakfast: false,
    lunch: false,
    dinner: false,
    snack: false,
    steps: 0,
    walkingMinutes: 0,
    sleepMinutes: 0,
    sleepQuality: 0,
    daylight: false,
    daylightMinutes: 0,
    editingBreaks: 0,
    energy: 0,
    mood: 0,
    weightKg: null,
    notes: '',
    updatedAt: new Date().toISOString(),
  };
}

export const storage = {
  getSettings(): UserSettings {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      if (!data) return DEFAULT_SETTINGS;
      return { ...DEFAULT_SETTINGS, ...JSON.parse(data) };
    } catch (err) {
      console.error('Failed to load settings from storage, using defaults', err);
      return DEFAULT_SETTINGS;
    }
  },

  saveSettings(settings: UserSettings): void {
    try {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    } catch (err) {
      console.error('Failed to save settings', err);
    }
  },

  getAllRecords(): Record<string, DailyRecord> {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.RECORDS);
      if (!data) return {};
      return JSON.parse(data);
    } catch (err) {
      console.error('Failed to parse records from storage', err);
      return {};
    }
  },

  saveAllRecords(records: Record<string, DailyRecord>): void {
    try {
      localStorage.setItem(STORAGE_KEYS.RECORDS, JSON.stringify(records));
    } catch (err) {
      console.error('Failed to save records', err);
    }
  },

  getDailyRecord(date: string): DailyRecord {
    const all = this.getAllRecords();
    if (all[date]) {
      return all[date];
    }
    const fresh = createEmptyDailyRecord(date);
    return fresh;
  },

  saveDailyRecord(record: DailyRecord): void {
    const all = this.getAllRecords();
    all[record.date] = {
      ...record,
      updatedAt: new Date().toISOString(),
    };
    this.saveAllRecords(all);
  },

  getGamificationState(): GamificationState {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.GAMIFICATION);
      if (!data) return DEFAULT_GAMIFICATION;
      return { ...DEFAULT_GAMIFICATION, ...JSON.parse(data) };
    } catch (err) {
      console.error('Failed to load gamification state, using defaults', err);
      return DEFAULT_GAMIFICATION;
    }
  },

  saveGamificationState(state: GamificationState): void {
    try {
      localStorage.setItem(STORAGE_KEYS.GAMIFICATION, JSON.stringify(state));
    } catch (err) {
      console.error('Failed to save gamification state', err);
    }
  },

  exportDataJson(): string {
    const data = {
      version: 1,
      exportedAt: new Date().toISOString(),
      settings: this.getSettings(),
      records: this.getAllRecords(),
      gamification: this.getGamificationState(),
    };
    return JSON.stringify(data, null, 2);
  },

  importDataJson(jsonString: string): { success: boolean; message: string } {
    try {
      const parsed = JSON.parse(jsonString);
      if (!parsed || typeof parsed !== 'object') {
        return { success: false, message: 'Invalid data format.' };
      }
      if (parsed.settings) {
        this.saveSettings({ ...DEFAULT_SETTINGS, ...parsed.settings });
      }
      if (parsed.records && typeof parsed.records === 'object') {
        this.saveAllRecords(parsed.records);
      }
      if (parsed.gamification) {
        this.saveGamificationState({ ...DEFAULT_GAMIFICATION, ...parsed.gamification });
      }
      return { success: true, message: 'Data imported successfully.' };
    } catch {
      return { success: false, message: 'Failed to import: file is not valid JSON.' };
    }
  },

  resetAll(): void {
    localStorage.removeItem(STORAGE_KEYS.SETTINGS);
    localStorage.removeItem(STORAGE_KEYS.RECORDS);
    localStorage.removeItem(STORAGE_KEYS.GAMIFICATION);
  },

  loadSampleData(): void {
    const now = new Date();
    const records: Record<string, DailyRecord> = {};

    // 14 days of realistic editor history
    const sampleProfiles = [
      { water: 2500, protein: 105, b: true, l: true, d: true, sn: true, steps: 7600, walk: 35, sleep: 480, qual: 4, breaks: 4, light: true, energy: 4, mood: 4, wt: 76.8 },
      { water: 2750, protein: 110, b: true, l: true, d: true, sn: false, steps: 8200, walk: 40, sleep: 450, qual: 4, breaks: 3, light: true, energy: 4, mood: 4, wt: 76.6 },
      { water: 2250, protein: 95, b: true, l: true, d: true, sn: false, steps: 6800, walk: 25, sleep: 440, qual: 3, breaks: 2, light: true, energy: 3, mood: 3, wt: 76.5 },
      { water: 2000, protein: 85, b: false, l: true, d: true, sn: true, steps: 5400, walk: 15, sleep: 410, qual: 3, breaks: 3, light: false, energy: 3, mood: 3, wt: 76.7 },
      { water: 2600, protein: 100, b: true, l: true, d: true, sn: false, steps: 7400, walk: 30, sleep: 460, qual: 4, breaks: 4, light: true, energy: 4, mood: 4, wt: 76.4 },
      { water: 3000, protein: 115, b: true, l: true, d: true, sn: true, steps: 8900, walk: 45, sleep: 490, qual: 5, breaks: 5, light: true, energy: 5, mood: 5, wt: 76.3 },
      { water: 2500, protein: 90, b: true, l: true, d: true, sn: false, steps: 7100, walk: 30, sleep: 450, qual: 4, breaks: 3, light: true, energy: 4, mood: 4, wt: 76.3 },
      // Previous week: slightly lower baseline to show genuine improvement in insights!
      { water: 2250, protein: 80, b: true, l: true, d: true, sn: false, steps: 6200, walk: 20, sleep: 420, qual: 3, breaks: 2, light: true, energy: 3, mood: 3, wt: 76.9 },
      { water: 1750, protein: 75, b: false, l: true, d: true, sn: true, steps: 4900, walk: 10, sleep: 390, qual: 2, breaks: 1, light: false, energy: 2, mood: 3, wt: 77.0 },
      { water: 2500, protein: 95, b: true, l: true, d: true, sn: false, steps: 6900, walk: 30, sleep: 440, qual: 3, breaks: 3, light: true, energy: 3, mood: 4, wt: 76.8 },
      { water: 2000, protein: 85, b: true, l: true, d: true, sn: false, steps: 5800, walk: 20, sleep: 430, qual: 3, breaks: 2, light: true, energy: 3, mood: 3, wt: 76.9 },
      { water: 2250, protein: 90, b: true, l: true, d: true, sn: true, steps: 6500, walk: 25, sleep: 450, qual: 4, breaks: 3, light: true, energy: 4, mood: 4, wt: 76.7 },
      { water: 2500, protein: 100, b: true, l: true, d: true, sn: false, steps: 7300, walk: 35, sleep: 460, qual: 4, breaks: 4, light: true, energy: 4, mood: 4, wt: 76.6 },
      { water: 2000, protein: 80, b: true, l: true, d: true, sn: false, steps: 5900, walk: 15, sleep: 420, qual: 3, breaks: 2, light: false, energy: 3, mood: 3, wt: 76.8 },
    ];

    for (let i = 0; i < 14; i++) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const dateStr = getLocalDateString(d);
      const p = sampleProfiles[i % sampleProfiles.length];

      records[dateStr] = {
        date: dateStr,
        waterMl: p.water,
        proteinGrams: p.protein,
        breakfast: p.b,
        lunch: p.l,
        dinner: p.d,
        snack: p.sn,
        steps: p.steps,
        walkingMinutes: p.walk,
        sleepMinutes: p.sleep,
        sleepQuality: p.qual,
        daylight: p.light,
        daylightMinutes: p.light ? 25 : 0,
        editingBreaks: p.breaks,
        energy: p.energy,
        mood: p.mood,
        weightKg: p.wt,
        notes: i === 0 ? 'Good focus session today. Took regular breaks.' : '',
        updatedAt: d.toISOString(),
      };
    }

    this.saveAllRecords(records);

    // Seed realistic gamification state
    const gamification: GamificationState = {
      totalXp: 1280, // Level 3 Consistent
      currentStreak: 6,
      longestStreak: 8,
      lastTrackedDate: getLocalDateString(now),
      recoveryDaysAvailable: 1,
      recoveryDaysUsed: [],
      unlockedAchievements: [
        { id: 'first_day', unlockedAt: new Date(Date.now() - 13 * 86400000).toISOString() },
        { id: 'streak_7', unlockedAt: new Date(Date.now() - 6 * 86400000).toISOString() },
        { id: 'hydrated_7', unlockedAt: new Date(Date.now() - 4 * 86400000).toISOString() },
      ],
      achievedMilestones: ['10_walks', '10_hydration_days'],
      activeChallenges: [],
    };
    this.saveGamificationState(gamification);

    const settings = this.getSettings();
    settings.onboardingCompleted = true;
    this.saveSettings(settings);
  },
};
