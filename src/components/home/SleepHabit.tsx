import React from 'react';
import { Moon, Star, Check } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ProgressBar } from '../common/ProgressBar';

export const SleepHabit: React.FC = () => {
  const { todayRecord, updateTodayRecord, settings } = useApp();

  const currentSleepMin = todayRecord.sleepMinutes || 0;
  const targetSleepMin = settings.sleepTargetMinutes || 450; // 7h 30m
  const isDone = currentSleepMin >= targetSleepMin;

  const currentHours = Math.floor(currentSleepMin / 60);
  const currentMinutes = currentSleepMin % 60;

  const targetHours = Math.floor(targetSleepMin / 60);
  const targetMinRemain = targetSleepMin % 60;

  const setHours = (h: number) => {
    const clampedH = Math.max(0, Math.min(16, h));
    updateTodayRecord({ sleepMinutes: clampedH * 60 + currentMinutes });
  };

  const setMinutes = (m: number) => {
    const clampedM = Math.max(0, Math.min(55, m));
    updateTodayRecord({ sleepMinutes: currentHours * 60 + clampedM });
  };

  const setQuality = (q: number) => {
    updateTodayRecord({ sleepQuality: todayRecord.sleepQuality === q ? 0 : q });
  };

  return (
    <div
      className={`bg-[#12141c] border rounded-2xl p-4 transition-all duration-200 ${
        isDone ? 'border-purple-500/40 bg-[#161324]' : 'border-slate-800/90'
      }`}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2.5">
          <div
            className={`p-2 rounded-xl transition-colors ${
              isDone ? 'bg-purple-500/20 text-purple-400' : 'bg-slate-800 text-purple-400'
            }`}
          >
            <Moon className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-sm font-semibold text-slate-100">Sleep & Recovery</h4>
              {isDone && (
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-purple-400 bg-purple-500/15 px-1.5 py-0.5 rounded-full">
                  <Check className="w-3 h-3" /> Target Met
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400">Total duration matters, regardless of bedtime</p>
          </div>
        </div>

        <div className="text-right">
          <span className="text-base font-bold font-mono text-slate-100">
            {currentHours}h {currentMinutes > 0 ? `${currentMinutes}m` : ''}
          </span>
          <span className="text-xs text-slate-400 font-mono">
            {' '}
            / {targetHours}h {targetMinRemain > 0 ? `${targetMinRemain}m` : ''}
          </span>
        </div>
      </div>

      {/* Progress bar */}
      <div className="mb-3.5">
        <ProgressBar
          current={currentSleepMin}
          total={targetSleepMin}
          color="bg-purple-500"
          bgColor="bg-slate-800"
          height="h-2"
        />
      </div>

      {/* Duration adjustment steppers */}
      <div className="grid grid-cols-2 gap-3 mb-3">
        {/* Hours control */}
        <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-2.5 flex items-center justify-between">
          <span className="text-xs text-slate-400 font-medium">Hours</span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setHours(currentHours - 1)}
              className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center font-bold text-sm"
              aria-label="Decrease hours"
            >
              -
            </button>
            <span className="font-mono text-sm font-bold text-slate-100 w-5 text-center">
              {currentHours}
            </span>
            <button
              onClick={() => setHours(currentHours + 1)}
              className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center font-bold text-sm"
              aria-label="Increase hours"
            >
              +
            </button>
          </div>
        </div>

        {/* Minutes control */}
        <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-2.5 flex items-center justify-between">
          <span className="text-xs text-slate-400 font-medium">Minutes</span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setMinutes(Math.max(0, currentMinutes - 15))}
              className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center font-bold text-sm"
              aria-label="Decrease minutes"
            >
              -
            </button>
            <span className="font-mono text-sm font-bold text-slate-100 w-6 text-center">
              {currentMinutes}
            </span>
            <button
              onClick={() => setMinutes(Math.min(45, currentMinutes + 15))}
              className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center font-bold text-sm"
              aria-label="Increase minutes"
            >
              +
            </button>
          </div>
        </div>
      </div>

      {/* Sleep Quality 1-5 */}
      <div className="pt-1 flex items-center justify-between">
        <span className="text-xs text-slate-400">Sleep Quality</span>
        <div className="flex items-center gap-1.5">
          {[1, 2, 3, 4, 5].map((rating) => {
            const isSelected = todayRecord.sleepQuality >= rating;
            return (
              <button
                key={rating}
                onClick={() => setQuality(rating)}
                className={`p-1.5 rounded-lg transition-colors ${
                  isSelected ? 'text-amber-400 bg-amber-500/10' : 'text-slate-600 hover:text-slate-400'
                }`}
                title={`Quality: ${rating} / 5`}
                aria-label={`Rate sleep quality ${rating} out of 5`}
              >
                <Star
                  className={`w-4 h-4 ${isSelected ? 'fill-amber-400' : 'fill-transparent'}`}
                />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
