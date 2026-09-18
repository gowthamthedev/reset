import React from 'react';
import {
  Flame,
  ShieldCheck,
  Trophy,
  Target,
  Sparkles,
  Award,
  Settings as SettingsIcon,
  CheckCircle2,
  Lock,
  Share2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ProgressBar } from '../common/ProgressBar';
import { ACHIEVEMENTS } from '../../domain/achievements';
import { formatShareSummary, shareProgress } from '../../domain/share';

export const ProfileView: React.FC = () => {
  const {
    todayRecord,
    todayCompletion,
    settings,
    gamification,
    levelInfo,
    streaks,
    weeklyChallenges,
    milestones,
    setActiveTab,
    weekStats,
    showToast,
  } = useApp();

  const unlockedSet = new Set(gamification.unlockedAchievements.map((a) => a.id));

  return (
    <div className="space-y-4 pb-24 animate-in fade-in duration-200">
      {/* Top Profile & Level Progression Card */}
      <section className="bg-gradient-to-b from-[#12141c] to-[#0d0f17] border border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-mono font-black text-xl">
              R
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100">Lifestyle Baseline</h2>
              <p className="text-xs text-slate-400">Personal Consistency Companion</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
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
                  showToast('Summary copied to clipboard! Share with friends.', 'success');
                }
              }}
              className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 border border-slate-700/50 transition-colors"
              title="Share progress with friends"
              aria-label="Share with friends"
            >
              <Share2 className="w-4 h-4 text-emerald-400" />
            </button>

            <button
              onClick={() => setActiveTab('settings')}
              className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 border border-slate-700/50 transition-colors"
              title="Open Settings"
              aria-label="Settings"
            >
              <SettingsIcon className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Level Banner (if gamification & XP enabled) */}
        {settings.gamificationEnabled && settings.xpEnabled && (
          <div className="bg-slate-900/80 rounded-xl p-4 border border-slate-800 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-400" />
                <span className="text-xs uppercase tracking-wider font-bold text-slate-300">
                  Level {levelInfo.level} — {levelInfo.title}
                </span>
              </div>
              <span className="text-xs font-mono text-emerald-400 font-semibold">
                {gamification.totalXp.toLocaleString()} XP
              </span>
            </div>

            <ProgressBar
              current={gamification.totalXp - levelInfo.minXp}
              total={levelInfo.maxXp - levelInfo.minXp}
              color="bg-emerald-500"
              bgColor="bg-slate-800"
              height="h-2"
            />

            <div className="flex justify-between items-center text-[11px] text-slate-400 font-mono">
              <span>{levelInfo.minXp} XP</span>
              {levelInfo.level < 5 ? (
                <span>
                  {levelInfo.maxXp - gamification.totalXp} XP to Level {levelInfo.level + 1}
                </span>
              ) : (
                <span>Maximum Tier</span>
              )}
              <span>{levelInfo.maxXp > 9999 ? 'MAX' : `${levelInfo.maxXp} XP`}</span>
            </div>
          </div>
        )}

        {/* Streak & Consistency Stats */}
        {settings.gamificationEnabled && settings.streaksEnabled && (
          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80">
              <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-1">
                <Flame className="w-3.5 h-3.5 text-amber-400" />
                <span>Current Streak</span>
              </div>
              <div className="text-xl font-bold font-mono text-slate-100">
                {streaks.overallStreak} <span className="text-xs text-slate-400 font-normal">days</span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80">
              <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-1">
                <Trophy className="w-3.5 h-3.5 text-yellow-400" />
                <span>Longest Streak</span>
              </div>
              <div className="text-xl font-bold font-mono text-slate-100">
                {streaks.longestStreak} <span className="text-xs text-slate-400 font-normal">days</span>
              </div>
            </div>
          </div>
        )}

        {/* Recovery Day Status */}
        <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/40 border border-slate-800/60 text-xs text-slate-300">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-cyan-400" />
            <div>
              <span className="font-medium text-slate-200">Weekly Recovery Protection</span>
              <p className="text-[11px] text-slate-400">1 day per week preserves streak on off-days</p>
            </div>
          </div>
          <span
            className={`font-mono text-xs font-semibold px-2 py-0.5 rounded-md ${
              streaks.canUseRecoveryDay
                ? 'bg-cyan-500/15 text-cyan-400'
                : 'bg-slate-800 text-slate-500'
            }`}
          >
            {streaks.canUseRecoveryDay ? 'Available' : 'Used This Week'}
          </span>
        </div>
      </section>

      {/* Weekly Challenges */}
      {settings.gamificationEnabled && settings.challengesEnabled && (
        <section className="bg-[#12141c] border border-slate-800 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4 text-emerald-400" />
              <h3 className="text-sm font-semibold text-slate-200">Active Weekly Challenges</h3>
            </div>
            <span className="text-xs text-slate-400">Weekly Reset</span>
          </div>

          <div className="space-y-2.5">
            {weeklyChallenges.map((ch) => (
              <div
                key={ch.id}
                className="p-3.5 rounded-xl bg-slate-900/70 border border-slate-800/90 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-200">{ch.title}</span>
                  <span className="text-xs font-mono font-semibold text-slate-300">
                    {ch.currentCount} / {ch.targetCount}
                  </span>
                </div>
                <p className="text-xs text-slate-400">{ch.description}</p>
                <ProgressBar
                  current={ch.currentCount}
                  total={ch.targetCount}
                  color={ch.completed ? 'bg-emerald-400' : 'bg-cyan-500'}
                  bgColor="bg-slate-800"
                  height="h-1.5"
                />
                {ch.completed && (
                  <div className="flex items-center gap-1 text-[11px] text-emerald-400 font-medium">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>Completed! +{ch.xpReward} XP earned</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Meaningful Achievements */}
      {settings.gamificationEnabled && (
        <section className="bg-[#12141c] border border-slate-800 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-400" />
              <h3 className="text-sm font-semibold text-slate-200">Achievements</h3>
            </div>
            <span className="text-xs font-mono text-slate-400">
              {gamification.unlockedAchievements.length} / {ACHIEVEMENTS.length}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {ACHIEVEMENTS.map((ach) => {
              const isUnlocked = unlockedSet.has(ach.id);
              return (
                <div
                  key={ach.id}
                  className={`p-3 rounded-xl border flex items-start gap-3 transition-colors ${
                    isUnlocked
                      ? 'bg-slate-900/90 border-amber-500/30'
                      : 'bg-slate-900/30 border-slate-800/60 opacity-60'
                  }`}
                >
                  <div
                    className={`p-2 rounded-lg shrink-0 mt-0.5 ${
                      isUnlocked
                        ? 'bg-amber-500/15 text-amber-400'
                        : 'bg-slate-800 text-slate-600'
                    }`}
                  >
                    {isUnlocked ? <Trophy className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                  </div>
                  <div>
                    <h4
                      className={`text-xs font-semibold ${
                        isUnlocked ? 'text-slate-100' : 'text-slate-400'
                      }`}
                    >
                      {ach.title}
                    </h4>
                    <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
                      {ach.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Cumulative Milestones */}
      <section className="bg-[#12141c] border border-slate-800 rounded-2xl p-5 space-y-3">
        <h3 className="text-sm font-semibold text-slate-200">Accumulated Milestones</h3>
        <p className="text-xs text-slate-400">Celebrating total repetitions over time.</p>

        <div className="space-y-2 text-xs">
          {milestones.map((m) => (
            <div
              key={m.id}
              className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-slate-800/70"
            >
              <div>
                <span className="font-medium text-slate-200">{m.label}</span>
                <span className="text-[11px] text-slate-400 ml-2 font-mono">
                  ({m.current} / {m.target} {m.unit})
                </span>
              </div>
              {m.achieved ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                  <CheckCircle2 className="w-3 h-3" /> Reached
                </span>
              ) : (
                <span className="text-[11px] text-slate-500 font-mono">In Progress</span>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Personal Records Summary */}
      <section className="bg-[#12141c] border border-slate-800 rounded-2xl p-5 space-y-3">
        <h3 className="text-sm font-semibold text-slate-200">Personal Bests</h3>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/70">
            <span className="text-slate-400 text-[11px]">Best Streak</span>
            <div className="text-sm font-bold font-mono text-slate-100 mt-0.5">
              {streaks.longestStreak} days
            </div>
          </div>
          <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/70">
            <span className="text-slate-400 text-[11px]">Walking (Best 7d)</span>
            <div className="text-sm font-bold font-mono text-slate-100 mt-0.5">
              {Math.max(weekStats.thisWeekTotalWalkingMin, weekStats.lastWeekTotalWalkingMin, 0)} min
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
