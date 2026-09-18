import React from 'react';
import { Sun, Check } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const DaylightHabit: React.FC = () => {
  const { todayRecord, updateTodayRecord } = useApp();

  const isDone = todayRecord.daylight;

  const toggleDaylight = () => {
    updateTodayRecord({ daylight: !isDone, daylightMinutes: !isDone ? 20 : 0 });
  };

  const setDuration = (mins: number) => {
    updateTodayRecord({ daylight: true, daylightMinutes: mins });
  };

  return (
    <div
      className={`bg-[#12141c] border rounded-2xl p-4 transition-all duration-200 ${
        isDone ? 'border-amber-500/40 bg-[#171612]' : 'border-slate-800/90'
      }`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div
            className={`p-2 rounded-xl transition-colors ${
              isDone ? 'bg-amber-500/20 text-amber-400' : 'bg-slate-800 text-amber-400'
            }`}
          >
            <Sun className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-sm font-semibold text-slate-100">Natural Daylight</h4>
              {isDone && (
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-400 bg-amber-500/15 px-1.5 py-0.5 rounded-full">
                  <Check className="w-3 h-3" /> Step Outside
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400">Sunlight for circadian rhythm and eye relief</p>
          </div>
        </div>

        {/* Toggle switch button */}
        <button
          onClick={toggleDaylight}
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all min-h-[42px] ${
            isDone
              ? 'bg-amber-500 text-slate-950 font-bold'
              : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
          }`}
          aria-pressed={isDone}
        >
          {isDone ? <Check className="w-4 h-4 stroke-[3]" /> : null}
          <span>{isDone ? 'Done' : 'Got Light'}</span>
        </button>
      </div>

      {isDone && (
        <div className="flex items-center justify-end gap-2 mt-3 pt-2.5 border-t border-slate-800/70 text-xs">
          <span className="text-slate-400 text-[11px]">Duration:</span>
          {[15, 30, 45].map((m) => (
            <button
              key={m}
              onClick={() => setDuration(m)}
              className={`px-2 py-0.5 rounded-md font-mono text-xs ${
                todayRecord.daylightMinutes === m
                  ? 'bg-amber-500/20 text-amber-300 font-semibold'
                  : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              {m}m
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
