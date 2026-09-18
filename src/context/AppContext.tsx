import React, { createContext, useState, useEffect, useCallback, useMemo } from 'react';
import confetti from 'canvas-confetti';
import type {
  UserSettings,
  DailyRecord,
  GamificationState,
  HabitCompletionStatus,
  LevelInfo,
  WeeklyChallengeProgress,
  WeekComparisonStats,
} from '../types';
import {
  storage,
  DEFAULT_SETTINGS,
  DEFAULT_GAMIFICATION,
  getLocalDateString,
  createEmptyDailyRecord,
} from '../services/storage';
import { calculateLevel, evaluateHabitCompletion, XP_VALUES } from '../domain/gamification';
import { calculateStreaks } from '../domain/streaks';
import type { StreakAnalysis } from '../domain/streaks';
import { getWeeklyChallenges } from '../domain/challenges';
import { evaluateAchievements, calculateMilestones } from '../domain/achievements';
import type { MilestoneProgress } from '../domain/achievements';
import { calculateWeekComparison } from '../domain/insights';

export type TabType = 'home' | 'history' | 'insights' | 'profile' | 'settings';

interface ToastState {
  id: number;
  message: string;
  type: 'info' | 'success' | 'xp' | 'milestone';
}

interface BreakTimerState {
  isActive: boolean;
  secondsRemaining: number;
  mode: 'focus' | 'break';
  totalDurationSeconds: number;
}

interface AppContextType {
  settings: UserSettings;
  updateSettings: (partial: Partial<UserSettings>) => void;
  allRecords: Record<string, DailyRecord>;
  todayDate: string;
  todayRecord: DailyRecord;
  updateTodayRecord: (partial: Partial<DailyRecord>) => void;
  selectedDate: string;
  setSelectedDate: (date: string) => void;
  selectedRecord: DailyRecord;
  updateRecord: (date: string, partial: Partial<DailyRecord>) => void;
  gamification: GamificationState;
  levelInfo: LevelInfo;
  streaks: StreakAnalysis;
  weeklyChallenges: WeeklyChallengeProgress[];
  milestones: MilestoneProgress[];
  weekStats: WeekComparisonStats;
  todayCompletion: HabitCompletionStatus;
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  toast: ToastState | null;
  showToast: (message: string, type?: ToastState['type']) => void;
  applyRecoveryDay: (targetDate?: string) => boolean;
  loadSampleHistory: () => void;
  resetAllData: () => void;
  exportData: () => string;
  importData: (json: string) => { success: boolean; message: string };
  breakTimer: BreakTimerState;
  toggleBreakTimer: () => void;
  resetBreakTimer: (minutes?: number) => void;
  triggerBreakLog: () => void;
}

