import React from 'react';
import {
  TrendingUp,
  TrendingDown,
  Minus,
  Footprints,
  Moon,
  Droplets,
  Beef,
  Coffee,
  CheckCircle2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getLastNDaysTrend } from '../../domain/insights';

export const InsightsView: React.FC = () => {
  const { allRecords, settings, weekStats } = useApp();

  const trend7Days = getLastNDaysTrend(allRecords, settings, 7);

  const formatDelta = (delta: number, unit: string = '') => {
    if (delta > 0) {
      return (
        <span className="inline-flex items-center gap-0.5 text-xs text-emerald-400 font-mono">
          <TrendingUp className="w-3.5 h-3.5" />+{delta.toLocaleString()} {unit}
        </span>
      );
    }
    if (delta < 0) {
      return (
        <span className="inline-flex items-center gap-0.5 text-xs text-amber-400 font-mono">
          <TrendingDown className="w-3.5 h-3.5" />
          {delta.toLocaleString()} {unit}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-0.5 text-xs text-slate-400 font-mono">
        <Minus className="w-3.5 h-3.5" /> No change
      </span>
    );
  };

  const formatSleepTime = (minutes: number) => {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return `${h}h ${m > 0 ? `${m}m` : ''}`;
  };

  // Maximum step value for trend bar height scaling
  const maxSteps = Math.max(...trend7Days.map((d) => d.steps), settings.stepTarget, 8000);

  return (
    <div className="space-y-4 pb-24 animate-in fade-in duration-200">
      {/* Self-Competition Weekly Delta Card */}
      <section className="bg-gradient-to-b from-[#12141c] to-[#0d0f17] border border-slate-800 rounded-2xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs uppercase tracking-wider font-semibold text-slate-400">
            Self-Progress · Week vs Last Week
          </span>
          <span className="text-[11px] text-emerald-400 font-medium bg-emerald-500/10 px-2 py-0.5 rounded-full">
            Factual Comparison
          </span>
        </div>

        <p className="text-xs text-slate-300">
          Comparing your current 7-day average against your previous 7-day baseline.
        </p>

        <div className="grid grid-cols-2 gap-2.5 pt-1">
          {/* Steps delta */}
          <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800/80">
            <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-1">
              <Footprints className="w-3.5 h-3.5 text-teal-400" />
              <span>Daily Steps</span>
            </div>
            <div className="text-sm font-bold font-mono text-slate-100">
              {weekStats.lastWeekAvgSteps.toLocaleString()} → {weekStats.thisWeekAvgSteps.toLocaleString()}
            </div>
            <div className="mt-1">{formatDelta(weekStats.stepsDiff, 'avg')}</div>
          </div>

          {/* Sleep duration delta */}
          <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800/80">
            <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-1">
              <Moon className="w-3.5 h-3.5 text-purple-400" />
              <span>Avg Sleep</span>
            </div>
            <div className="text-sm font-bold font-mono text-slate-100">
              {formatSleepTime(weekStats.lastWeekAvgSleepMin)} →{' '}
              {formatSleepTime(weekStats.thisWeekAvgSleepMin)}
            </div>
            <div className="mt-1">{formatDelta(weekStats.sleepDiffMin, 'min')}</div>
          </div>

          {/* Walking total delta */}
          <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800/80">
            <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-1">
              <Footprints className="w-3.5 h-3.5 text-emerald-400" />
              <span>Total Walking</span>
            </div>
            <div className="text-sm font-bold font-mono text-slate-100">
              {weekStats.lastWeekTotalWalkingMin}m → {weekStats.thisWeekTotalWalkingMin}m
            </div>
            <div className="mt-1">{formatDelta(weekStats.walkingDiffMin, 'min')}</div>
          </div>

          {/* Consistent days delta */}
          <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800/80">
            <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>Consistent Days</span>
            </div>
            <div className="text-sm font-bold font-mono text-slate-100">
              {weekStats.lastWeekConsistentDays}/7 → {weekStats.thisWeekConsistentDays}/7 days
            </div>
            <div className="mt-1">
              {formatDelta(
                weekStats.thisWeekConsistentDays - weekStats.lastWeekConsistentDays,
                'days'
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 7-Day Steps & Activity Bar Chart */}
      <section className="bg-[#12141c] border border-slate-800 rounded-2xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-200">7-Day Step Momentum</h3>
          <span className="text-xs font-mono text-slate-400">Target: {settings.stepTarget}</span>
        </div>

        <div className="flex items-end justify-between gap-2 h-36 pt-4 px-2 border-b border-slate-800/80">
          {trend7Days.map((d) => {
            const heightPercent = Math.min(100, Math.round((d.steps / maxSteps) * 100));
            const isHit = d.steps >= settings.stepTarget;

            return (
              <div key={d.date} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                <div className="text-[10px] font-mono text-slate-400 tabular-nums">
                  {d.steps > 0 ? `${(d.steps / 1000).toFixed(1)}k` : '—'}
                </div>
                <div className="w-full max-w-[28px] bg-slate-800 rounded-t-lg overflow-hidden flex flex-col justify-end h-24">
                  <div
                    className={`w-full rounded-t-lg transition-all duration-500 ${
                      isHit ? 'bg-emerald-500' : d.steps > 0 ? 'bg-teal-500/70' : 'bg-transparent'
                    }`}
                    style={{ height: `${heightPercent}%` }}
                  />
                </div>
                <span className="text-[11px] font-medium text-slate-400 mt-1">{d.dayLabel}</span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Baseline Averages Summary */}
      <section className="bg-[#12141c] border border-slate-800 rounded-2xl p-5 space-y-3">
        <h3 className="text-sm font-semibold text-slate-200">Current 7-Day Averages</h3>

        <div className="space-y-2.5 text-xs">
          {/* Water average */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-slate-800/80">
            <div className="flex items-center gap-2 text-slate-300">
              <Droplets className="w-4 h-4 text-cyan-400" />
              <span>Average Daily Water</span>
            </div>
            <span className="font-mono font-bold text-slate-100">
              {(weekStats.thisWeekAvgWaterMl / 1000).toFixed(2)} L / day
            </span>
          </div>

          {/* Protein average */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-slate-800/80">
            <div className="flex items-center gap-2 text-slate-300">
              <Beef className="w-4 h-4 text-amber-400" />
              <span>Average Daily Protein</span>
            </div>
            <span className="font-mono font-bold text-slate-100">
              {weekStats.thisWeekAvgProteinG} g / day
            </span>
          </div>

          {/* Sleep average */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-slate-800/80">
            <div className="flex items-center gap-2 text-slate-300">
              <Moon className="w-4 h-4 text-purple-400" />
              <span>Average Sleep Duration</span>
            </div>
            <span className="font-mono font-bold text-slate-100">
              {formatSleepTime(weekStats.thisWeekAvgSleepMin)}
            </span>
          </div>

          {/* Editing Breaks total */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-slate-800/80">
            <div className="flex items-center gap-2 text-slate-300">
              <Coffee className="w-4 h-4 text-indigo-400" />
              <span>Editing Breaks Taken (7d)</span>
            </div>
            <span className="font-mono font-bold text-slate-100">
              {weekStats.thisWeekTotalBreaks} breaks
            </span>
          </div>
        </div>
      </section>
    </div>
  );
};
