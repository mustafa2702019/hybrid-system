import { motion } from 'framer-motion';
import { useSystemStore } from '../../store/systemStore';
import type { DailyRecord } from '../../types';

interface Props {
  todayRecord: Partial<DailyRecord> | null;
  completion: number;
}

export default function StatusPanel({ todayRecord, completion }: Props) {
  const { currentStage, setTab } = useSystemStore();

  const checks = currentStage === 1 ? [
    { key: 'wakeAdherence', label: 'Wake Time', done: !!todayRecord?.wakeAdherence },
    { key: 'training', label: 'Training', done: !!todayRecord?.training },
    { key: 'observationComplete', label: 'Observation', done: !!todayRecord?.observationComplete },
    { key: 'microSkillComplete', label: 'Micro-Skill', done: !!todayRecord?.microSkillComplete },
    { key: 'journalComplete', label: 'Journal', done: !!todayRecord?.journalComplete },
    { key: 'phoneBoundary', label: 'Phone Boundary', done: !!todayRecord?.phoneBoundary },
  ] : currentStage === 2 ? [
    { key: 'training', label: 'Training', done: !!todayRecord?.training },
    { key: 'observationComplete', label: 'Observation', done: !!todayRecord?.observationComplete },
    { key: 'influenceAttempt', label: 'Influence Test', done: !!todayRecord?.influenceAttempt },
    { key: 'emotionalControl', label: 'Emotional Control', done: !!todayRecord?.emotionalControl },
    { key: 'journalComplete', label: 'Journal', done: !!todayRecord?.journalComplete },
  ] : [
    { key: 'training', label: 'Training', done: !!todayRecord?.training },
    { key: 'chaosSession', label: 'Chaos Session', done: !!todayRecord?.chaosSession },
    { key: 'journalComplete', label: 'System Log', done: !!todayRecord?.journalComplete },
  ];

  const done = checks.filter(c => c.done).length;
  const dayMode = todayRecord?.dayMode || 'green';

  const modeColors: Record<string, string> = {
    green: '#39ff14',
    yellow: '#ffd700',
    red: '#ff3333',
  };

  return (
    <motion.div
      className="system-panel p-4"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="system-font text-xs text-white/50 tracking-widest">TODAY'S STATUS</div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: modeColors[dayMode], boxShadow: `0 0 6px ${modeColors[dayMode]}` }} />
          <span className="system-font text-xs uppercase" style={{ color: modeColors[dayMode] }}>{dayMode}</span>
        </div>
      </div>

      {/* Completion ring + count */}
      <div className="flex items-center gap-4 mb-4">
        <div className="relative w-16 h-16 flex-shrink-0">
          <svg className="progress-ring" width="64" height="64" viewBox="0 0 64 64">
            <circle cx="32" cy="32" r="28" fill="none" stroke="#1a1a3e" strokeWidth="4" />
            <motion.circle
              cx="32" cy="32" r="28" fill="none"
              stroke="#00d4ff" strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={`${2 * Math.PI * 28}`}
              initial={{ strokeDashoffset: 2 * Math.PI * 28 }}
              animate={{ strokeDashoffset: 2 * Math.PI * 28 * (1 - completion) }}
              transition={{ duration: 1, ease: 'easeOut', delay: 0.5 }}
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="system-font text-white text-sm font-bold">{Math.round(completion * 100)}%</span>
          </div>
        </div>
        <div>
          <div className="text-white text-2xl font-bold system-font">{done}<span className="text-white/30 text-lg">/{checks.length}</span></div>
          <div className="text-white/40 text-xs mono-font">tasks complete</div>
        </div>
      </div>

      {/* Task checklist preview */}
      <div className="grid grid-cols-2 gap-1.5 mb-3">
        {checks.map((c, i) => (
          <motion.div
            key={c.key}
            className="flex items-center gap-2 py-1.5 px-2 rounded"
            style={{ background: c.done ? '#00d4ff0a' : '#ffffff05' }}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 * i }}
          >
            <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${c.done ? 'bg-system-neon' : 'bg-white/15'}`}
              style={c.done ? { boxShadow: '0 0 4px #00d4ff' } : {}} />
            <span className={`text-xs truncate ${c.done ? 'text-white/80' : 'text-white/30'}`}>{c.label}</span>
          </motion.div>
        ))}
      </div>

      <button
        onClick={() => setTab('tasks')}
        className="w-full btn-system text-xs py-2"
      >
        OPEN TASK TERMINAL →
      </button>
    </motion.div>
  );
}
