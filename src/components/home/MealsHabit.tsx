import React from 'react';
import { Utensils, Check } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const MealsHabit: React.FC = () => {
  const { todayRecord, updateTodayRecord } = useApp();

  const meals = [
    { key: 'breakfast' as const, label: 'Breakfast', checked: todayRecord.breakfast },
    { key: 'lunch' as const, label: 'Lunch', checked: todayRecord.lunch },
    { key: 'dinner' as const, label: 'Dinner', checked: todayRecord.dinner },
  ];

  const snackChecked = todayRecord.snack;
  const mainMealsCount = meals.filter((m) => m.checked).length;
  const isDone = mainMealsCount === 3;

  const toggleMeal = (key: 'breakfast' | 'lunch' | 'dinner' | 'snack') => {
    updateTodayRecord({ [key]: !todayRecord[key] });
  };

  return (
    <div
      className={`bg-[#12141c] border rounded-2xl p-4 transition-all duration-200 ${
        isDone ? 'border-emerald-500/40 bg-[#121a16]' : 'border-slate-800/90'
      }`}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2.5">
          <div
            className={`p-2 rounded-xl transition-colors ${
              isDone ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-emerald-400'
            }`}
          >
            <Utensils className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-sm font-semibold text-slate-100">Meals</h4>
              {isDone && (
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-400 bg-emerald-500/15 px-1.5 py-0.5 rounded-full">
                  <Check className="w-3 h-3" /> 3 of 3 Logged
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400">
              {isDone ? 'Consistent fueling today' : `${mainMealsCount} of 3 main meals logged`}
            </p>
          </div>
        </div>

        <span className="text-sm font-mono font-medium text-slate-400">
          {mainMealsCount} / 3
        </span>
      </div>

      {/* Meal toggle pills */}
      <div className="grid grid-cols-3 gap-2 mb-2">
        {meals.map((meal) => (
          <button
            key={meal.key}
            onClick={() => toggleMeal(meal.key)}
            className={`flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl border text-xs font-medium transition-all min-h-[42px] ${
              meal.checked
                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300 font-semibold'
                : 'bg-slate-800/80 border-slate-700/50 text-slate-400 hover:text-slate-200 hover:bg-slate-700/60'
            }`}
          >
            <div
              className={`w-3.5 h-3.5 rounded-md flex items-center justify-center border transition-colors ${
                meal.checked ? 'bg-emerald-500 border-emerald-400 text-slate-950' : 'border-slate-600'
              }`}
            >
              {meal.checked && <Check className="w-2.5 h-2.5 stroke-[3]" />}
            </div>
            <span>{meal.label}</span>
          </button>
        ))}
      </div>

      {/* Optional Snack Toggle */}
      <div className="flex justify-end pt-1">
        <button
          onClick={() => toggleMeal('snack')}
          className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-lg transition-colors ${
            snackChecked
              ? 'text-emerald-400 bg-emerald-500/10'
              : 'text-slate-500 hover:text-slate-300'
          }`}
        >
          <span>+ Snack / Fuel</span>
          {snackChecked && <Check className="w-3 h-3" />}
        </button>
      </div>
    </div>
  );
};
