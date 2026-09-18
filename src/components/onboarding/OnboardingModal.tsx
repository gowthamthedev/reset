import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const OnboardingModal: React.FC = () => {
  const { settings, updateSettings } = useApp();

  const [waterLiters, setWaterLiters] = useState(
    ((settings.waterTargetMl || 2500) / 1000).toString()
  );
  const [proteinGrams, setProteinGrams] = useState(
    (settings.proteinTargetGrams || 100).toString()
  );
  const [steps, setSteps] = useState((settings.stepTarget || 7000).toString());
  const [walkingMin, setWalkingMin] = useState((settings.walkingTargetMinutes || 30).toString());
  const [sleepHours, setSleepHours] = useState(
    (Math.floor((settings.sleepTargetMinutes || 450) / 60)).toString()
  );
  const [breaks, setBreaks] = useState((settings.editingBreakTarget || 3).toString());

  if (settings.onboardingCompleted) {
    return null;
  }

  const handleFinish = (useDefaults: boolean = false) => {
    if (useDefaults) {
      updateSettings({
        waterTargetMl: 2500,
        proteinTargetGrams: 100,
        stepTarget: 7000,
        walkingTargetMinutes: 30,
        sleepTargetMinutes: 450,
        editingBreakTarget: 3,
        onboardingCompleted: true,
      });
    } else {
      updateSettings({
        waterTargetMl: Math.round(parseFloat(waterLiters) * 1000) || 2500,
        proteinTargetGrams: parseInt(proteinGrams, 10) || 100,
        stepTarget: parseInt(steps, 10) || 7000,
        walkingTargetMinutes: parseInt(walkingMin, 10) || 30,
        sleepTargetMinutes: (parseInt(sleepHours, 10) || 7) * 60 + 30,
        editingBreakTarget: parseInt(breaks, 10) || 3,
        onboardingCompleted: true,
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
      <div className="w-full max-w-md bg-[#12141c] border border-slate-800 rounded-3xl p-6 sm:p-7 shadow-2xl space-y-6 animate-in fade-in zoom-in-95 duration-200">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-mono font-black text-2xl mb-1">
            R
          </div>
          <h1 className="text-2xl font-black tracking-tight text-slate-100 font-mono">
            LET'S RESET.
          </h1>
          <p className="text-sm text-slate-400">
            Build your baseline. Change it anytime.
          </p>
        </div>

        {/* Quick Baseline Sliders / Inputs */}
        <div className="space-y-3 bg-slate-900/60 p-4 rounded-2xl border border-slate-800/80 text-xs">
          {/* Water */}
          <div className="flex items-center justify-between">
            <span className="text-slate-300">Daily Water Target</span>
            <div className="flex items-center gap-1">
              <input
                type="number"
                step="0.1"
                min="1.0"
                max="5.0"
                value={waterLiters}
                onChange={(e) => setWaterLiters(e.target.value)}
                className="w-16 bg-slate-800 border border-slate-700 rounded-lg px-2 py-1 text-right text-slate-100 font-mono font-bold"
              />
              <span className="text-slate-400 font-mono">L</span>
            </div>
          </div>

          {/* Protein */}
          <div className="flex items-center justify-between">
            <span className="text-slate-300">Protein Target</span>
            <div className="flex items-center gap-1">
              <input
                type="number"
                min="40"
                max="250"
                step="5"
                value={proteinGrams}
                onChange={(e) => setProteinGrams(e.target.value)}
                className="w-16 bg-slate-800 border border-slate-700 rounded-lg px-2 py-1 text-right text-slate-100 font-mono font-bold"
              />
              <span className="text-slate-400 font-mono">g</span>
            </div>
          </div>

          {/* Steps */}
          <div className="flex items-center justify-between">
            <span className="text-slate-300">Daily Steps</span>
            <div className="flex items-center gap-1">
              <input
                type="number"
                min="3000"
                max="15000"
                step="500"
                value={steps}
                onChange={(e) => setSteps(e.target.value)}
                className="w-20 bg-slate-800 border border-slate-700 rounded-lg px-2 py-1 text-right text-slate-100 font-mono font-bold"
              />
              <span className="text-slate-400 font-mono">steps</span>
            </div>
          </div>

          {/* Walking */}
          <div className="flex items-center justify-between">
            <span className="text-slate-300">Walking / Cardio</span>
            <div className="flex items-center gap-1">
              <input
                type="number"
                min="10"
                max="90"
                step="5"
                value={walkingMin}
                onChange={(e) => setWalkingMin(e.target.value)}
                className="w-16 bg-slate-800 border border-slate-700 rounded-lg px-2 py-1 text-right text-slate-100 font-mono font-bold"
              />
              <span className="text-slate-400 font-mono">min</span>
            </div>
          </div>

          {/* Sleep */}
          <div className="flex items-center justify-between">
            <span className="text-slate-300">Target Sleep</span>
            <div className="flex items-center gap-1">
              <input
                type="number"
                min="6"
                max="10"
                step="0.5"
                value={sleepHours}
                onChange={(e) => setSleepHours(e.target.value)}
                className="w-16 bg-slate-800 border border-slate-700 rounded-lg px-2 py-1 text-right text-slate-100 font-mono font-bold"
              />
              <span className="text-slate-400 font-mono">hours</span>
            </div>
          </div>

          {/* Editing Breaks */}
          <div className="flex items-center justify-between">
            <span className="text-slate-300">Editing Breaks</span>
            <div className="flex items-center gap-1">
              <input
                type="number"
                min="1"
                max="8"
                value={breaks}
                onChange={(e) => setBreaks(e.target.value)}
                className="w-16 bg-slate-800 border border-slate-700 rounded-lg px-2 py-1 text-right text-slate-100 font-mono font-bold"
              />
              <span className="text-slate-400 font-mono">breaks</span>
            </div>
          </div>
        </div>

        {/* Buttons */}
        <div className="space-y-2.5 pt-1">
          <button
            onClick={() => handleFinish(false)}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm shadow-lg shadow-emerald-500/20 transition-colors"
          >
            <span>Start With These Targets</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            onClick={() => handleFinish(true)}
            className="w-full py-2.5 px-4 rounded-xl text-xs font-medium text-slate-400 hover:text-slate-200 transition-colors"
          >
            Use Recommended Defaults (2.5L, 100g, 7k steps)
          </button>
        </div>
      </div>
    </div>
  );
};
