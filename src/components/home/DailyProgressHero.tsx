import React from 'react';
import { Flame, ShieldAlert, Target, ArrowRight, Share2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CircularProgress } from '../common/CircularProgress';
import { formatShareSummary, shareProgress } from '../../domain/share';

export const DailyProgressHero: React.FC = () => {
  const {
    todayRecord,
    todayCompletion,
    streaks,
    weeklyChallenges,
    settings,
    applyRecoveryDay,
    setActiveTab,
    showToast,
  } = useApp();

  const percent = Math.round((todayCompletion.totalCompleted / todayCompletion.totalHabits) * 100);
  const activeChallenge = weeklyChallenges.find((c) => !c.completed) || weeklyChallenges[0];

  return (
    <section className="bg-gradient-to-b from-[#12141c] to-[#0d0f17] border border-slate-800/90 rounded-2xl p-5 shadow-lg relative overflow-hidden">
      <div className="flex items-center justify-between gap-4">
        {/* Left text info */}
        <div className="space-y-2 flex-1">
          <div className="flex items-center gap-2">
            <span className="text-xs uppercase tracking-wider font-semibold text-slate-400">
              Daily Progress
            </span>
            {todayCompletion.isConsistentDay && (
              <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/20">
                Consistent Day
              </span>
            )}
          </div>

          <div className="flex items-baseline gap-1.5">
            <span className="text-3xl font-bold tracking-tight text-slate-100 font-mono">
              {todayCompletion.totalCompleted}
            </span>
            <span className="text-lg text-slate-400 font-mono">/ {todayCompletion.totalHabits}</span>
            <span className="text-xs text-slate-400 ml-1">habits complete</span>
          </div>

          {/* Microcopy */}
          <p className="text-xs text-slate-300">
            {todayCompletion.totalCompleted === todayCompletion.totalHabits
              ? 'All baseline habits logged today. Solid consistency.'
              : todayCompletion.totalCompleted >= 5
              ? 'Strong foundation reached. Keep going if you can.'
              : `${todayCompletion.totalHabits - todayCompletion.totalCompleted} habits to go today.`}
          </p>

          {/* Streak & Momentum badge */}
          {settings.gamificationEnabled && settings.streaksEnabled && (
            <div className="pt-1 flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-800/90 border border-slate-700/60 text-xs font-medium text-slate-200">
                <Flame className="w-3.5 h-3.5 text-amber-400 shrink-0 fill-amber-400/20" />
                <span>{streaks.friendlyMessage}</span>
              </div>

              {/* Recovery day prompt if user missed yesterday and recovery day available */}
              {streaks.missedYesterday && streaks.canUseRecoveryDay && (
                <button
                  onClick={() => applyRecoveryDay()}
                  className="inline-flex items-center gap-1 text-[11px] text-cyan-400 hover:text-cyan-300 underline font-medium"
                >
                  <ShieldAlert className="w-3 h-3" />
                  <span>Use 1 Recovery Day</span>
                </button>
              )}

              {/* Share with Friends accountability button */}
              <button
                onClick={async () => {
                  const summary = formatShareSummary(
                    todayRecord,
                    settings,
                    todayCompletion,
                    streaks.overallStreak
                  );
                  const res = await shareProgress(summary);
                  if (res.copied) {
                    showToast('Summary copied to clipboard! Send to your friends.', 'success');
                  }
                }}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-800/60 hover:bg-slate-700 text-[11px] text-slate-300 border border-slate-700/40 transition-colors"
                title="Share progress with friends"
              >
                <Share2 className="w-3 h-3 text-emerald-400" />
                <span>Share with Friends</span>
              </button>
            </div>
          )}
        </div>

        {/* Right Circular Progress Ring */}
        <div className="shrink-0 flex items-center justify-center">
          <CircularProgress
            value={percent}
            size={104}
            strokeWidth={9}
            color={percent === 100 ? '#10b981' : percent >= 60 ? '#06b6d4' : '#3b82f6'}
            bgColor="#1e2230"
          >
            <div className="text-center">
              <span className="text-xl font-bold font-mono text-slate-100">{percent}%</span>
            </div>
          </CircularProgress>
        </div>
      </div>

      {/* Weekly Challenge Mini Card */}
      {settings.gamificationEnabled && settings.challengesEnabled && activeChallenge && (
        <div
          onClick={() => setActiveTab('profile')}
          className="mt-4 pt-3.5 border-t border-slate-800/80 flex items-center justify-between gap-3 text-xs text-slate-400 hover:text-slate-200 cursor-pointer group"
        >
          <div className="flex items-center gap-2 overflow-hidden">
            <Target className="w-4 h-4 text-emerald-400 shrink-0" />
            <div className="truncate">
              <span className="font-medium text-slate-300 mr-1.5">{activeChallenge.title}:</span>
              <span>
                {activeChallenge.currentCount} / {activeChallenge.targetCount} days
              </span>
            </div>
          </div>
          <div className="flex items-center gap-1 text-slate-500 group-hover:text-emerald-400 transition-colors shrink-0 text-[11px]">
            <span>View</span>
            <ArrowRight className="w-3 h-3" />
          </div>
        </div>
      )}
    </section>
  );
};
