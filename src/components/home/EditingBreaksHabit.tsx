import React, { useState } from 'react';
import { Coffee, Plus, Check, Timer } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ProgressBar } from '../common/ProgressBar';
import { BreakTimerModal } from '../common/BreakTimerModal';

export const EditingBreaksHabit: React.FC = () => {
  const { todayRecord, updateTodayRecord, settings } = useApp();
  const [showTimer, setShowTimer] = useState(false);

  const currentBreaks = todayRecord.editingBreaks || 0;
  const targetBreaks = settings.editingBreakTarget || 3;
  const isDone = currentBreaks >= targetBreaks;

  const addBreak = () => {
    updateTodayRecord({ editingBreaks: currentBreaks + 1 });
  };

  const removeBreak = () => {
    if (currentBreaks > 0) {
      updateTodayRecord({ editingBreaks: currentBreaks - 1 });
    }
  };

  return (
    <>
      <div
        className={`bg-[#12141c] border rounded-2xl p-4 transition-all duration-200 ${
          isDone ? 'border-indigo-500/40 bg-[#141524]' : 'border-slate-800/90'
        }`}
      >
        <div className="flex items-center justify-between mb-2.5">
          <div className="flex items-center gap-2.5">
            <div
              className={`p-2 rounded-xl transition-colors ${
                isDone ? 'bg-indigo-500/20 text-indigo-400' : 'bg-slate-800 text-indigo-400'
              }`}
            >
              <Coffee className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="text-sm font-semibold text-slate-100">Editing Breaks</h4>
                {isDone && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-indigo-400 bg-indigo-500/15 px-1.5 py-0.5 rounded-full">
                    <Check className="w-3 h-3" /> Pacing Met
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400">
                {isDone ? 'Healthy desk pacing maintained' : 'Stand, stretch neck/wrists, look far'}
              </p>
            </div>
          </div>

          <div className="text-right">
            <span className="text-base font-bold font-mono text-slate-100">{currentBreaks}</span>
            <span className="text-xs text-slate-400 font-mono"> / {targetBreaks} breaks</span>
          </div>
        </div>

        {/* Progress bar */}
        <div className="mb-3.5">
          <ProgressBar
            current={currentBreaks}
            total={targetBreaks}
            color="bg-indigo-500"
            bgColor="bg-slate-800"
            height="h-2"
          />
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={addBreak}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white text-xs font-semibold shadow-md shadow-indigo-950/40 transition-all min-h-[44px]"
          >
            <Plus className="w-4 h-4" />
            <span>+1 BREAK</span>
          </button>

          <button
            onClick={() => setShowTimer(true)}
            className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700/60 text-xs font-medium transition-colors min-h-[44px]"
            title="Focus & Break Interval Timer"
          >
            <Timer className="w-4 h-4 text-cyan-400" />
            <span className="hidden sm:inline">Timer</span>
          </button>

          {currentBreaks > 0 && (
            <button
              onClick={removeBreak}
              className="py-2.5 px-3 rounded-xl bg-slate-800/60 hover:bg-slate-700 text-slate-400 hover:text-slate-200 border border-slate-700/40 text-xs transition-colors min-h-[44px]"
              title="Undo last break"
            >
              -1
            </button>
          )}
        </div>
      </div>

      <BreakTimerModal isOpen={showTimer} onClose={() => setShowTimer(false)} />
    </>
  );
};
