import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Play, Pause, RotateCcw, Coffee } from 'lucide-react';
import { useSettings } from '../../../context/SettingsContext';
import { useReducedMotion } from '../../../hooks/useReducedMotion';
import Button from '../../ui/Button';

const playSound = () => {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.value = 880;
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
    osc.start();
    osc.stop(ctx.currentTime + 0.5);
  } catch {
    // audio not available
  }
};

const PomodoroTab = ({ task, onSave }) => {
  const { settings } = useSettings();
  const reducedMotion = useReducedMotion();
  const [mode, setMode] = useState('work');
  const [secondsLeft, setSecondsLeft] = useState(settings.pomodoroWork * 60);
  const [running, setRunning] = useState(false);
  const [customWork, setCustomWork] = useState(settings.pomodoroWork);
  const [customBreak, setCustomBreak] = useState(settings.pomodoroShortBreak);
  const intervalRef = useRef(null);

  const durations = useMemo(
    () => ({
      work: customWork * 60,
      short_break: customBreak * 60,
      long_break: settings.pomodoroLongBreak * 60,
    }),
    [customWork, customBreak, settings.pomodoroLongBreak]
  );

  const sessions = task.pomodoroSessions || [];
  const workSessions = sessions.filter((s) => s.type === 'work');

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const weekStart = new Date(todayStart);
  weekStart.setDate(weekStart.getDate() - weekStart.getDay());

  const todayCount = workSessions.filter((s) => new Date(s.completedAt) >= todayStart).length;
  const weeklyCount = workSessions.filter((s) => new Date(s.completedAt) >= weekStart).length;
  const totalMinutes = workSessions.reduce((sum, s) => sum + (s.duration || 25), 0);

  const totalSeconds = durations[mode];
  const progress = 1 - secondsLeft / totalSeconds;

  const completeSession = useCallback(async () => {
    if (settings.soundEnabled) playSound();

    if (mode === 'work') {
      const newSession = {
        duration: customWork,
        completedAt: new Date().toISOString(),
        type: 'work',
      };
      await onSave({
        pomodoroSessions: [...sessions, newSession],
      });
      setMode('short_break');
      setSecondsLeft(customBreak * 60);
    } else {
      setMode('work');
      setSecondsLeft(customWork * 60);
    }
    setRunning(false);
  }, [mode, customWork, customBreak, onSave, sessions, settings.soundEnabled]);

  useEffect(() => {
    if (!running) {
      clearInterval(intervalRef.current);
      return undefined;
    }

    intervalRef.current = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          completeSession();
          return 0;
        }
        return s - 1;
      });
    }, 1000);

    return () => clearInterval(intervalRef.current);
  }, [running, completeSession]);

  const reset = () => {
    setRunning(false);
    setSecondsLeft(durations[mode]);
  };

  const formatTime = (s) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  };

  const circumference = 2 * Math.PI * 88;
  const strokeDashoffset = circumference * (1 - progress);

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-center">
        <div className="relative w-48 h-48">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 200 200">
            <circle cx="100" cy="100" r="88" fill="none" stroke="var(--color-border)" strokeWidth="8" />
            <motion.circle
              cx="100"
              cy="100"
              r="88"
              fill="none"
              stroke="var(--color-primary)"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              animate={{ strokeDashoffset: reducedMotion ? strokeDashoffset : strokeDashoffset }}
              transition={{ duration: 0.3 }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-bold tabular-nums text-text">{formatTime(secondsLeft)}</span>
            <span className="text-xs text-text-secondary capitalize mt-1">
              {mode === 'work' ? 'Focus' : 'Break'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 mt-6">
          {!running ? (
            <Button icon={Play} onClick={() => setRunning(true)}>
              Start
            </Button>
          ) : (
            <Button icon={Pause} variant="secondary" onClick={() => setRunning(false)}>
              Pause
            </Button>
          )}
          {running && (
            <Button icon={Play} variant="secondary" onClick={() => setRunning(true)}>
              Resume
            </Button>
          )}
          <Button icon={RotateCcw} variant="ghost" onClick={reset}>
            Reset
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Today', value: todayCount },
          { label: 'This Week', value: weeklyCount },
          { label: 'Total Sessions', value: workSessions.length },
          { label: 'Focus Time', value: `${totalMinutes}m` },
        ].map(({ label, value }) => (
          <div key={label} className="p-3 rounded-xl bg-background border border-border text-center">
            <p className="text-lg font-bold text-text">{value}</p>
            <p className="text-xs text-text-secondary">{label}</p>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-4 p-4 rounded-xl bg-background border border-border">
        <Coffee size={18} className="text-text-secondary shrink-0" />
        <div className="flex flex-wrap gap-3 flex-1">
          <label className="text-xs text-text-secondary">
            Work (min)
            <input
              type="number"
              min={5}
              max={60}
              value={customWork}
              onChange={(e) => {
                setCustomWork(Number(e.target.value));
                if (mode === 'work' && !running) setSecondsLeft(Number(e.target.value) * 60);
              }}
              className="block w-16 mt-1 px-2 py-1 rounded-lg border border-border text-sm"
            />
          </label>
          <label className="text-xs text-text-secondary">
            Break (min)
            <input
              type="number"
              min={1}
              max={30}
              value={customBreak}
              onChange={(e) => setCustomBreak(Number(e.target.value))}
              className="block w-16 mt-1 px-2 py-1 rounded-lg border border-border text-sm"
            />
          </label>
        </div>
      </div>
    </div>
  );
};

export default PomodoroTab;
