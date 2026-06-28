import { useRef } from 'react';
import { motion } from 'framer-motion';
import { Settings, Download, Upload, Keyboard, Volume2, VolumeX, Sparkles } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { useTaskState, useTaskActions } from '../context/TaskContext';
import { CATEGORY_OPTIONS, PRIORITY_OPTIONS } from '../constants/task';
import Button from '../components/ui/Button';
import { exportTasksCSV, exportTasksJSON, exportTasksPDF, importTasksFromCSV } from '../utils/exportTasks';

const SettingsPage = () => {
  const { settings, updateSettings } = useSettings();
  const { allTasks } = useTaskState();
  const { createTask } = useTaskActions();
  const fileRef = useRef(null);

  const handleImport = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const imported = await importTasksFromCSV(file);
      for (const task of imported) {
        await createTask(task);
      }
    } catch {
      // toast from createTask
    }
    e.target.value = '';
  };

  return (
    <div className="space-y-6 pb-8 max-w-2xl">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-3">
          <Settings size={28} className="text-primary" />
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-text">Settings</h1>
            <p className="text-sm text-text-secondary">Preferences and data management</p>
          </div>
        </div>
      </motion.div>

      <section className="bg-card rounded-[20px] border border-border p-6 shadow-soft space-y-4">
        <h2 className="text-sm font-semibold text-text">Preferences</h2>
        <label className="flex items-center justify-between gap-4 cursor-pointer">
          <span className="text-sm text-text flex items-center gap-2">
            {settings.soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
            Sound effects
          </span>
          <input
            type="checkbox"
            checked={settings.soundEnabled}
            onChange={(e) => updateSettings({ soundEnabled: e.target.checked })}
            className="w-5 h-5 rounded accent-primary"
          />
        </label>
        <label className="flex items-center justify-between gap-4 cursor-pointer">
          <span className="text-sm text-text flex items-center gap-2">
            <Sparkles size={16} />
            Animations
          </span>
          <input
            type="checkbox"
            checked={settings.animationsEnabled !== false}
            onChange={(e) =>
              updateSettings({
                animationsEnabled: e.target.checked,
                reducedAnimations: !e.target.checked,
              })
            }
            className="w-5 h-5 rounded accent-primary"
          />
        </label>
        <label className="flex items-center justify-between gap-4 cursor-pointer">
          <span className="text-sm text-text">Auto-save</span>
          <input
            type="checkbox"
            checked={settings.autoSave !== false}
            onChange={(e) => updateSettings({ autoSave: e.target.checked })}
            className="w-5 h-5 rounded accent-primary"
          />
        </label>
        <label className="flex items-center justify-between gap-4 cursor-pointer">
          <span className="text-sm text-text">Compact mode</span>
          <input
            type="checkbox"
            checked={settings.compactMode}
            onChange={(e) => updateSettings({ compactMode: e.target.checked })}
            className="w-5 h-5 rounded accent-primary"
          />
        </label>
        <div className="grid grid-cols-2 gap-4">
          <label className="space-y-1">
            <span className="text-xs text-text-secondary">Default priority</span>
            <select
              value={settings.defaultPriority}
              onChange={(e) => updateSettings({ defaultPriority: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-border text-sm"
            >
              {PRIORITY_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1">
            <span className="text-xs text-text-secondary">Default category</span>
            <select
              value={settings.defaultCategory}
              onChange={(e) => updateSettings({ defaultCategory: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-border text-sm"
            >
              {CATEGORY_OPTIONS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="grid grid-cols-3 gap-4">
          <label className="space-y-1">
            <span className="text-xs text-text-secondary">Pomodoro (min)</span>
            <input
              type="number"
              min={5}
              max={60}
              value={settings.pomodoroWork}
              onChange={(e) => updateSettings({ pomodoroWork: Number(e.target.value) })}
              className="w-full px-3 py-2 rounded-xl border border-border text-sm"
            />
          </label>
          <label className="space-y-1">
            <span className="text-xs text-text-secondary">Daily goal</span>
            <input
              type="number"
              min={1}
              max={20}
              value={settings.dailyGoal}
              onChange={(e) => updateSettings({ dailyGoal: Number(e.target.value) })}
              className="w-full px-3 py-2 rounded-xl border border-border text-sm"
            />
          </label>
          <label className="space-y-1">
            <span className="text-xs text-text-secondary">Weekly goal</span>
            <input
              type="number"
              min={1}
              max={100}
              value={settings.weeklyGoal}
              onChange={(e) => updateSettings({ weeklyGoal: Number(e.target.value) })}
              className="w-full px-3 py-2 rounded-xl border border-border text-sm"
            />
          </label>
        </div>
      </section>

      <section className="bg-card rounded-[20px] border border-border p-6 shadow-soft space-y-3">
        <h2 className="text-sm font-semibold text-text flex items-center gap-2">
          <Download size={16} /> Export & Import
        </h2>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" size="sm" onClick={() => exportTasksCSV(allTasks)}>
            Export CSV
          </Button>
          <Button variant="secondary" size="sm" onClick={() => exportTasksJSON(allTasks)}>
            Export JSON
          </Button>
          <Button variant="secondary" size="sm" onClick={() => exportTasksPDF(allTasks)}>
            Export PDF
          </Button>
          <Button variant="secondary" size="sm" icon={Upload} onClick={() => fileRef.current?.click()}>
            Import CSV
          </Button>
          <input ref={fileRef} type="file" accept=".csv" className="hidden" onChange={handleImport} />
        </div>
      </section>

      <section className="bg-card rounded-[20px] border border-border p-6 shadow-soft">
        <h2 className="text-sm font-semibold text-text flex items-center gap-2 mb-4">
          <Keyboard size={16} /> Keyboard Shortcuts
        </h2>
        <p className="text-sm text-text-secondary">
          Press <kbd className="px-1.5 py-0.5 bg-background rounded border border-border text-xs">?</kbd> anywhere to
          view all shortcuts.
        </p>
      </section>
    </div>
  );
};

export default SettingsPage;
