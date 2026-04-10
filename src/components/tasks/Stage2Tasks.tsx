import { motion } from 'framer-motion';
import TaskCard from './TaskCard';
import type { DailyRecord, DayMode } from '../../types';
import { INFLUENCE_THEMES } from '../../utils/scoring';

interface Props {
  record: Partial<DailyRecord>;
  update: (data: Partial<DailyRecord>) => void;
  dayMode: DayMode;
}

export default function Stage2Tasks({ record, update, dayMode }: Props) {
  const month = new Date().getMonth() % 4 + 1;
  const influenceTheme = INFLUENCE_THEMES[month];

  return (
    <motion.div className="space-y-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div className="system-font text-xs text-white/40 tracking-widest">STAGE 2 — STRATEGY & CONTROL</div>

      {/* Training Continuation */}
      <TaskCard title="PHYSICAL TRAINING" subtitle="4–5 sessions/week" color="#00d4ff" completed={!!record.training} xp={10}>
        <div className="space-y-3">
          <textarea className="w-full p-2 rounded text-sm min-h-[60px] resize-none"
            placeholder="Session notes..."
            value={record.trainingNotes || ''}
            onChange={e => update({ trainingNotes: e.target.value })} />
          <button onClick={() => update({ training: !record.training })}
            className={`w-full btn-system ${record.training ? 'border-system-neon text-system-neon' : ''}`}>
            {record.training ? '✓ SESSION COMPLETE' : 'LOG SESSION'}
          </button>
        </div>
      </TaskCard>

      {/* Emotional Control */}
      <TaskCard title="EMOTIONAL CONTROL" subtitle="5 sessions/week required" color="#9d4edd" completed={!!record.emotionalControl} xp={20}>
        <div className="space-y-3">
          <div className="p-3 rounded bg-purple-400/5 border border-purple-400/20">
            <div className="system-font text-purple-400 text-xs mb-2">SESSION TYPES</div>
            <div className="space-y-1 text-sm text-white/50">
              <div>• Cold shower protocol</div>
              <div>• Hard conversation drill</div>
              <div>• Timed focus block (90+ min)</div>
              <div>• Discomfort exposure session</div>
            </div>
          </div>
          <button onClick={() => update({ emotionalControl: !record.emotionalControl })}
            className={`w-full btn-system ${record.emotionalControl ? 'border-purple-400 text-purple-400' : ''}`}>
            {record.emotionalControl ? '✓ SESSION LOGGED' : 'LOG SESSION'}
          </button>
        </div>
      </TaskCard>

      {/* Influence Micro-Test */}
      <TaskCard title="INFLUENCE MICRO-TEST" subtitle={`Theme: ${influenceTheme}`} color="#ffd700" completed={!!record.influenceAttempt} xp={25} defaultOpen>
        <div className="space-y-3">
          <div>
            <label className="mono-font text-xs text-white/40 block mb-1">TARGET CATEGORY</label>
            <select className="w-full p-2 rounded text-sm"
              value={record.influenceTarget || ''}
              onChange={e => update({ influenceTarget: e.target.value })}>
              <option value="">Select...</option>
              <option value="peer">Peer / Friend</option>
              <option value="authority">Authority / Superior</option>
              <option value="group">Group Setting</option>
              <option value="stranger">Stranger</option>
            </select>
          </div>
          <div>
            <label className="mono-font text-xs text-white/40 block mb-1">TACTIC USED</label>
            <div className="grid grid-cols-2 gap-2">
              {(['Framing', 'Mirroring', 'Seeding', 'Leadership'] as const).map(t => (
                <button key={t} onClick={() => update({ influenceTactic: t })}
                  className={`py-2 text-xs system-font rounded border transition-all ${
                    record.influenceTactic === t ? 'border-yellow-400 text-yellow-400 bg-yellow-400/10' : 'border-system-border text-white/30'
                  }`}>{t.toUpperCase()}</button>
              ))}
            </div>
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
          <div>
            <label className="mono-font text-xs text-white/40 block mb-1">NOTES</label>
            <textarea className="w-full p-2 rounded text-sm min-h-[60px] resize-none"
              placeholder="What happened? Lessons?"
              value={record.influenceNotes || ''}
              onChange={e => update({ influenceNotes: e.target.value })} />
          </div>
          <button onClick={() => update({ influenceAttempt: !record.influenceAttempt })}
            className={`w-full btn-system ${record.influenceAttempt ? 'border-yellow-400 text-yellow-400' : ''}`}>
            {record.influenceAttempt ? '✓ TEST LOGGED' : 'LOG ATTEMPT'}
          </button>
        </div>
      </TaskCard>

      {/* Observation */}
      <TaskCard title="DAILY OBSERVATION" subtitle="Pattern recognition drill" color="#9d4edd" completed={!!record.observationComplete} xp={15}>
        <div className="space-y-3">
          <textarea className="w-full p-2 rounded text-sm min-h-[80px] resize-none"
            placeholder="Key observation from today..."
            value={record.observationFacts || ''}
            onChange={e => update({ observationFacts: e.target.value })} />
          <div className="flex gap-2">
            {[1,2,3,4,5].map(n => (
              <button key={n} onClick={() => update({ observationConfidence: n })}
                className={`flex-1 py-2 system-font text-sm rounded border ${record.observationConfidence === n ? 'border-purple-400 text-purple-400 bg-purple-400/10' : 'border-system-border text-white/30'}`}>
                {n}
              </button>
            ))}
          </div>
          <button onClick={() => update({ observationComplete: !record.observationComplete })}
            className={`w-full btn-system ${record.observationComplete ? 'border-purple-400 text-purple-400' : ''}`}>
            {record.observationComplete ? '✓ OBSERVATION LOGGED' : 'LOG OBSERVATION'}
          </button>
        </div>
      </TaskCard>

      {/* Journal */}
      <TaskCard title="SYSTEM JOURNAL" subtitle="Min 5× per week" color="#00d4ff" completed={!!record.journalComplete} xp={5}>
        <div className="space-y-3">
          <textarea className="w-full p-2 rounded text-sm min-h-[100px] resize-none"
            placeholder="Today's insights, decisions, patterns observed..."
            value={record.journalWhatDid || ''}
            onChange={e => update({ journalWhatDid: e.target.value })} />
          <button onClick={() => update({ journalComplete: !record.journalComplete })}
            className={`w-full btn-system ${record.journalComplete ? 'border-system-neon text-system-neon' : ''}`}>
            {record.journalComplete ? '✓ ENTRY LOGGED' : 'COMMIT ENTRY'}
          </button>
        </div>
      </TaskCard>
    </motion.div>
  );
}
