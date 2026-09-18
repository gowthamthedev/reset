import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Edit3,
  Droplets,
  Beef,
  Utensils,
  Footprints,
  Moon,
  Coffee,
  Sun,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { evaluateHabitCompletion } from '../../domain/gamification';
import { getLocalDateString } from '../../services/storage';
import { Modal } from '../common/Modal';
import type { DailyRecord } from '../../types';

export const HistoryView: React.FC = () => {
  const { allRecords, selectedDate, setSelectedDate, updateRecord, settings, showToast } = useApp();
  const [isEditing, setIsEditing] = useState(false);

  // Form state for historical editing
  const currentSelectedRec = allRecords[selectedDate] || {
    date: selectedDate,
    waterMl: 0,
    proteinGrams: 0,
    breakfast: false,
    lunch: false,
    dinner: false,
    snack: false,
    steps: 0,
    walkingMinutes: 0,
    sleepMinutes: 0,
    sleepQuality: 0,
    daylight: false,
    daylightMinutes: 0,
    editingBreaks: 0,
    energy: 0,
    mood: 0,
    weightKg: null,
    notes: '',
    updatedAt: new Date().toISOString(),
  };

  const [editFormData, setEditFormData] = useState<DailyRecord>(currentSelectedRec);

  // Generate last 14 days for horizontal quick picker
  const pastDates: Array<{ dateStr: string; dayNum: number; dayName: string; isSelected: boolean }> =
    [];
  const today = new Date();
  for (let i = 0; i < 14; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = getLocalDateString(d);
    pastDates.push({
      dateStr,
      dayNum: d.getDate(),
      dayName: d.toLocaleDateString('en-US', { weekday: 'short' }),
      isSelected: dateStr === selectedDate,
    });
  }

  const navigateDay = (offset: number) => {
    const current = new Date(selectedDate);
    current.setDate(current.getDate() + offset);
    const newDateStr = getLocalDateString(current);
    setSelectedDate(newDateStr);
  };

  const evaluation = evaluateHabitCompletion(currentSelectedRec, settings);

  const handleOpenEdit = () => {
    setEditFormData({ ...currentSelectedRec });
    setIsEditing(true);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    updateRecord(selectedDate, editFormData);
    setIsEditing(false);
    showToast(`Updated record for ${selectedDate}`, 'success');
  };

  const formattedSelectedHeader = new Date(selectedDate + 'T00:00:00').toLocaleDateString(
    'en-US',
    {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }
  );

  return (
    <div className="space-y-4 pb-24 animate-in fade-in duration-200">
      {/* Date navigation header */}
      <div className="bg-[#12141c] border border-slate-800 rounded-2xl p-4">
        <div className="flex items-center justify-between mb-3">
          <button
            onClick={() => navigateDay(-1)}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
            aria-label="Previous day"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="text-center">
            <span className="text-xs uppercase font-semibold tracking-wider text-slate-400">
              Historical Day
            </span>
            <h2 className="text-base font-bold text-slate-100">{formattedSelectedHeader}</h2>
          </div>

          <button
            onClick={() => navigateDay(1)}
            disabled={selectedDate >= getLocalDateString(new Date())}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-30 disabled:pointer-events-none text-slate-300 transition-colors"
            aria-label="Next day"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* 14-day horizontal strip */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 pt-1 no-scrollbar">
          {pastDates.map((item) => {
            const dayRec = allRecords[item.dateStr];
            const hasData = dayRec && (dayRec.waterMl > 0 || dayRec.steps > 0 || dayRec.sleepMinutes > 0);
            const dayEval = dayRec ? evaluateHabitCompletion(dayRec, settings) : null;

            return (
              <button
                key={item.dateStr}
                onClick={() => setSelectedDate(item.dateStr)}
                className={`flex flex-col items-center justify-center min-w-[46px] py-2 px-1 rounded-xl transition-all ${
                  item.isSelected
                    ? 'bg-emerald-500 text-slate-950 font-bold shadow-md shadow-emerald-500/20'
                    : 'bg-slate-800/80 hover:bg-slate-700 text-slate-400'
                }`}
              >
                <span className="text-[10px] uppercase font-medium">{item.dayName}</span>
                <span className="text-sm font-mono font-bold mt-0.5">{item.dayNum}</span>
                <div className="mt-1 flex gap-0.5">
                  <div
                    className={`w-1.5 h-1.5 rounded-full ${
                      item.isSelected
                        ? 'bg-slate-950'
                        : dayEval?.isConsistentDay
                        ? 'bg-emerald-400'
                        : hasData
                        ? 'bg-amber-400'
                        : 'bg-slate-600'
                    }`}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Day Detail Card */}
      <div className="bg-[#12141c] border border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div>
            <span className="text-xs text-slate-400">Total Habits Hit</span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-mono font-bold text-slate-100">
                {evaluation.totalCompleted}
              </span>
              <span className="text-sm font-mono text-slate-400">/ 8</span>
              {evaluation.isConsistentDay && (
                <span className="ml-2 text-xs font-semibold text-emerald-400 bg-emerald-500/15 px-2 py-0.5 rounded-full">
                  Consistent Day
                </span>
              )}
            </div>
          </div>

          <button
            onClick={handleOpenEdit}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 border border-slate-700/60 transition-colors"
          >
            <Edit3 className="w-4 h-4 text-emerald-400" />
            <span>Edit Day</span>
          </button>
        </div>

        {/* Detailed Metrics List */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
          {/* Water */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-slate-800/80">
            <div className="flex items-center gap-2 text-slate-300">
              <Droplets className="w-4 h-4 text-cyan-400" />
              <span>Water</span>
            </div>
            <div className="flex items-center gap-1.5 font-mono">
              <span className="text-slate-100 font-bold">
                {(currentSelectedRec.waterMl / 1000).toFixed(2)} L
              </span>
              <span className="text-slate-500">/ {(settings.waterTargetMl / 1000).toFixed(1)}L</span>
              {evaluation.waterDone ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <XCircle className="w-3.5 h-3.5 text-slate-600" />
              )}
            </div>
          </div>

          {/* Protein */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-slate-800/80">
            <div className="flex items-center gap-2 text-slate-300">
              <Beef className="w-4 h-4 text-amber-400" />
              <span>Protein</span>
            </div>
            <div className="flex items-center gap-1.5 font-mono">
              <span className="text-slate-100 font-bold">{currentSelectedRec.proteinGrams}g</span>
              <span className="text-slate-500">/ {settings.proteinTargetGrams}g</span>
              {evaluation.proteinDone ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <XCircle className="w-3.5 h-3.5 text-slate-600" />
              )}
            </div>
          </div>

          {/* Meals */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-slate-800/80">
            <div className="flex items-center gap-2 text-slate-300">
              <Utensils className="w-4 h-4 text-emerald-400" />
              <span>Meals</span>
            </div>
            <div className="flex items-center gap-2 font-mono">
              <span className="text-slate-200">
                {[
                  currentSelectedRec.breakfast && 'B',
                  currentSelectedRec.lunch && 'L',
                  currentSelectedRec.dinner && 'D',
                ]
                  .filter(Boolean)
                  .join(' · ') || 'None'}
              </span>
              {evaluation.mealsDone ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <XCircle className="w-3.5 h-3.5 text-slate-600" />
              )}
            </div>
          </div>

          {/* Steps */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-slate-800/80">
            <div className="flex items-center gap-2 text-slate-300">
              <Footprints className="w-4 h-4 text-teal-400" />
              <span>Steps</span>
            </div>
            <div className="flex items-center gap-1.5 font-mono">
              <span className="text-slate-100 font-bold">
                {currentSelectedRec.steps.toLocaleString()}
              </span>
              <span className="text-slate-500">/ {settings.stepTarget.toLocaleString()}</span>
              {evaluation.stepsDone ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <XCircle className="w-3.5 h-3.5 text-slate-600" />
              )}
            </div>
          </div>

          {/* Walking Duration */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-slate-800/80">
            <div className="flex items-center gap-2 text-slate-300">
              <Footprints className="w-4 h-4 text-teal-400" />
              <span>Walking</span>
            </div>
            <div className="flex items-center gap-1.5 font-mono">
              <span className="text-slate-100 font-bold">{currentSelectedRec.walkingMinutes}m</span>
              <span className="text-slate-500">/ {settings.walkingTargetMinutes}m</span>
              {evaluation.walkingDone ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <XCircle className="w-3.5 h-3.5 text-slate-600" />
              )}
            </div>
          </div>

          {/* Sleep */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-slate-800/80">
            <div className="flex items-center gap-2 text-slate-300">
              <Moon className="w-4 h-4 text-purple-400" />
              <span>Sleep</span>
            </div>
            <div className="flex items-center gap-1.5 font-mono">
              <span className="text-slate-100 font-bold">
                {Math.floor(currentSelectedRec.sleepMinutes / 60)}h{' '}
                {currentSelectedRec.sleepMinutes % 60}m
              </span>
              {evaluation.sleepDone ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <XCircle className="w-3.5 h-3.5 text-slate-600" />
              )}
            </div>
          </div>

          {/* Editing Breaks */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-slate-800/80">
            <div className="flex items-center gap-2 text-slate-300">
              <Coffee className="w-4 h-4 text-indigo-400" />
              <span>Editing Breaks</span>
            </div>
            <div className="flex items-center gap-1.5 font-mono">
              <span className="text-slate-100 font-bold">{currentSelectedRec.editingBreaks}</span>
              <span className="text-slate-500">/ {settings.editingBreakTarget}</span>
              {evaluation.breaksDone ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <XCircle className="w-3.5 h-3.5 text-slate-600" />
              )}
            </div>
          </div>

          {/* Daylight */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-slate-800/80">
            <div className="flex items-center gap-2 text-slate-300">
              <Sun className="w-4 h-4 text-amber-400" />
              <span>Daylight</span>
            </div>
            <div className="flex items-center gap-1.5 font-mono">
              <span className="text-slate-100 font-bold">
                {currentSelectedRec.daylight ? 'Completed' : 'Skipped'}
              </span>
              {evaluation.daylightDone ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <XCircle className="w-3.5 h-3.5 text-slate-600" />
              )}
            </div>
          </div>
        </div>

        {/* Optional Notes */}
        {currentSelectedRec.notes && (
          <div className="pt-2 text-xs text-slate-400 italic">
            "{currentSelectedRec.notes}"
          </div>
        )}
      </div>

      {/* Historical Edit Modal */}
      <Modal
        isOpen={isEditing}
        onClose={() => setIsEditing(false)}
        title={`Edit Record — ${selectedDate}`}
      >
        <form onSubmit={handleSaveEdit} className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
          {/* Water */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Water (ml)</label>
            <input
              type="number"
              value={editFormData.waterMl}
              onChange={(e) =>
                setEditFormData({ ...editFormData, waterMl: parseInt(e.target.value, 10) || 0 })
              }
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 font-mono text-sm"
            />
          </div>

          {/* Protein */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Protein (grams)</label>
            <input
              type="number"
              value={editFormData.proteinGrams}
              onChange={(e) =>
                setEditFormData({ ...editFormData, proteinGrams: parseInt(e.target.value, 10) || 0 })
              }
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 font-mono text-sm"
            />
          </div>

          {/* Steps */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Steps</label>
            <input
              type="number"
              value={editFormData.steps}
              onChange={(e) =>
                setEditFormData({ ...editFormData, steps: parseInt(e.target.value, 10) || 0 })
              }
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 font-mono text-sm"
            />
          </div>

          {/* Walking minutes */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Walking / Cardio (minutes)
            </label>
            <input
              type="number"
              value={editFormData.walkingMinutes}
              onChange={(e) =>
                setEditFormData({
                  ...editFormData,
                  walkingMinutes: parseInt(e.target.value, 10) || 0,
                })
              }
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 font-mono text-sm"
            />
          </div>

          {/* Sleep minutes */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Sleep Duration (minutes, e.g. 450 = 7.5h)
            </label>
            <input
              type="number"
              value={editFormData.sleepMinutes}
              onChange={(e) =>
                setEditFormData({
                  ...editFormData,
                  sleepMinutes: parseInt(e.target.value, 10) || 0,
                })
              }
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 font-mono text-sm"
            />
          </div>

          {/* Editing Breaks */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Editing Breaks</label>
            <input
              type="number"
              value={editFormData.editingBreaks}
              onChange={(e) =>
                setEditFormData({
                  ...editFormData,
                  editingBreaks: parseInt(e.target.value, 10) || 0,
                })
              }
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 font-mono text-sm"
            />
          </div>

          {/* Meals */}
          <div>
            <span className="block text-xs font-medium text-slate-300 mb-1.5">Meals Logged</span>
            <div className="flex gap-2">
              {(['breakfast', 'lunch', 'dinner'] as const).map((m) => (
                <label
                  key={m}
                  className="flex items-center gap-1.5 text-xs text-slate-300 capitalize cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={editFormData[m]}
                    onChange={(e) => setEditFormData({ ...editFormData, [m]: e.target.checked })}
                    className="rounded bg-slate-900 border-slate-700 text-emerald-500"
                  />
                  <span>{m}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Daylight */}
          <div>
            <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={editFormData.daylight}
                onChange={(e) => setEditFormData({ ...editFormData, daylight: e.target.checked })}
                className="rounded bg-slate-900 border-slate-700 text-amber-500"
              />
              <span>Got natural daylight</span>
            </label>
          </div>

          <div className="flex gap-2 justify-end pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="px-4 py-2.5 rounded-xl text-xs font-medium text-slate-400 hover:text-slate-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-emerald-500 text-slate-950 hover:bg-emerald-400 transition-colors"
            >
              Save Changes
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
