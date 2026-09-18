import React, { useState } from 'react';
import { Timer, Settings as SettingsIcon, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { BreakTimerModal } from '../common/BreakTimerModal';

export const Header: React.FC = () => {
  const { settings, levelInfo, setActiveTab, activeTab, breakTimer } = useApp();
  const [showTimerModal, setShowTimerModal] = useState(false);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour >= 4 && hour < 12) return 'Good morning';
    if (hour >= 12 && hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const formattedDate = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  return (
    <>
      <header className="sticky top-0 z-30 w-full bg-[#090a0f]/90 backdrop-blur-md border-b border-slate-800/80 px-4 py-3.5 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-lg font-black tracking-wider text-slate-100 font-mono">RESET</span>
            {settings.gamificationEnabled && settings.xpEnabled && (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <Sparkles className="w-3 h-3" />
                <span>Lv.{levelInfo.level} {levelInfo.title}</span>
              </span>
            )}
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            {getGreeting()} · <span className="text-slate-300">{formattedDate}</span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Editor Break Timer quick button */}
          <button
            onClick={() => setShowTimerModal(true)}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              breakTimer.isActive
                ? 'bg-amber-500/15 border-amber-500/40 text-amber-300 animate-pulse'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
            title="Editor Break Timer"
            aria-label="Editor Break Timer"
          >
            <Timer className="w-4 h-4" />
            <span className="hidden sm:inline font-mono">
              {Math.floor(breakTimer.secondsRemaining / 60)}m
            </span>
          </button>

          {/* Settings button */}
          <button
            onClick={() => setActiveTab(activeTab === 'settings' ? 'home' : 'settings')}
            className={`p-2 rounded-lg border transition-colors ${
              activeTab === 'settings'
                ? 'bg-slate-800 border-slate-700 text-slate-100'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
            title="Settings & Targets"
            aria-label="Settings"
          >
            <SettingsIcon className="w-4 h-4" />
          </button>
        </div>
      </header>

      <BreakTimerModal isOpen={showTimerModal} onClose={() => setShowTimerModal(false)} />
    </>
  );
};