const AppContext = createContext<AppContextType | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettingsState] = useState<UserSettings>(() => storage.getSettings());
  const [allRecords, setAllRecords] = useState<Record<string, DailyRecord>>(() => storage.getAllRecords());
  const [gamification, setGamification] = useState<GamificationState>(() => storage.getGamificationState());
  const [todayDate, setTodayDate] = useState<string>(() => getLocalDateString(new Date()));
  const [selectedDate, setSelectedDate] = useState<string>(() => getLocalDateString(new Date()));
  const [activeTab, setActiveTab] = useState<TabType>('home');
  const [toast, setToast] = useState<ToastState | null>(null);

  // Break Timer State for Video Editors (Focus session e.g. 45 min, then 5 min break)
  const [breakTimer, setBreakTimer] = useState<BreakTimerState>({
    isActive: false,
    secondsRemaining: (settings.breakTimerIntervalMinutes || 45) * 60,
    mode: 'focus',
    totalDurationSeconds: (settings.breakTimerIntervalMinutes || 45) * 60,
  });

  // Keep todayDate synchronized with midnight rollover
  useEffect(() => {
    const timer = setInterval(() => {
      const current = getLocalDateString(new Date());
      if (current !== todayDate) {
        setTodayDate(current);
      }
    }, 30000);
    return () => clearInterval(timer);
  }, [todayDate]);

  const showToast = useCallback((message: string, type: ToastState['type'] = 'info') => {
    const id = Date.now();
    setToast({ id, message, type });
    setTimeout(() => {
      setToast((curr) => (curr?.id === id ? null : curr));
    }, 3000);
  }, []);

  // Break timer countdown tick
  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null;
    if (breakTimer.isActive) {
      interval = setInterval(() => {
        setBreakTimer((prev) => {
          if (prev.secondsRemaining > 1) {
            return {
              ...prev,
              secondsRemaining: prev.secondsRemaining - 1,
            };
          }

          // Timer finished
          if (prev.mode === 'focus') {
            showToast('Focus session complete. Time for a movement break!', 'info');
            return {
              isActive: true,
              secondsRemaining: 5 * 60,
              mode: 'break',
              totalDurationSeconds: 5 * 60,
            };
          } else {
            showToast('Break finished. Ready for the next edit sprint.', 'success');
            const focusSecs = (settings.breakTimerIntervalMinutes || 45) * 60;
            return {
              isActive: false,
              secondsRemaining: focusSecs,
              mode: 'focus',
              totalDurationSeconds: focusSecs,
            };
          }
        });
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [breakTimer.isActive, settings.breakTimerIntervalMinutes, showToast]);

  const updateSettings = useCallback((partial: Partial<UserSettings>) => {
    setSettingsState((prev) => {
      const updated = { ...prev, ...partial };
      storage.saveSettings(updated);
      return updated;
    });
  }, []);

  const todayRecord = useMemo(() => {
    return allRecords[todayDate] || createEmptyDailyRecord(todayDate);
  }, [allRecords, todayDate]);

  const selectedRecord = useMemo(() => {
    return allRecords[selectedDate] || createEmptyDailyRecord(selectedDate);
  }, [allRecords, selectedDate]);

  const todayCompletion = useMemo(() => {
    return evaluateHabitCompletion(todayRecord, settings);
  }, [todayRecord, settings]);

  const streaks = useMemo(() => {
    return calculateStreaks(allRecords, settings, gamification.recoveryDaysUsed);
  }, [allRecords, settings, gamification.recoveryDaysUsed]);

  const levelInfo = useMemo(() => {
    return calculateLevel(gamification.totalXp);
  }, [gamification.totalXp]);

  const weeklyChallenges = useMemo(() => {
    return getWeeklyChallenges(allRecords, settings);
  }, [allRecords, settings]);

  const milestones = useMemo(() => {
    return calculateMilestones(allRecords, settings);
  }, [allRecords, settings]);

  const weekStats = useMemo(() => {
    return calculateWeekComparison(allRecords, settings);
  }, [allRecords, settings]);

  // Update records and award XP / check achievements
  const updateRecord = useCallback(
    (date: string, partial: Partial<DailyRecord>) => {
      setAllRecords((prev) => {
        const existing = prev[date] || createEmptyDailyRecord(date);
        const oldEval = evaluateHabitCompletion(existing, settings);

        const updatedRecord: DailyRecord = {
          ...existing,
          ...partial,
          updatedAt: new Date().toISOString(),
        };

        const updatedAll = {
          ...prev,
          [date]: updatedRecord,
        };

        storage.saveDailyRecord(updatedRecord);

        // Evaluate XP updates if gamification is enabled
        if (settings.gamificationEnabled && settings.xpEnabled) {
          const newEval = evaluateHabitCompletion(updatedRecord, settings);
          let xpEarned = 0;

          // Habit completion checks (awarded once per day when crossing target)
          if (!oldEval.waterDone && newEval.waterDone) xpEarned += XP_VALUES.TARGET_COMPLETED;
          if (!oldEval.proteinDone && newEval.proteinDone) xpEarned += XP_VALUES.TARGET_COMPLETED;
          if (!oldEval.mealsDone && newEval.mealsDone) xpEarned += XP_VALUES.TARGET_COMPLETED;
          if (!oldEval.stepsDone && newEval.stepsDone) xpEarned += XP_VALUES.TARGET_COMPLETED;
          if (!oldEval.walkingDone && newEval.walkingDone) xpEarned += XP_VALUES.TARGET_COMPLETED;
          if (!oldEval.sleepDone && newEval.sleepDone) xpEarned += XP_VALUES.TARGET_COMPLETED;
          if (!oldEval.breaksDone && newEval.breaksDone) xpEarned += XP_VALUES.TARGET_COMPLETED;
          if (!oldEval.daylightDone && newEval.daylightDone) xpEarned += XP_VALUES.HABIT_INCREMENT;

          // If general habit was incremented but target not reached
          if (
            xpEarned === 0 &&
            (updatedRecord.waterMl > existing.waterMl ||
              updatedRecord.proteinGrams > existing.proteinGrams ||
              updatedRecord.walkingMinutes > existing.walkingMinutes ||
              updatedRecord.editingBreaks > existing.editingBreaks)
          ) {
            xpEarned = XP_VALUES.HABIT_INCREMENT;
          }

          if (xpEarned > 0) {
            setGamification((prevGam) => {
              const prevLevel = calculateLevel(prevGam.totalXp).level;
              const newTotalXp = prevGam.totalXp + xpEarned;
              const newLevel = calculateLevel(newTotalXp).level;

              if (newLevel > prevLevel) {
                // Subtle celebratory visual
                confetti({
                  particleCount: 40,
                  spread: 60,
                  origin: { y: 0.8 },
                  colors: ['#10b981', '#06b6d4', '#f59e0b'],
                });
                showToast(`Level ${newLevel} Reached: ${calculateLevel(newTotalXp).title}!`, 'milestone');
              }

              // Check achievements
              const currentStreaks = calculateStreaks(updatedAll, settings, prevGam.recoveryDaysUsed);
              const { newlyUnlocked, updatedList } = evaluateAchievements(
                updatedAll,
                settings,
                prevGam.unlockedAchievements,
                currentStreaks.overallStreak
              );

              if (settings.achievementNotificationsEnabled && newlyUnlocked.length > 0) {
                newlyUnlocked.forEach((ach) => {
                  showToast(`Achievement Unlocked: ${ach.title}`, 'milestone');
                });
              }

              const newGam: GamificationState = {
                ...prevGam,
                totalXp: newTotalXp,
                unlockedAchievements: updatedList,
                lastTrackedDate: date,
              };
              storage.saveGamificationState(newGam);
              return newGam;
            });
          }
        }

        return updatedAll;
      });
    },
    [settings, showToast]
  );

  const updateTodayRecord = useCallback(
    (partial: Partial<DailyRecord>) => {
      updateRecord(todayDate, partial);
    },
    [todayDate, updateRecord]
  );

  const applyRecoveryDay = useCallback(
    (targetDate?: string) => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const dateToApply = targetDate || getLocalDateString(yesterday);

      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      const sevenDaysAgoStr = getLocalDateString(sevenDaysAgo);

      if (gamification.recoveryDaysUsed.some((r) => r.date >= sevenDaysAgoStr)) {
        showToast('One recovery day is allowed per 7-day period.', 'info');
        return false;
      }

      setGamification((prev) => {
        const updated = {
          ...prev,
          recoveryDaysUsed: [...prev.recoveryDaysUsed, { date: dateToApply, usedAt: new Date().toISOString() }],
          recoveryDaysAvailable: 0,
        };
        storage.saveGamificationState(updated);
        return updated;
      });

      showToast('Recovery day applied. Momentum preserved.', 'success');
      return true;
    },
    [gamification.recoveryDaysUsed, showToast]
  );

  const toggleBreakTimer = useCallback(() => {
    setBreakTimer((prev) => ({
      ...prev,
      isActive: !prev.isActive,
    }));
  }, []);

  const resetBreakTimer = useCallback((minutes?: number) => {
    const mins = minutes || settings.breakTimerIntervalMinutes || 45;
    setBreakTimer({
      isActive: false,
      secondsRemaining: mins * 60,
      mode: 'focus',
      totalDurationSeconds: mins * 60,
    });
  }, [settings.breakTimerIntervalMinutes]);

  const triggerBreakLog = useCallback(() => {
    const currentBreaks = todayRecord.editingBreaks || 0;
    updateTodayRecord({ editingBreaks: currentBreaks + 1 });
    showToast('+1 Editing Break logged. Great posture reset!', 'success');
  }, [todayRecord.editingBreaks, updateTodayRecord, showToast]);

  const loadSampleHistory = useCallback(() => {
    storage.loadSampleData();
    setSettingsState(storage.getSettings());
    setAllRecords(storage.getAllRecords());
    setGamification(storage.getGamificationState());
    showToast('Loaded 14 days of realistic editor history.', 'success');
  }, [showToast]);

  const resetAllData = useCallback(() => {
    storage.resetAll();
    setSettingsState(DEFAULT_SETTINGS);
    setAllRecords({});
    setGamification(DEFAULT_GAMIFICATION);
    showToast('All app data has been reset.', 'info');
  }, [showToast]);

  const exportData = useCallback(() => {
    return storage.exportDataJson();
  }, []);

  const importData = useCallback(
    (json: string) => {
      const res = storage.importDataJson(json);
      if (res.success) {
        setSettingsState(storage.getSettings());
        setAllRecords(storage.getAllRecords());
        setGamification(storage.getGamificationState());
        showToast('Data restored successfully.', 'success');
      } else {
        showToast(res.message, 'info');
      }
      return res;
    },
    [showToast]
  );

  const value: AppContextType = {
    settings,
    updateSettings,
    allRecords,
    todayDate,
    todayRecord,
    updateTodayRecord,
    selectedDate,
    setSelectedDate,
    selectedRecord,
    updateRecord,
    gamification,
    levelInfo,
    streaks,
    weeklyChallenges,
    milestones,
    weekStats,
    todayCompletion,
    activeTab,
    setActiveTab,
    toast,
    showToast,
    applyRecoveryDay,
    loadSampleHistory,
    resetAllData,
    exportData,
    importData,
    breakTimer,
    toggleBreakTimer,
    resetBreakTimer,
    triggerBreakLog,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export { AppContext };
export type { AppContextType };
export { useApp } from './useApp';
