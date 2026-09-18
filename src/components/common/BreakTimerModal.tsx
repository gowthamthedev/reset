import React from 'react';
import { Play, Pause, RotateCcw, CheckCircle2, Monitor, Coffee } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Modal } from './Modal';

interface BreakTimerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const BreakTimerModal: React.FC<BreakTimerModalProps> = ({ isOpen, onClose }) => {
  const { breakTimer, toggleBreakTimer, resetBreakTimer, triggerBreakLog, settings } = useApp();

  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const percent =
    breakTimer.totalDurationSeconds > 0
      ? Math.round(((breakTimer.totalDurationSeconds - breakTimer.secondsRemaining) / breakTimer.totalDurationSeconds) * 100)
      : 0;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Editor Pacing Companion">
      <div className="space-y-6 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-slate-800/80 text-slate-300">
          {breakTimer.mode === 'focus' ? (
            <>
              <Monitor className="w-3.5 h-3.5 text-cyan-400" />
              <span>Timeline / Editing Focus Mode</span>
            </>
          ) : (
            <>
              <Coffee className="w-3.5 h-3.5 text-amber-400" />
              <span>Active Movement & Eye Rest Break</span>
            </>
          )}
        </div>

        {/* Big digital timer display */}
        <div className="py-4">
          <div className="text-5xl font-mono font-bold tracking-tight text-slate-100 tabular-nums">
            {formatTime(breakTimer.secondsRemaining)}
          </div>
          <div className="w-full bg-slate-800/70 h-2 rounded-full mt-4 overflow-hidden">
            <div
              className={`h-full transition-all duration-1000 ${
                breakTimer.mode === 'focus' ? 'bg-cyan-500' : 'bg-amber-500'
              }`}
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>

        <p className="text-xs text-slate-400 max-w-xs mx-auto">
          {breakTimer.mode === 'focus'
            ? `Set for ${settings.breakTimerIntervalMinutes || 45}-minute edit intervals. Take your eyes off the screen and stretch when it pings.`
            : 'Stand up, stretch your neck and back, look out the window at 20+ feet distance, and drink water.'}
        </p>

        {/* Controls */}
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            onClick={toggleBreakTimer}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium text-sm transition-colors ${
              breakTimer.isActive
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500/30'
                : 'bg-emerald-500 text-slate-950 font-semibold hover:bg-emerald-400'
            }`}
          >
            {breakTimer.isActive ? (
              <>
                <Pause className="w-4 h-4" /> Pause
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-current" /> Start Timer
              </>
            )}
          </button>

          <button
            onClick={() => resetBreakTimer()}
            className="p-2.5 rounded-xl bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 transition-colors"
            aria-label="Reset timer"
            title="Reset timer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            onClick={() => {
              triggerBreakLog();
            }}
            className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-slate-800 text-emerald-400 hover:bg-slate-700 border border-emerald-500/30 text-xs font-semibold"
            title="Record break"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>+1 Break</span>
          </button>
        </div>
      </div>
    </Modal>
  );
};
