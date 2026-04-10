import { useState } from 'react';
import { motion } from 'framer-motion';
import TaskCard from './TaskCard';
import type { DailyRecord, DayMode } from '../../types';
import { STAGE1_WORKOUT_SCHEDULE, MICRO_SKILL_THEMES } from '../../utils/scoring';

interface Props {
  record: Partial<DailyRecord>;
  update: (data: Partial<DailyRecord>) => void;
  dayMode: DayMode;
}

export default function Stage1Tasks({ record, update, dayMode }: Props) {
  const todayDow = new Date().getDay();
  const workout = STAGE1_WORKOUT_SCHEDULE[todayDow];
  const month = new Date().getMonth() % 3 + 1;
  const microTheme = MICRO_SKILL_THEMES[month];

  const [obsOpen, setObsOpen] = useState(false);
  const [wakeInput, setWakeInput] = useState(record.wakeTime || '');

  const toggle = (field: keyof DailyRecord) => {
    update({ [field]: !record[field] });
  };

  return (
    <motion.div className="space-y-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div className="system-font text-xs text-white/40 tracking-widest">STAGE 1 — FOUNDATION TASKS</div>

      {/* Wake Time */}
      <TaskCard title="WAKE TIME" subtitle={record.wakeAdherence ? 'Adherence logged' : 'Log your wake time'} color="#39ff14" completed={!!record.wakeAdherence} xp={15} defaultOpen>
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <input
              type="time"
              className="flex-1 p-2 rounded system-font text-system-neon"
              value={wakeInput}
              onChange={e => { setWakeInput(e.target.value); update({ wakeTime: e.target.value }); }}
            />
            <button
              onClick={() => update({ wakeAdherence: !record.wakeAdherence })}
              className={`btn-system text-xs ${record.wakeAdherence ? 'btn-system-green' : ''}`}
            >
              {record.wakeAdherence ? '✓ LOGGED' : 'MARK DONE'}
            </button>
          </div>
          <div className="mono-font text-white/30 text-xs">Track consistency toward your target wake time.</div>
        </div>
      </TaskCard>

      {/* Training */}
      {!workout.isRest ? (
        <TaskCard title="BODY AS A WEAPON" subtitle={workout.type} color="#00d4ff" completed={!!record.training} xp={20} defaultOpen>
          <div className="space-y-3">
            <div className="p-3 rounded bg-system-neon/5 border border-system-neon/20">
              <div className="system-font text-system-neon text-xs mb-1">{workout.type}</div>
              <div className="text-white/60 text-sm">{workout.description}</div>
            </div>
            <textarea
              className="w-full p-2 rounded text-sm min-h-[60px] resize-none"
              placeholder="Training notes, reps, sets..."
              value={record.trainingNotes || ''}
              onChange={e => update({ trainingNotes: e.target.value })}
            />
            <button onClick={() => toggle('training')} className={`w-full btn-system ${record.training ? 'btn-system-green' : ''}`}>
              {record.training ? '✓ SESSION COMPLETE' : 'MARK COMPLETE'}
            </button>
          </div>
        </TaskCard>
      ) : (
        <div className="system-panel p-4 opacity-50">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-white/15" />
            <div className="system-font text-sm text-white/40">REST / ACTIVE RECOVERY</div>
          </div>
          <div className="text-white/25 text-xs mt-1 ml-5">Light movement, stretching, mobility</div>
        </div>
      )}

      {/* Daily Observation */}
      <TaskCard title="DAILY OBSERVATION DRILL" subtitle="Ayanokoji Protocol" color="#9d4edd" completed={!!record.observationComplete} xp={20} defaultOpen>
        <div className="space-y-3">
          <div>
            <label className="mono-font text-xs text-white/40 block mb-1">ENVIRONMENT</label>
            <select className="w-full p-2 rounded text-sm"
              value={record.observationEnv || ''}
              onChange={e => update({ observationEnv: e.target.value })}>
              <option value="">Select environment...</option>
              <option value="campus">Campus / School</option>
              <option value="transit">Public Transit</option>
              <option value="workplace">Workplace</option>
              <option value="social">Social Setting</option>
              <option value="home">Home</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div>
            <label className="mono-font text-xs text-white/40 block mb-1">OBJECTIVE FACTS (30s)</label>
            <textarea className="w-full p-2 rounded text-sm min-h-[60px] resize-none"
              placeholder="Observable behaviors, no interpretation..."
              value={record.observationFacts || ''}
              onChange={e => update({ observationFacts: e.target.value })} />
          </div>
          <div>
            <label className="mono-font text-xs text-white/40 block mb-1">MICRO-BEHAVIORS (30s)</label>
            <textarea className="w-full p-2 rounded text-sm min-h-[60px] resize-none"
              placeholder="Subtle cues: eye movement, posture, micro-expressions..."
              value={record.observationMicroBehaviors || ''}
              onChange={e => update({ observationMicroBehaviors: e.target.value })} />
          </div>
          <div>
            <label className="mono-font text-xs text-white/40 block mb-1">INFERENCE (20s)</label>
            <textarea className="w-full p-2 rounded text-sm min-h-[60px] resize-none"
              placeholder="Your interpretation and prediction..."
              value={record.observationInference || ''}
              onChange={e => update({ observationInference: e.target.value })} />
          </div>
          <div>
            <label className="mono-font text-xs text-white/40 block mb-1">CONFIDENCE (1–5)</label>
            <div className="flex gap-2">
              {[1,2,3,4,5].map(n => (
                <button key={n} onClick={() => update({ observationConfidence: n })}
                  className={`flex-1 py-2 system-font text-sm rounded border transition-all ${
                    record.observationConfidence === n ? 'border-purple-400 text-purple-400 bg-purple-400/10' : 'border-system-border text-white/30'
                  }`}>{n}</button>
              ))}
            </div>
          </div>
          <div>
            <label className="mono-font text-xs text-white/40 block mb-1">ACCURACY</label>
            <div className="flex gap-2">
              {(['correct','wrong','unknown'] as const).map(a => (
                <button key={a} onClick={() => update({ observationAccuracy: a })}
                  className={`flex-1 py-2 system-font text-xs rounded border transition-all uppercase ${
                    record.observationAccuracy === a
                      ? a === 'correct' ? 'border-system-green text-system-green bg-system-green/10'
                        : a === 'wrong' ? 'border-red-400 text-red-400 bg-red-400/10'
                        : 'border-white/30 text-white/50 bg-white/5'
                      : 'border-system-border text-white/30'
                  }`}>{a}</button>
              ))}
            </div>
          </div>
          <button onClick={() => update({ observationComplete: true })}
            className={`w-full btn-system ${record.observationComplete ? '' : ''}`}
            style={record.observationComplete ? { borderColor: '#9d4edd', color: '#9d4edd' } : {}}>
            {record.observationComplete ? '✓ DRILL COMPLETE' : 'MARK COMPLETE'}
          </button>
        </div>
      </TaskCard>

      {/* Micro-skill */}
      {(dayMode === 'green' || dayMode === 'yellow') && (
        <TaskCard title="MICRO-SKILL" subtitle={`Month Theme: ${microTheme}`} color="#ffd700" completed={!!record.microSkillComplete} xp={7}>
          <div className="space-y-3">
            <div className="p-3 rounded bg-yellow-400/5 border border-yellow-400/20">
              <div className="system-font text-yellow-400 text-xs mb-1">CURRENT THEME</div>
              <div className="text-white/70 text-sm">{microTheme}</div>
              <div className="text-white/40 text-xs mt-1">20–60 minutes daily study</div>
            </div>
            <div>
              <label className="mono-font text-xs text-white/40 block mb-1">SESSION NOTES</label>
              <textarea className="w-full p-2 rounded text-sm min-h-[60px] resize-none"
                placeholder="What did you practice? Key insight?"
                value={record.microSkillNotes || ''}
                onChange={e => update({ microSkillNotes: e.target.value })} />
            </div>
            <button onClick={() => toggle('microSkillComplete')} className={`w-full btn-system ${record.microSkillComplete ? 'border-yellow-400 text-yellow-400' : ''}`}>
              {record.microSkillComplete ? '✓ SKILL SESSION DONE' : 'LOG SKILL SESSION'}
            </button>
          </div>
        </TaskCard>
      )}

      {/* Journal */}
      <TaskCard title="SYSTEM JOURNAL" subtitle="Daily reflection protocol" color="#00d4ff" completed={!!record.journalComplete} xp={15}>
        <div className="space-y-3">
          <div>
            <label className="mono-font text-xs text-white/40 block mb-1">WHAT I DID TODAY</label>
            <textarea className="w-full p-2 rounded text-sm min-h-[60px] resize-none"
              placeholder="Key actions and decisions..."
              value={record.journalWhatDid || ''}
              onChange={e => update({ journalWhatDid: e.target.value })} />
          </div>
          <div>
            <label className="mono-font text-xs text-white/40 block mb-1">WHAT CHANGED</label>
            <textarea className="w-full p-2 rounded text-sm min-h-[60px] resize-none"
              placeholder="Observations, insights, shifts..."
              value={record.journalWhatChanged || ''}
              onChange={e => update({ journalWhatChanged: e.target.value })} />
          </div>
          <div>
            <label className="mono-font text-xs text-white/40 block mb-1">1 IMPROVEMENT</label>
            <textarea className="w-full p-2 rounded text-sm min-h-[40px] resize-none"
              placeholder="One thing to improve tomorrow..."
              value={record.journalImprovement || ''}
              onChange={e => update({ journalImprovement: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mono-font text-xs text-white/40 block mb-1">MOOD (1–5)</label>
              <div className="flex gap-1">
                {[1,2,3,4,5].map(n => (
                  <button key={n} onClick={() => update({ journalMood: n })}
                    className={`flex-1 py-1.5 system-font text-xs rounded border ${record.journalMood === n ? 'border-system-neon text-system-neon bg-system-neon/10' : 'border-system-border text-white/30'}`}>
                    {n}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="mono-font text-xs text-white/40 block mb-1">STRESS (1–5)</label>
              <div className="flex gap-1">
                {[1,2,3,4,5].map(n => (
                  <button key={n} onClick={() => update({ journalStress: n })}
                    className={`flex-1 py-1.5 system-font text-xs rounded border ${record.journalStress === n ? 'border-red-400 text-red-400 bg-red-400/10' : 'border-system-border text-white/30'}`}>
                    {n}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <button onClick={() => toggle('journalComplete')} className={`w-full btn-system ${record.journalComplete ? 'border-system-neon text-system-neon' : ''}`}>
            {record.journalComplete ? '✓ ENTRY LOGGED' : 'COMMIT ENTRY'}
          </button>
        </div>
      </TaskCard>

      {/* Phone Boundary */}
      <TaskCard title="PHONE BOUNDARY" subtitle="30min AM + 30min PM rule" color="#ff6b35" completed={!!record.phoneBoundary} xp={7}>
        <div className="space-y-3">
          <div className="p-3 rounded bg-orange-400/5 border border-orange-400/20 space-y-1">
            <div className="flex items-center gap-2 text-sm">
              <div className={`w-2 h-2 rounded-full ${record.phoneBoundary ? 'bg-orange-400' : 'bg-white/10'}`} />
              <span className="text-white/70">No phone 30 min after waking</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <div className={`w-2 h-2 rounded-full ${record.phoneBoundary ? 'bg-orange-400' : 'bg-white/10'}`} />
              <span className="text-white/70">No phone 30 min before sleep</span>
            </div>
          </div>
          <button onClick={() => toggle('phoneBoundary')}
            className={`w-full btn-system ${record.phoneBoundary ? 'border-orange-400 text-orange-400' : ''}`}>
            {record.phoneBoundary ? '✓ BOUNDARY HELD' : 'CONFIRM COMPLIANCE'}
          </button>
        </div>
      </TaskCard>
    </motion.div>
  );
}
