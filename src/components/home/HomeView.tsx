import React from 'react';
import { DailyProgressHero } from './DailyProgressHero';
import { WaterHabit } from './WaterHabit';
import { ProteinHabit } from './ProteinHabit';
import { MealsHabit } from './MealsHabit';
import { MovementHabit } from './MovementHabit';
import { EditingBreaksHabit } from './EditingBreaksHabit';
import { SleepHabit } from './SleepHabit';
import { DaylightHabit } from './DaylightHabit';
import { WellbeingSection } from './WellbeingSection';

export const HomeView: React.FC = () => {
  return (
    <div className="space-y-4 pb-24 animate-in fade-in duration-200">
      {/* Level 2 & 3: Daily Progress & Momentum Hero */}
      <DailyProgressHero />

      {/* Level 1: Today's Core Habits */}
      <div className="space-y-3 pt-1">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Today's Baseline Habits
          </h2>
          <span className="text-[11px] text-slate-500 font-mono">Quick Actions</span>
        </div>

        {/* Editing Breaks (High priority for video editor!) */}
        <EditingBreaksHabit />

        {/* Water / Hydration */}
        <WaterHabit />

        {/* Protein / Nutrition */}
        <ProteinHabit />

        {/* Meals (Breakfast, Lunch, Dinner) */}
        <MealsHabit />

        {/* Movement & Walking */}
        <MovementHabit />

        {/* Sleep Duration & Quality */}
        <SleepHabit />

        {/* Natural Daylight */}
        <DaylightHabit />

        {/* Secondary Wellbeing & Weight */}
        <WellbeingSection />
      </div>
    </div>
  );
};
