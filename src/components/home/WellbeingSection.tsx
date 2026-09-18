import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Activity, Smile, Zap, Scale } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const WellbeingSection: React.FC = () => {
  const { todayRecord, updateTodayRecord, allRecords } = useApp();
  const [isOpen, setIsOpen] = useState(false);
  const [weightInput, setWeightInput] = useState(
    todayRecord.weightKg !== null ? todayRecord.weightKg.toString() : ''
  );

  const setEnergy = (rating: number) => {
    updateTodayRecord({ energy: todayRecord.energy === rating ? 0 : rating });
  };

  const setMood = (rating: number) => {
    updateTodayRecord({ mood: todayRecord.mood === rating ? 0 : rating });
  };

  const handleWeightBlur = () => {
    if (!weightInput.trim()) {
      updateTodayRecord({ weightKg: null });
      return;
    }
    const val = parseFloat(weightInput);
    if (!isNaN(val) && val > 20 && val < 300) {
      updateTodayRecord({ weightKg: Math.round(val * 10) / 10 });
    }
  };

  // Find most recent past weight entry for subtle comparison
  const pastWeights = Object.values(allRecords)
    .filter((r) => r.weightKg !== null && r.date !== todayRecord.date)
    .sort((a, b) => b.date.localeCompare(a.date));

  const previousWeight = pastWeights.length > 0 ? pastWeights[0].weightKg : null;

  return (
    <div className="bg-[#12141c] border border-slate-800/80 rounded-2xl overflow-hidden transition-all duration-200">
      {/* Header toggle button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full p-4 flex items-center justify-between text-left hover:bg-slate-800/30 transition-colors"
      >
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-slate-800 text-slate-300">
            <Activity className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-slate-200">How do you feel?</h4>
            <p className="text-xs text-slate-400">Energy, mood, and optional weight</p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-slate-400">
          {(todayRecord.energy > 0 || todayRecord.mood > 0) && (
            <span className="text-[11px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full font-medium">
              Logged
            </span>
          )}
          {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </div>
      </button>

      {/* Expandable content */}
      {isOpen && (
        <div className="px-4 pb-4 pt-1 space-y-4 border-t border-slate-800/60">
          {/* Energy Rating */}
          <div>
            <div className="flex items-center justify-between text-xs text-slate-300 mb-2">
              <span className="flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                <span>Physical Energy</span>
              </span>
              <span className="text-slate-400 font-mono">
                {todayRecord.energy > 0 ? `${todayRecord.energy} / 5` : 'Not rated'}
              </span>
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {[1, 2, 3, 4, 5].map((lvl) => (
                <button
                  key={lvl}
                  onClick={() => setEnergy(lvl)}
                  className={`py-2 rounded-lg text-xs font-mono font-medium transition-colors ${
                    todayRecord.energy === lvl
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold'
                      : 'bg-slate-800/70 text-slate-400 hover:bg-slate-700'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          {/* Mood Rating */}
          <div>
            <div className="flex items-center justify-between text-xs text-slate-300 mb-2">
              <span className="flex items-center gap-1.5">
                <Smile className="w-3.5 h-3.5 text-emerald-400" />
                <span>Mental Mood</span>
              </span>
              <span className="text-slate-400 font-mono">
                {todayRecord.mood > 0 ? `${todayRecord.mood} / 5` : 'Not rated'}
              </span>
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {[1, 2, 3, 4, 5].map((lvl) => (
                <button
                  key={lvl}
                  onClick={() => setMood(lvl)}
                  className={`py-2 rounded-lg text-xs font-mono font-medium transition-colors ${
                    todayRecord.mood === lvl
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold'
                      : 'bg-slate-800/70 text-slate-400 hover:bg-slate-700'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          {/* Optional Weight Tracking */}
          <div className="pt-2 border-t border-slate-800/60">
            <div className="flex items-center justify-between text-xs text-slate-300 mb-2">
              <span className="flex items-center gap-1.5">
                <Scale className="w-3.5 h-3.5 text-slate-400" />
                <span>Body Weight (Optional)</span>
              </span>
              {previousWeight !== null && (
                <span className="text-slate-400 text-[11px] font-mono">
                  Prev: {previousWeight} kg
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <input
                  type="number"
                  step="0.1"
                  placeholder="e.g. 76.5"
                  value={weightInput}
                  onChange={(e) => setWeightInput(e.target.value)}
                  onBlur={handleWeightBlur}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 text-sm font-mono focus:outline-none focus:border-slate-500"
                />
                <span className="absolute right-3 top-2.5 text-xs text-slate-400">kg</span>
              </div>
              <button
                type="button"
                onClick={handleWeightBlur}
                className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 border border-slate-700/60 transition-colors"
              >
                Record
              </button>
            </div>
            <p className="text-[11px] text-slate-500 mt-1.5">
              Weight is simply raw data. No judgment or automated bulk/cut recommendations.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
