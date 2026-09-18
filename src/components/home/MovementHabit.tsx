import React, { useState } from 'react';
import { Footprints, Plus, Check } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ProgressBar } from '../common/ProgressBar';
import { Modal } from '../common/Modal';

export const MovementHabit: React.FC = () => {
  const { todayRecord, updateTodayRecord, settings } = useApp();

  const [showStepsModal, setShowStepsModal] = useState(false);
  const [stepsInput, setStepsInput] = useState('');

  const [showWalkModal, setShowWalkModal] = useState(false);
  const [walkInput, setWalkInput] = useState('');

  const currentSteps = todayRecord.steps || 0;
  const targetSteps = settings.stepTarget || 7000;
  const isStepsDone = currentSteps >= targetSteps;

  const currentWalkMin = todayRecord.walkingMinutes || 0;
  const targetWalkMin = settings.walkingTargetMinutes || 30;
  const isWalkDone = currentWalkMin >= targetWalkMin;

  const addSteps = (amount: number) => {
    updateTodayRecord({ steps: currentSteps + amount });
  };

  const addWalk = (minutes: number) => {
    updateTodayRecord({ walkingMinutes: currentWalkMin + minutes });
  };

  const handleStepsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseInt(stepsInput, 10);
    if (!isNaN(val) && val >= 0) {
      updateTodayRecord({ steps: val });
      setStepsInput('');
      setShowStepsModal(false);
    }
  };

  const handleWalkSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseInt(walkInput, 10);
    if (!isNaN(val) && val > 0) {
      addWalk(val);
      setWalkInput('');
      setShowWalkModal(false);
    }
  };

  const isBothDone = isStepsDone && isWalkDone;

  return (
    <>
      <div
        className={`bg-[#12141c] border rounded-2xl p-4 transition-all duration-200 ${
          isBothDone ? 'border-emerald-500/40 bg-[#121a16]' : 'border-slate-800/90'
        }`}
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2.5">
            <div
              className={`p-2 rounded-xl transition-colors ${
                isBothDone ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-emerald-400'
              }`}
            >
              <Footprints className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="text-sm font-semibold text-slate-100">Movement & Walking</h4>
                {isBothDone && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-400 bg-emerald-500/15 px-1.5 py-0.5 rounded-full">
                    <Check className="w-3 h-3" /> Baseline Met
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400">Gentle activity to offset long desk hours</p>
            </div>
          </div>
        </div>

        {/* Part 1: Steps Tracking */}
        <div className="bg-slate-900/60 rounded-xl p-3 mb-3 border border-slate-800/70">
          <div className="flex items-center justify-between mb-1.5 text-xs">
            <span className="text-slate-300 font-medium">Daily Steps</span>
            <div className="tabular-nums">
              <span className="font-bold text-slate-100 font-mono">
                {currentSteps.toLocaleString()}
              </span>
              <span className="text-slate-400 font-mono"> / {targetSteps.toLocaleString()}</span>
            </div>
          </div>
          <ProgressBar
            current={currentSteps}
            total={targetSteps}
            color="bg-emerald-400"
            bgColor="bg-slate-800"
            height="h-1.5"
          />
          <div className="flex items-center justify-end gap-2 mt-2.5">
            <button
              onClick={() => addSteps(1000)}
              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] font-medium text-slate-300 border border-slate-700/50"
            >
              +1,000
            </button>
            <button
              onClick={() => addSteps(2500)}
              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] font-medium text-slate-300 border border-slate-700/50"
            >
              +2,500
            </button>
            <button
              onClick={() => {
                setStepsInput(currentSteps.toString());
                setShowStepsModal(true);
              }}
              className="px-2.5 py-1 rounded-lg bg-slate-800/60 hover:bg-slate-700 text-[11px] text-slate-400 border border-slate-700/30"
            >
              Set Total
            </button>
          </div>
        </div>

        {/* Part 2: Walking / Cardio Duration */}
        <div className="bg-slate-900/60 rounded-xl p-3 border border-slate-800/70">
          <div className="flex items-center justify-between mb-1.5 text-xs">
            <span className="text-slate-300 font-medium">Walking / Cardio</span>
            <div className="tabular-nums">
              <span className="font-bold text-slate-100 font-mono">{currentWalkMin}</span>
              <span className="text-slate-400 font-mono"> / {targetWalkMin} min</span>
            </div>
          </div>
          <ProgressBar
            current={currentWalkMin}
            total={targetWalkMin}
            color="bg-teal-400"
            bgColor="bg-slate-800"
            height="h-1.5"
          />
          <div className="grid grid-cols-4 gap-1.5 mt-2.5">
            <button
              onClick={() => addWalk(10)}
              className="flex items-center justify-center gap-0.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 border border-slate-700/50"
            >
              <Plus className="w-3 h-3 text-teal-400" />
              <span>10m</span>
            </button>
            <button
              onClick={() => addWalk(20)}
              className="flex items-center justify-center gap-0.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 border border-slate-700/50"
            >
              <Plus className="w-3 h-3 text-teal-400" />
              <span>20m</span>
            </button>
            <button
              onClick={() => addWalk(30)}
              className="flex items-center justify-center gap-0.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 border border-slate-700/50"
            >
              <Plus className="w-3 h-3 text-teal-400" />
              <span>30m</span>
            </button>
            <button
              onClick={() => setShowWalkModal(true)}
              className="py-1.5 rounded-lg bg-slate-800/60 hover:bg-slate-700 text-xs text-slate-300 border border-slate-700/40"
            >
              Custom
            </button>
          </div>
        </div>
      </div>

      {/* Steps Modal */}
      <Modal isOpen={showStepsModal} onClose={() => setShowStepsModal(false)} title="Update Total Steps">
        <form onSubmit={handleStepsSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Total steps recorded today
            </label>
            <input
              type="number"
              min="0"
              max="60000"
              step="100"
              value={stepsInput}
              onChange={(e) => setStepsInput(e.target.value)}
              autoFocus
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-slate-100 text-base font-mono focus:outline-none focus:border-emerald-500"
            />
          </div>
          <div className="flex gap-2 justify-end pt-2">
            <button
              type="button"
              onClick={() => setShowStepsModal(false)}
              className="px-4 py-2.5 rounded-xl text-xs font-medium text-slate-400 hover:text-slate-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-emerald-500 text-slate-950 hover:bg-emerald-400 transition-colors"
            >
              Save Steps
            </button>
          </div>
        </form>
      </Modal>

      {/* Walking Modal */}
      <Modal isOpen={showWalkModal} onClose={() => setShowWalkModal(false)} title="Add Walking / Cardio">
        <form onSubmit={handleWalkSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Minutes walked or active
            </label>
            <div className="relative">
              <input
                type="number"
                min="1"
                max="300"
                placeholder="e.g. 25"
                value={walkInput}
                onChange={(e) => setWalkInput(e.target.value)}
                autoFocus
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-slate-100 text-base font-mono focus:outline-none focus:border-teal-500"
              />
              <span className="absolute right-4 top-3.5 text-sm text-slate-400">min</span>
            </div>
          </div>
          <div className="flex gap-2 justify-end pt-2">
            <button
              type="button"
              onClick={() => setShowWalkModal(false)}
              className="px-4 py-2.5 rounded-xl text-xs font-medium text-slate-400 hover:text-slate-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-teal-500 text-slate-950 hover:bg-teal-400 transition-colors"
            >
              Add Minutes
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
};
