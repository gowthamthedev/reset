import React, { useState } from 'react';
import { Beef, Plus, Check } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ProgressBar } from '../common/ProgressBar';
import { Modal } from '../common/Modal';

export const ProteinHabit: React.FC = () => {
  const { todayRecord, updateTodayRecord, settings } = useApp();
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [customGrams, setCustomGrams] = useState('');

  const currentGrams = todayRecord.proteinGrams || 0;
  const targetGrams = settings.proteinTargetGrams || 100;
  const isDone = currentGrams >= targetGrams;

  const addProtein = (grams: number) => {
    updateTodayRecord({ proteinGrams: currentGrams + grams });
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseInt(customGrams, 10);
    if (!isNaN(val) && val > 0) {
      addProtein(val);
      setCustomGrams('');
      setShowCustomModal(false);
    }
  };

  const remaining = Math.max(0, targetGrams - currentGrams);

  return (
    <>
      <div
        className={`bg-[#12141c] border rounded-2xl p-4 transition-all duration-200 ${
          isDone ? 'border-amber-500/40 bg-[#171512]' : 'border-slate-800/90'
        }`}
      >
        <div className="flex items-center justify-between mb-2.5">
          <div className="flex items-center gap-2.5">
            <div
              className={`p-2 rounded-xl transition-colors ${
                isDone ? 'bg-amber-500/20 text-amber-400' : 'bg-slate-800 text-amber-400'
              }`}
            >
              <Beef className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="text-sm font-semibold text-slate-100">Protein</h4>
                {isDone && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-400 bg-amber-500/15 px-1.5 py-0.5 rounded-full">
                    <Check className="w-3 h-3" /> Target Met
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400">
                {isDone ? 'Baseline protein target achieved' : `${remaining} g to go for baseline`}
              </p>
            </div>
          </div>

          <div className="text-right">
            <span className="text-base font-bold font-mono text-slate-100">{currentGrams}</span>
            <span className="text-xs text-slate-400 font-mono"> / {targetGrams} g</span>
          </div>
        </div>

        {/* Progress bar */}
        <div className="mb-3.5">
          <ProgressBar
            current={currentGrams}
            total={targetGrams}
            color="bg-amber-500"
            bgColor="bg-slate-800"
            height="h-2"
          />
        </div>

        {/* Quick action buttons */}
        <div className="grid grid-cols-4 gap-2">
          <button
            onClick={() => addProtein(10)}
            className="flex items-center justify-center gap-0.5 py-2 px-2 rounded-xl bg-slate-800/90 hover:bg-slate-700/80 active:bg-amber-600/30 text-xs font-medium text-slate-200 border border-slate-700/50 transition-colors min-h-[42px]"
          >
            <Plus className="w-3 h-3 text-amber-400" />
            <span>10g</span>
          </button>
          <button
            onClick={() => addProtein(20)}
            className="flex items-center justify-center gap-0.5 py-2 px-2 rounded-xl bg-slate-800/90 hover:bg-slate-700/80 active:bg-amber-600/30 text-xs font-medium text-slate-200 border border-slate-700/50 transition-colors min-h-[42px]"
          >
            <Plus className="w-3 h-3 text-amber-400" />
            <span>20g</span>
          </button>
          <button
            onClick={() => addProtein(25)}
            className="flex items-center justify-center gap-0.5 py-2 px-2 rounded-xl bg-slate-800/90 hover:bg-slate-700/80 active:bg-amber-600/30 text-xs font-medium text-slate-200 border border-slate-700/50 transition-colors min-h-[42px]"
          >
            <Plus className="w-3 h-3 text-amber-400" />
            <span>25g</span>
          </button>
          <button
            onClick={() => setShowCustomModal(true)}
            className="py-2 px-2 rounded-xl bg-slate-800/60 hover:bg-slate-700/70 text-xs font-medium text-slate-300 border border-slate-700/40 transition-colors min-h-[42px]"
          >
            Custom
          </button>
        </div>
      </div>

      <Modal isOpen={showCustomModal} onClose={() => setShowCustomModal(false)} title="Add Custom Protein">
        <form onSubmit={handleCustomSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Protein amount (approximate grams)
            </label>
            <div className="relative">
              <input
                type="number"
                min="1"
                max="300"
                placeholder="e.g. 30"
                value={customGrams}
                onChange={(e) => setCustomGrams(e.target.value)}
                autoFocus
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-slate-100 text-base font-mono focus:outline-none focus:border-amber-500"
              />
              <span className="absolute right-4 top-3.5 text-sm text-slate-400">g</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1.5">
              Rough estimate is plenty. No need for strict weighing or database lookups.
            </p>
          </div>
          <div className="flex gap-2 justify-end pt-2">
            <button
              type="button"
              onClick={() => setShowCustomModal(false)}
              className="px-4 py-2.5 rounded-xl text-xs font-medium text-slate-400 hover:text-slate-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-amber-500 text-slate-950 hover:bg-amber-400 transition-colors"
            >
              Add Protein
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
};
