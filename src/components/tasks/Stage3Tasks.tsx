import { motion } from 'framer-motion';
import TaskCard from './TaskCard';
import type { DailyRecord, DayMode } from '../../types';

interface Props {
  record: Partial<DailyRecord>;
  update: (data: Partial<DailyRecord>) => void;
  dayMode: DayMode;
}

export default function Stage3Tasks({ record, update, dayMode }: Props) {
  return (
    <motion.div className="space-y-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div className="system-font text-xs text-white/40 tracking-widest">STAGE 3 — HIGH-STAKES ADAPTATION</div>

      {/* Physical Maintenance */}
      <TaskCard title="PHYSICAL MAINTENANCE" subtitle="5 sessions/week" color="#ff6b35" completed={!!record.training} xp={10}>
        <div className="space-y-3">
          <div className="p-3 rounded bg-orange-400/5 border border-orange-400/20 text-sm text-white/50">
            Recommended: Strength 3× + Cardio 2×
          </div>
          <textarea className="w-full p-2 rounded text-sm min-h-[60px] resize-none"
            placeholder="Session details..."
            value={record.trainingNotes || ''}
            onChange={e => update({ trainingNotes: e.target.value })} />
          <button onClick={() => update({ training: !record.training })}
            className={`w-full btn-system ${record.training ? 'border-orange-400 text-orange-400' : ''}`}>
            {record.training ? '✓ MAINTENANCE DONE' : 'LOG SESSION'}
          </button>
        </div>
      </TaskCard>

      {/* Chaos Adaptation */}
      <TaskCard title="CHAOS ADAPTATION" subtitle="2 sessions/week" color="#ff3333" completed={!!record.chaosSession} xp={20} defaultOpen>
        <div className="space-y-3">
          <div className="p-3 rounded bg-red-400/5 border border-red-400/20">
            <div className="system-font text-red-400 text-xs mb-2">CHAOS EXPOSURE PROTOCOL</div>
            <div className="text-white/50 text-sm">Deliberately enter unpredictable, high-pressure situations. Maintain composure.</div>
          </div>
          <div>
            <label className="mono-font text-xs text-white/40 block mb-1">CALM % (how composed were you?)</label>
            <div className="flex items-center gap-3">
              <input type="range" min="0" max="100" step="5"
                value={record.calmPercent ?? 50}
                onChange={e => update({ calmPercent: parseInt(e.target.value) })}
                className="flex-1" />
              <div className="system-font text-red-400 font-bold w-12 text-right">{record.calmPercent ?? 50}%</div>
            </div>
          </div>
          <button onClick={() => update({ chaosSession: !record.chaosSession })}
            className={`w-full btn-system ${record.chaosSession ? 'border-red-400 text-red-400' : ''}`}>
            {record.chaosSession ? '✓ CHAOS SESSION LOGGED' : 'LOG CHAOS SESSION'}
          </button>
        </div>
      </TaskCard>

      {/* Influence Expansion */}
      <TaskCard title="INFLUENCE EXPANSION" subtitle="Track idea adoption" color="#ffd700" completed={!!record.influenceAttempt} xp={20}>
        <div className="space-y-3">
          <div>
            <label className="mono-font text-xs text-white/40 block mb-1">INFLUENCE TACTIC</label>
            <input className="w-full p-2 rounded text-sm"
              placeholder="Tactic used today..."
              value={record.influenceTactic || ''}
              onChange={e => update({ influenceTactic: e.target.value })} />
          </div>
          <div>
            <label className="mono-font text-xs text-white/40 block mb-1">RESULT</label>
            <div className="flex gap-2">
              {(['success','partial','fail'] as const).map(r => (
                <button key={r} onClick={() => update({ influenceResult: r })}
                  className={`flex-1 py-2 text-xs system-font rounded border transition-all ${
                    record.influenceResult === r
                      ? r === 'success' ? 'border-system-green text-system-green bg-system-green/10'
                        : r === 'fail' ? 'border-red-400 text-red-400 bg-red-400/10'
                        : 'border-yellow-400 text-yellow-400 bg-yellow-400/10'
                      : 'border-system-border text-white/30'
                  }`}>{r.toUpperCase()}</button>
              ))}
            </div>
          </div>
          <button onClick={() => update({ influenceAttempt: !record.influenceAttempt })}
            className={`w-full btn-system ${record.influenceAttempt ? 'border-yellow-400 text-yellow-400' : ''}`}>
            {record.influenceAttempt ? '✓ LOGGED' : 'LOG ATTEMPT'}
          </button>
        </div>
      </TaskCard>

      {/* System Log */}
      <TaskCard title="SYSTEM LOG" subtitle="Ultimate journaling — 5×/week" color="#00d4ff" completed={!!record.journalComplete} xp={10}>
        <div className="space-y-3">
          <div>
            <label className="mono-font text-xs text-white/40 block mb-1">TODAY'S MISSION REPORT</label>
            <textarea className="w-full p-2 rounded text-sm min-h-[120px] resize-none"
              placeholder="Detailed log of actions, decisions, outcomes, lessons..."
              value={record.journalWhatDid || ''}
              onChange={e => update({ journalWhatDid: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mono-font text-xs text-white/40 block mb-1">MOOD</label>
              <div className="flex gap-1">
                {[1,2,3,4,5].map(n => (
                  <button key={n} onClick={() => update({ journalMood: n })}
                    className={`flex-1 py-1.5 system-font text-xs rounded border ${record.journalMood === n ? 'border-system-neon text-system-neon bg-system-neon/10' : 'border-system-border text-white/30'}`}>{n}</button>
                ))}
              </div>
            </div>
            <div>
              <label className="mono-font text-xs text-white/40 block mb-1">STRESS</label>
              <div className="flex gap-1">
                {[1,2,3,4,5].map(n => (
                  <button key={n} onClick={() => update({ journalStress: n })}
                    className={`flex-1 py-1.5 system-font text-xs rounded border ${record.journalStress === n ? 'border-red-400 text-red-400 bg-red-400/10' : 'border-system-border text-white/30'}`}>{n}</button>
                ))}
              </div>
            </div>
          </div>
          <button onClick={() => update({ journalComplete: !record.journalComplete })}
            className={`w-full btn-system ${record.journalComplete ? 'border-system-neon text-system-neon' : ''}`}>
            {record.journalComplete ? '✓ LOG COMMITTED' : 'COMMIT SYSTEM LOG'}
          </button>
        </div>
      </TaskCard>
    </motion.div>
  );
}
