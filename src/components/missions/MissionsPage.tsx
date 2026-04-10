import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSystemStore } from '../../store/systemStore';
import { db } from '../../lib/db';
import { getMissionRank } from '../../utils/scoring';
import type { Mission, Prediction } from '../../types';

export default function MissionsPage() {
  const { currentStage, currentWeek, showStageUnlock, awardXP } = useSystemStore();
  const [tab, setTab] = useState<'missions' | 'predictions' | 'weekly'>('missions');
  const [missions, setMissions] = useState<Mission[]>([]);
  const [predictions, setPredictions] = useState<Prediction[]>([]);
  const [showNewMission, setShowNewMission] = useState(false);
  const [showNewPred, setShowNewPred] = useState(false);
  const [missionForm, setMissionForm] = useState({ title: '', description: '', planningScore: 10, executionScore: 15, outcomeScore: 15, debriefScore: 10 });
  const [predForm, setPredForm] = useState({ statement: '', expectedDate: '', confidence: 3 });
  const [completingMission, setCompletingMission] = useState<Mission | null>(null);

  useEffect(() => {
    db.missions.orderBy('createdAt').reverse().limit(20).toArray().then(setMissions);
    db.predictions.orderBy('createdDate').reverse().limit(20).toArray().then(setPredictions);
  }, []);

  const saveMission = async () => {
    const total = missionForm.planningScore + missionForm.executionScore + missionForm.outcomeScore + missionForm.debriefScore;
    const rank = getMissionRank(total);
    const mission: Mission = {
      ...missionForm,
      totalScore: total,
      rank,
      week: currentWeek,
      month: Math.ceil(currentWeek / 4),
      completedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };
    const id = await db.missions.add(mission) as number;
    const xpMap = { S: 1000, A: 500, B: 300, C: 150, D: 75, E: 25 };
    await awardXP(xpMap[rank]);
    setMissions(prev => [{ ...mission, id }, ...prev]);
    setShowNewMission(false);
    setCompletingMission({ ...mission, id });
    setTimeout(() => setCompletingMission(null), 4000);
    setMissionForm({ title: '', description: '', planningScore: 10, executionScore: 15, outcomeScore: 15, debriefScore: 10 });
  };

  const savePrediction = async () => {
    const pred: Prediction = {
      ...predForm,
      createdDate: new Date().toISOString().split('T')[0],
      locked: true,
    };
    const id = await db.predictions.add(pred) as number;
    setPredictions(prev => [{ ...pred, id }, ...prev]);
    setShowNewPred(false);
    setPredForm({ statement: '', expectedDate: '', confidence: 3 });
  };

  const resolvePrediction = async (pred: Prediction, result: 'correct' | 'wrong' | 'partial') => {
    await db.predictions.update(pred.id!, { result, locked: false, resolvedDate: new Date().toISOString().split('T')[0] });
    setPredictions(prev => prev.map(p => p.id === pred.id ? { ...p, result, locked: false } : p));
    if (result === 'correct') await awardXP(50);
    else if (result === 'partial') await awardXP(20);
  };

  const rankColor: Record<string, string> = { S: '#ffd700', A: '#ff6b35', B: '#9d4edd', C: '#00d4ff', D: '#39ff14', E: '#888' };

  return (
    <div className="pb-6 min-h-full">
      <div className="px-4 pt-6 pb-3 border-b border-system-border">
        <div className="system-font text-system-neon/60 text-xs tracking-widest mb-1">OPERATIONS CENTER</div>
        <h1 className="system-font text-white text-xl font-bold">MISSIONS & INTEL</h1>
      </div>

      {/* Tab selector */}
      <div className="flex px-4 mt-4 gap-2">
        {[
          { id: 'missions', label: 'MISSIONS' },
          { id: 'predictions', label: 'PREDICTIONS' },
          { id: 'weekly', label: 'WEEKLY OPS' },
        ].map(t => (
          <button key={t.id} onClick={() => setTab(t.id as any)}
            className={`flex-1 py-2 system-font text-xs rounded border transition-all ${
              tab === t.id ? 'border-system-neon text-system-neon bg-system-neon/10' : 'border-system-border text-white/30'
            }`}>{t.label}</button>
        ))}
      </div>

      <div className="px-4 mt-4 space-y-4">
        {/* MISSIONS TAB */}
        {tab === 'missions' && (
          <motion.div className="space-y-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <button onClick={() => setShowNewMission(true)} className="w-full btn-system py-3">
              + DEPLOY NEW MISSION
            </button>

            {missions.length === 0 && (
              <div className="text-center py-12 text-white/20 system-font text-sm">
                NO MISSIONS LOGGED<br />
                <span className="text-xs text-white/10">Deploy your first operation</span>
              </div>
            )}

            {missions.map((m, i) => (
              <motion.div key={m.id} className="system-panel p-4"
                style={{ borderColor: rankColor[m.rank] + '44' }}
                initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <div className="system-font text-white font-bold">{m.title}</div>
                    <div className="text-white/40 text-xs">{m.completedAt?.split('T')[0]}</div>
                  </div>
                  <div className={`rank-badge rank-${m.rank} ml-2`}>{m.rank}</div>
                </div>
                <div className="grid grid-cols-4 gap-2 mt-3">
                  {[
                    { label: 'PLAN', val: m.planningScore, max: 20 },
                    { label: 'EXEC', val: m.executionScore, max: 30 },
                    { label: 'OUT', val: m.outcomeScore, max: 30 },
                    { label: 'DEBRIEF', val: m.debriefScore, max: 20 },
                  ].map(s => (
                    <div key={s.label} className="text-center">
                      <div className="mono-font text-xs text-white/30">{s.label}</div>
                      <div className="system-font font-bold" style={{ color: rankColor[m.rank] }}>{s.val}/{s.max}</div>
                    </div>
                  ))}
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <div className="mono-font text-white/40 text-xs">TOTAL</div>
                  <div className="system-font font-black text-lg" style={{ color: rankColor[m.rank] }}>{m.totalScore}/100</div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}

        {/* PREDICTIONS TAB */}
        {tab === 'predictions' && (
          <motion.div className="space-y-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <button onClick={() => setShowNewPred(true)} className="w-full btn-system py-3">
              + LOG PREDICTION
            </button>

            {predictions.length === 0 && (
              <div className="text-center py-12 text-white/20 system-font text-sm">
                NO PREDICTIONS LOGGED
              </div>
            )}

            {predictions.map((p, i) => (
              <motion.div key={p.id} className="system-panel p-4"
                style={{ borderColor: p.result === 'correct' ? '#39ff1433' : p.result === 'wrong' ? '#ff333333' : '#1a1a3e' }}
                initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <div className="text-white/80 text-sm leading-relaxed">{p.statement}</div>
                    <div className="flex gap-2 mt-1">
                      <div className="data-tag">Expected: {p.expectedDate}</div>
                      <div className="data-tag">Conf: {p.confidence}/5</div>
                    </div>
                  </div>
                  <div className={`ml-2 system-font text-xs px-2 py-1 rounded border ${
                    p.locked ? 'border-yellow-400/30 text-yellow-400/60' :
                    p.result === 'correct' ? 'border-system-green/30 text-system-green' :
                    p.result === 'wrong' ? 'border-red-400/30 text-red-400' :
                    'border-white/10 text-white/30'
                  }`}>
                    {p.locked ? '🔒 LOCKED' : p.result?.toUpperCase() || 'PENDING'}
                  </div>
                </div>
                {p.locked && new Date(p.expectedDate) <= new Date() && (
                  <div className="flex gap-2 mt-2">
                    {(['correct', 'partial', 'wrong'] as const).map(r => (
                      <button key={r} onClick={() => resolvePrediction(p, r)}
                        className={`flex-1 py-1.5 text-xs system-font rounded border transition-all ${
                          r === 'correct' ? 'border-system-green text-system-green hover:bg-system-green/10' :
                          r === 'wrong' ? 'border-red-400 text-red-400 hover:bg-red-400/10' :
                          'border-yellow-400 text-yellow-400 hover:bg-yellow-400/10'
                        }`}>{r.toUpperCase()}</button>
                    ))}
                  </div>
                )}
              </motion.div>
            ))}
          </motion.div>
        )}

        {/* WEEKLY OPS TAB */}
        {tab === 'weekly' && (
          <motion.div className="space-y-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <WeeklyOpsPanel stage={currentStage} week={currentWeek} />
          </motion.div>
        )}
      </div>

      {/* New Mission Modal */}
      <AnimatePresence>
        {showNewMission && (
          <motion.div className="fixed inset-0 z-50 flex items-end" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ background: '#050508cc' }} onClick={e => e.target === e.currentTarget && setShowNewMission(false)}>
            <motion.div className="w-full bg-system-panel border-t border-system-border rounded-t-xl p-6 space-y-4 max-h-[85vh] overflow-y-auto"
              initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 25 }}>
              <div className="system-font text-system-neon text-sm tracking-widest">NEW MISSION DEBRIEF</div>
              <input className="w-full p-3 rounded text-sm system-font" placeholder="Mission title..."
                value={missionForm.title} onChange={e => setMissionForm(f => ({ ...f, title: e.target.value }))} />
              <textarea className="w-full p-3 rounded text-sm min-h-[80px] resize-none" placeholder="Mission description..."
                value={missionForm.description} onChange={e => setMissionForm(f => ({ ...f, description: e.target.value }))} />
              {[
                { key: 'planningScore', label: 'PLANNING', max: 20 },
                { key: 'executionScore', label: 'EXECUTION', max: 30 },
                { key: 'outcomeScore', label: 'OUTCOME', max: 30 },
                { key: 'debriefScore', label: 'DEBRIEF', max: 20 },
              ].map(s => (
                <div key={s.key}>
                  <div className="flex justify-between items-center mb-1">
                    <label className="mono-font text-xs text-white/40">{s.label} (0–{s.max})</label>
                    <span className="system-font text-system-neon text-sm">{(missionForm as any)[s.key]}/{s.max}</span>
                  </div>
                  <input type="range" min="0" max={s.max} step="1" className="w-full"
                    value={(missionForm as any)[s.key]}
                    onChange={e => setMissionForm(f => ({ ...f, [s.key]: parseInt(e.target.value) }))} />
                </div>
              ))}
              <div className="flex items-center justify-between p-3 rounded border border-system-neon/30 bg-system-neon/5">
                <span className="system-font text-xs text-white/50">TOTAL SCORE</span>
                <span className="system-font text-xl font-black text-system-neon">
                  {missionForm.planningScore + missionForm.executionScore + missionForm.outcomeScore + missionForm.debriefScore}/100
                </span>
              </div>
              <button onClick={saveMission} className="w-full py-4 btn-system-green btn-system">
                SUBMIT MISSION DEBRIEF →
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* New Prediction Modal */}
      <AnimatePresence>
        {showNewPred && (
          <motion.div className="fixed inset-0 z-50 flex items-end" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ background: '#050508cc' }} onClick={e => e.target === e.currentTarget && setShowNewPred(false)}>
            <motion.div className="w-full bg-system-panel border-t border-system-border rounded-t-xl p-6 space-y-4"
              initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 25 }}>
              <div className="system-font text-system-neon text-sm tracking-widest">LOG PREDICTION</div>
              <textarea className="w-full p-3 rounded text-sm min-h-[80px] resize-none" placeholder="Prediction statement..."
                value={predForm.statement} onChange={e => setPredForm(f => ({ ...f, statement: e.target.value }))} />
              <div>
                <label className="mono-font text-xs text-white/40 block mb-1">EXPECTED OUTCOME DATE</label>
                <input type="date" className="w-full p-2 rounded system-font text-system-neon"
                  value={predForm.expectedDate} onChange={e => setPredForm(f => ({ ...f, expectedDate: e.target.value }))} />
              </div>
              <div>
                <label className="mono-font text-xs text-white/40 block mb-1">CONFIDENCE (1–5)</label>
                <div className="flex gap-2">
                  {[1,2,3,4,5].map(n => (
                    <button key={n} onClick={() => setPredForm(f => ({ ...f, confidence: n }))}
                      className={`flex-1 py-3 system-font text-sm rounded border transition-all ${predForm.confidence === n ? 'border-system-neon text-system-neon bg-system-neon/10' : 'border-system-border text-white/30'}`}>{n}</button>
                  ))}
                </div>
              </div>
              <button onClick={savePrediction} className="w-full py-4 btn-system">
                LOCK PREDICTION 🔒
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mission completion cinematic */}
      <AnimatePresence>
        {completingMission && (
          <motion.div className="mission-complete-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div className="text-center p-8"
              initial={{ scale: 0.5, y: 50 }} animate={{ scale: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 200 }}>
              <div className="system-font text-white/60 text-xs tracking-widest mb-4">MISSION COMPLETE</div>
              <motion.div className="system-font text-8xl font-black mb-2"
                style={{ color: rankColor[completingMission.rank], textShadow: `0 0 40px ${rankColor[completingMission.rank]}` }}
                animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 0.5, repeat: 3 }}>
                {completingMission.rank}
              </motion.div>
              <div className="system-font text-white text-2xl font-bold mb-1">{completingMission.title}</div>
              <div className="system-font text-white/60">{completingMission.totalScore}/100</div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function WeeklyOpsPanel({ stage, week }: { stage: number; week: number }) {
  const [deepDrill, setDeepDrill] = useState({ complete: false, accuracy: 0, notes: '' });
  const [failureCycle, setFailureCycle] = useState({ complete: false, challenge: '', attempt: '', postMortem: '', patch: '' });
  const [saved, setSaved] = useState(false);

  const save = async () => {
    if (stage === 1) {
      await db.weekly.add({ week, stage: stage as any, startDate: '', endDate: '', compliancePercent: 0, stageScore: 0, passed: false, deepDrillComplete: deepDrill.complete, deepDrillAccuracy: deepDrill.accuracy, deepDrillNotes: deepDrill.notes, xpEarned: deepDrill.complete ? 100 : 0, createdAt: new Date().toISOString() });
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-4">
      {stage === 1 && (
        <div className="system-panel p-4">
          <div className="system-font text-xs text-white/50 tracking-widest mb-3">WEEKLY DEEP OBSERVATION DRILL</div>
          <div className="space-y-3">
            <div>
              <label className="mono-font text-xs text-white/40 block mb-1">LAYERED CUES (10–20 min)</label>
              <textarea className="w-full p-2 rounded text-sm min-h-[80px] resize-none"
                placeholder="Mask vs leakage notes, conversation test results..."
                value={deepDrill.notes} onChange={e => setDeepDrill(d => ({ ...d, notes: e.target.value }))} />
            </div>
            <div>
              <label className="mono-font text-xs text-white/40 block mb-1">DEEP DRILL ACCURACY %</label>
              <div className="flex items-center gap-3">
                <input type="range" min="0" max="100" step="5" className="flex-1"
                  value={deepDrill.accuracy} onChange={e => setDeepDrill(d => ({ ...d, accuracy: parseInt(e.target.value) }))} />
                <div className="system-font text-system-neon font-bold w-12">{deepDrill.accuracy}%</div>
              </div>
            </div>
            <button onClick={() => setDeepDrill(d => ({ ...d, complete: !d.complete }))}
              className={`w-full btn-system ${deepDrill.complete ? 'border-system-neon text-system-neon' : ''}`}>
              {deepDrill.complete ? '✓ DRILL COMPLETE' : 'MARK COMPLETE'}
            </button>
          </div>
        </div>
      )}

      {stage === 3 && (
        <div className="system-panel p-4">
          <div className="system-font text-xs text-white/50 tracking-widest mb-3">FAILURE CYCLE ENGINE</div>
          <div className="space-y-3">
            <div>
              <label className="mono-font text-xs text-white/40 block mb-1">CHALLENGE</label>
              <textarea className="w-full p-2 rounded text-sm min-h-[60px] resize-none"
                placeholder="What was the challenge?"
                value={failureCycle.challenge} onChange={e => setFailureCycle(f => ({ ...f, challenge: e.target.value }))} />
            </div>
            <div>
              <label className="mono-font text-xs text-white/40 block mb-1">ATTEMPT RESULT</label>
              <textarea className="w-full p-2 rounded text-sm min-h-[60px] resize-none"
                placeholder="What happened?"
                value={failureCycle.attempt} onChange={e => setFailureCycle(f => ({ ...f, attempt: e.target.value }))} />
            </div>
            <div>
              <label className="mono-font text-xs text-white/40 block mb-1">POST-MORTEM</label>
              <textarea className="w-full p-2 rounded text-sm min-h-[60px] resize-none"
                placeholder="Why did it go this way?"
                value={failureCycle.postMortem} onChange={e => setFailureCycle(f => ({ ...f, postMortem: e.target.value }))} />
            </div>
            <div>
              <label className="mono-font text-xs text-white/40 block mb-1">PATCH PLAN</label>
              <textarea className="w-full p-2 rounded text-sm min-h-[60px] resize-none"
                placeholder="What's the fix?"
                value={failureCycle.patch} onChange={e => setFailureCycle(f => ({ ...f, patch: e.target.value }))} />
            </div>
          </div>
        </div>
      )}

      <button onClick={save} className={`w-full btn-system py-3 ${saved ? 'btn-system-green' : ''}`}>
        {saved ? '✓ WEEKLY OPS SAVED' : 'SAVE WEEKLY REPORT →'}
      </button>
    </div>
  );
}

