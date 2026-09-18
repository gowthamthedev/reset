import React, { useState } from 'react';
import { Droplets, Plus, Check } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ProgressBar } from '../common/ProgressBar';
import { Modal } from '../common/Modal';

export const WaterHabit: React.FC = () => {
  const { todayRecord, updateTodayRecord, settings } = useApp();
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [customMl, setCustomMl] = useState('');

  const currentMl = todayRecord.waterMl || 0;
  const targetMl = settings.waterTargetMl || 2500;
  const isDone = currentMl >= targetMl;

  const addWater = (amountMl: number) => {
    updateTodayRecord({ waterMl: currentMl + amountMl });
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseInt(customMl, 10);
    if (!isNaN(val) && val > 0) {
      addWater(val);
      setCustomMl('');
      setShowCustomModal(false);
    }
  };

  const formatLiters = (ml: number) => {
    return (ml / 1000).toFixed(2).replace(/\.?0+$/, '');
  };

  const remaining = Math.max(0, targetMl - currentMl);

  return (
    <>
      <div
        className={`bg-[#12141c] border rounded-2xl p-4 transition-all duration-200 ${
          isDone ? 'border-cyan-500/40 bg-[#121722]' : 'border-slate-800/90'
        }`}
      >
        <div className="flex items-center justify-between mb-2.5">
          <div className="flex items-center gap-2.5">
            <div
              className={`p-2 rounded-xl transition-colors ${
                isDone ? 'bg-cyan-500/20 text-cyan-400' : 'bg-slate-800 text-cyan-400'
              }`}
            >
              <Droplets className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="text-sm font-semibold text-slate-100">Water</h4>
                {isDone && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-cyan-400 bg-cyan-500/15 px-1.5 py-0.5 rounded-full">
                    <Check className="w-3 h-3" /> Target Met
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400">
                {isDone
                  ? 'Adequately hydrated today'
                  : `${remaining} ml to go (${formatLiters(remaining)} L)`}
              </p>
            </div>
          </div>

          <div className="text-right">
            <span className="text-base font-bold font-mono text-slate-100">
              {formatLiters(currentMl)}
            </span>
            <span className="text-xs text-slate-400 font-mono"> / {formatLiters(targetMl)} L</span>
          </div>
        </div>

        {/* Progress bar */}
        <div className="mb-3.5">
          <ProgressBar
            current={currentMl}
            total={targetMl}
            color="bg-cyan-500"
            bgColor="bg-slate-800"
            height="h-2"
          />
        </div>

        {/* Quick action buttons */}
        <div className="grid grid-cols-3 gap-2">
          <button
            onClick={() => addWater(250)}
            className="flex items-center justify-center gap-1 py-2 px-3 rounded-xl bg-slate-800/90 hover:bg-slate-700/80 active:bg-cyan-600/30 text-xs font-medium text-slate-200 border border-slate-700/50 transition-colors min-h-[42px]"
          >
            <Plus className="w-3.5 h-3.5 text-cyan-400" />
            <span>250 ml</span>
          </button>
          <button
            onClick={() => addWater(500)}
            className="flex items-center justify-center gap-1 py-2 px-3 rounded-xl bg-slate-800/90 hover:bg-slate-700/80 active:bg-cyan-600/30 text-xs font-medium text-slate-200 border border-slate-700/50 transition-colors min-h-[42px]"
          >
            <Plus className="w-3.5 h-3.5 text-cyan-400" />
            <span>500 ml</span>
          </button>
          <button
            onClick={() => setShowCustomModal(true)}
            className="py-2 px-3 rounded-xl bg-slate-800/60 hover:bg-slate-700/70 text-xs font-medium text-slate-300 border border-slate-700/40 transition-colors min-h-[42px]"
          >
            Custom
          </button>
        </div>
      </div>

      <Modal isOpen={showCustomModal} onClose={() => setShowCustomModal(false)} title="Add Custom Water">
        <form onSubmit={handleCustomSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Water amount (milliliters)
            </label>
            <div className="relative">
              <input
                type="number"
                min="10"
                max="5000"
                step="50"
                placeholder="e.g. 350"
                value={customMl}
                onChange={(e) => setCustomMl(e.target.value)}
                autoFocus
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-slate-100 text-base font-mono focus:outline-none focus:border-cyan-500"
              />
              <span className="absolute right-4 top-3.5 text-sm text-slate-400">ml</span>
            </div>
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
              className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-cyan-500 text-slate-950 hover:bg-cyan-400 transition-colors"
            >
              Add Water
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
};
