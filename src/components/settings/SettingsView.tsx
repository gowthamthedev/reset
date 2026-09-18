import React, { useState } from 'react';
import {
  Download,
  Upload,
  RotateCcw,
  Sliders,
  Sparkles,
  Database,
  ArrowLeft,
  AlertTriangle,
  FileCode,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Modal } from '../common/Modal';

export const SettingsView: React.FC = () => {
  const {
    settings,
    updateSettings,
    setActiveTab,
    exportData,
    importData,
    loadSampleHistory,
    resetAllData,
    showToast,
  } = useApp();

  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [importJsonText, setImportJsonText] = useState('');

  const handleExport = () => {
    const dataStr = exportData();
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `reset-data-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('Exported backup JSON successfully.', 'success');
  };

  const handleImportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!importJsonText.trim()) return;
    const res = importData(importJsonText);
    if (res.success) {
      setShowImportModal(false);
      setImportJsonText('');
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        const res = importData(content);
        if (res.success) {
          setShowImportModal(false);
        }
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-4 pb-24 animate-in fade-in duration-200">
      {/* Back to Home / Header */}
      <div className="flex items-center justify-between bg-[#12141c] border border-slate-800 rounded-2xl p-4">
        <button
          onClick={() => setActiveTab('home')}
          className="flex items-center gap-2 text-xs font-semibold text-slate-300 hover:text-white"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </button>
        <h2 className="text-sm font-bold text-slate-100">Settings & Configuration</h2>
      </div>

      {/* Target Customization */}
      <section className="bg-[#12141c] border border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Sliders className="w-4 h-4 text-emerald-400" />
          <h3 className="text-sm font-semibold text-slate-200">Daily Baseline Targets</h3>
        </div>

        <div className="space-y-3.5 text-xs">
          {/* Water Target */}
          <div>
            <div className="flex justify-between mb-1.5 text-slate-300">
              <span>Water Target</span>
              <span className="font-mono font-bold text-slate-100">
                {(settings.waterTargetMl / 1000).toFixed(1)} L ({settings.waterTargetMl} ml)
              </span>
            </div>
            <input
              type="range"
              min="1000"
              max="4500"
              step="250"
              value={settings.waterTargetMl}
              onChange={(e) => updateSettings({ waterTargetMl: parseInt(e.target.value, 10) })}
              className="w-full accent-cyan-500 bg-slate-800 h-1.5 rounded-lg cursor-pointer"
            />
          </div>

          {/* Protein Target */}
          <div>
            <div className="flex justify-between mb-1.5 text-slate-300">
              <span>Protein Target</span>
              <span className="font-mono font-bold text-slate-100">{settings.proteinTargetGrams} g</span>
            </div>
            <input
              type="range"
              min="50"
              max="200"
              step="5"
              value={settings.proteinTargetGrams}
              onChange={(e) => updateSettings({ proteinTargetGrams: parseInt(e.target.value, 10) })}
              className="w-full accent-amber-500 bg-slate-800 h-1.5 rounded-lg cursor-pointer"
            />
          </div>

          {/* Steps Target */}
          <div>
            <div className="flex justify-between mb-1.5 text-slate-300">
              <span>Steps Target</span>
              <span className="font-mono font-bold text-slate-100">
                {settings.stepTarget.toLocaleString()} steps
              </span>
            </div>
            <input
              type="range"
              min="3000"
              max="15000"
              step="500"
              value={settings.stepTarget}
              onChange={(e) => updateSettings({ stepTarget: parseInt(e.target.value, 10) })}
              className="w-full accent-emerald-500 bg-slate-800 h-1.5 rounded-lg cursor-pointer"
            />
          </div>

          {/* Walking Target */}
          <div>
            <div className="flex justify-between mb-1.5 text-slate-300">
              <span>Walking / Cardio Target</span>
              <span className="font-mono font-bold text-slate-100">
                {settings.walkingTargetMinutes} minutes
              </span>
            </div>
            <input
              type="range"
              min="10"
              max="90"
              step="5"
              value={settings.walkingTargetMinutes}
              onChange={(e) => updateSettings({ walkingTargetMinutes: parseInt(e.target.value, 10) })}
              className="w-full accent-teal-500 bg-slate-800 h-1.5 rounded-lg cursor-pointer"
            />
          </div>

          {/* Sleep Target */}
          <div>
            <div className="flex justify-between mb-1.5 text-slate-300">
              <span>Sleep Target Duration</span>
              <span className="font-mono font-bold text-slate-100">
                {Math.floor(settings.sleepTargetMinutes / 60)}h {settings.sleepTargetMinutes % 60}m
              </span>
            </div>
            <input
              type="range"
              min="360"
              max="600"
              step="15"
              value={settings.sleepTargetMinutes}
              onChange={(e) => updateSettings({ sleepTargetMinutes: parseInt(e.target.value, 10) })}
              className="w-full accent-purple-500 bg-slate-800 h-1.5 rounded-lg cursor-pointer"
            />
          </div>

          {/* Editing Breaks Target */}
          <div>
            <div className="flex justify-between mb-1.5 text-slate-300">
              <span>Editing Movement Breaks</span>
              <span className="font-mono font-bold text-slate-100">
                {settings.editingBreakTarget} breaks / day
              </span>
            </div>
            <input
              type="range"
              min="1"
              max="8"
              step="1"
              value={settings.editingBreakTarget}
              onChange={(e) => updateSettings({ editingBreakTarget: parseInt(e.target.value, 10) })}
              className="w-full accent-indigo-500 bg-slate-800 h-1.5 rounded-lg cursor-pointer"
            />
          </div>
        </div>
      </section>

      {/* Editor Focus Timer Settings */}
      <section className="bg-[#12141c] border border-slate-800 rounded-2xl p-5 space-y-3">
        <h3 className="text-sm font-semibold text-slate-200">Editor Pacing Interval</h3>
        <p className="text-xs text-slate-400">
          How often you prefer to take a quick 3–5 min eye and posture reset during editing sprints.
        </p>

        <div className="grid grid-cols-3 gap-2 pt-1">
          {[30, 45, 60].map((mins) => (
            <button
              key={mins}
              onClick={() => updateSettings({ breakTimerIntervalMinutes: mins })}
              className={`py-2 px-3 rounded-xl border text-xs font-semibold transition-colors ${
                settings.breakTimerIntervalMinutes === mins
                  ? 'bg-indigo-600 text-white border-indigo-500 shadow-sm shadow-indigo-500/20'
                  : 'bg-slate-800/80 text-slate-300 border-slate-700/60 hover:bg-slate-700'
              }`}
            >
              Every {mins} min
            </button>
          ))}
        </div>
      </section>

      {/* Gamification Controls */}
      <section className="bg-[#12141c] border border-slate-800 rounded-2xl p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <h3 className="text-sm font-semibold text-slate-200">Gamification Intensity</h3>
        </div>
        <p className="text-xs text-slate-400">
          Toggle motivational feedback systems according to your personal preference.
        </p>

        <div className="space-y-3 pt-1">
          {/* Master switch */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/70 border border-slate-800">
            <div>
              <span className="text-xs font-semibold text-slate-200">Enable Gamification</span>
              <p className="text-[11px] text-slate-400">Master switch for secondary reward systems</p>
            </div>
            <input
              type="checkbox"
              checked={settings.gamificationEnabled}
              onChange={(e) => updateSettings({ gamificationEnabled: e.target.checked })}
              className="w-4 h-4 rounded text-emerald-500 accent-emerald-500 cursor-pointer"
            />
          </div>

          {settings.gamificationEnabled && (
            <div className="space-y-2 pl-2 border-l border-slate-800">
              <div className="flex items-center justify-between py-1 text-xs">
                <span className="text-slate-300">Show XP & Levels</span>
                <input
                  type="checkbox"
                  checked={settings.xpEnabled}
                  onChange={(e) => updateSettings({ xpEnabled: e.target.checked })}
                  className="w-4 h-4 rounded text-emerald-500 accent-emerald-500 cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between py-1 text-xs">
                <span className="text-slate-300">Show Streaks</span>
                <input
                  type="checkbox"
                  checked={settings.streaksEnabled}
                  onChange={(e) => updateSettings({ streaksEnabled: e.target.checked })}
                  className="w-4 h-4 rounded text-emerald-500 accent-emerald-500 cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between py-1 text-xs">
                <span className="text-slate-300">Weekly Challenges</span>
                <input
                  type="checkbox"
                  checked={settings.challengesEnabled}
                  onChange={(e) => updateSettings({ challengesEnabled: e.target.checked })}
                  className="w-4 h-4 rounded text-emerald-500 accent-emerald-500 cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between py-1 text-xs">
                <span className="text-slate-300">Achievement Alerts</span>
                <input
                  type="checkbox"
                  checked={settings.achievementNotificationsEnabled}
                  onChange={(e) =>
                    updateSettings({ achievementNotificationsEnabled: e.target.checked })
                  }
                  className="w-4 h-4 rounded text-emerald-500 accent-emerald-500 cursor-pointer"
                />
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Data Management & Testing Tools */}
      <section className="bg-[#12141c] border border-slate-800 rounded-2xl p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Database className="w-4 h-4 text-cyan-400" />
          <h3 className="text-sm font-semibold text-slate-200">Data Management</h3>
        </div>
        <p className="text-xs text-slate-400">
          All data is private and saved locally in your browser storage.
        </p>

        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            onClick={handleExport}
            className="flex items-center justify-center gap-1.5 p-3 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-xs font-semibold text-slate-200 border border-slate-700/60 transition-colors"
          >
            <Download className="w-4 h-4 text-cyan-400" />
            <span>Export Backup</span>
          </button>

          <button
            onClick={() => setShowImportModal(true)}
            className="flex items-center justify-center gap-1.5 p-3 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-xs font-semibold text-slate-200 border border-slate-700/60 transition-colors"
          >
            <Upload className="w-4 h-4 text-emerald-400" />
            <span>Import JSON</span>
          </button>
        </div>

        {/* Demo Data Button */}
        <div className="pt-2">
          <button
            onClick={loadSampleHistory}
            className="w-full flex items-center justify-center gap-2 p-3 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-xs font-semibold transition-colors"
          >
            <FileCode className="w-4 h-4" />
            <span>Load 14-Day Realistic Editor History</span>
          </button>
          <p className="text-[11px] text-slate-500 mt-1 text-center">
            Instantly populates 14 days of realistic trends to preview graphs and progress.
          </p>
        </div>

        {/* Reset Data Danger Zone */}
        <div className="pt-3 border-t border-slate-800">
          <button
            onClick={() => setShowResetConfirm(true)}
            className="w-full flex items-center justify-center gap-1.5 p-3 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 text-xs font-semibold transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset All App Data</span>
          </button>
        </div>
      </section>

      {/* Confirmation Modal for Reset */}
      <Modal
        isOpen={showResetConfirm}
        onClose={() => setShowResetConfirm(false)}
        title="Confirm Data Reset"
      >
        <div className="space-y-4">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 text-xs">
            <AlertTriangle className="w-5 h-5 shrink-0" />
            <p>
              This will erase all daily logs, streaks, and targets stored in your browser. This action
              cannot be undone unless you exported a backup.
            </p>
          </div>

          <div className="flex gap-2 justify-end pt-2">
            <button
              onClick={() => setShowResetConfirm(false)}
              className="px-4 py-2.5 rounded-xl text-xs font-medium text-slate-400 hover:text-slate-200"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                resetAllData();
                setShowResetConfirm(false);
              }}
              className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-red-600 hover:bg-red-500 text-white transition-colors"
            >
              Yes, Reset Everything
            </button>
          </div>
        </div>
      </Modal>

      {/* Import Modal */}
      <Modal isOpen={showImportModal} onClose={() => setShowImportModal(false)} title="Import Data">
        <form onSubmit={handleImportSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Upload JSON backup file
            </label>
            <input
              type="file"
              accept=".json"
              onChange={handleFileUpload}
              className="block w-full text-xs text-slate-400 file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-slate-800 file:text-slate-200 hover:file:bg-slate-700 cursor-pointer"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Or paste JSON data
            </label>
            <textarea
              rows={5}
              placeholder="Paste exported backup JSON here..."
              value={importJsonText}
              onChange={(e) => setImportJsonText(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-slate-100 font-mono text-xs focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div className="flex gap-2 justify-end pt-2">
            <button
              type="button"
              onClick={() => setShowImportModal(false)}
              className="px-4 py-2.5 rounded-xl text-xs font-medium text-slate-400 hover:text-slate-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!importJsonText.trim()}
              className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-emerald-500 text-slate-950 disabled:opacity-40 hover:bg-emerald-400 transition-colors"
            >
              Restore Data
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
