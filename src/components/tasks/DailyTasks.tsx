import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSystemStore } from '../../store/systemStore';
import { getDailyRecord, saveDailyRecord } from '../../lib/db';
import { calcXPForDay } from '../../utils/scoring';
import type { DailyRecord, DayMode } from '../../types';
import Stage1Tasks from './Stage1Tasks';
import Stage2Tasks from './Stage2Tasks';
import Stage3Tasks from './Stage3Tasks';

export default function DailyTasks() {
  const { currentStage, todayDate, awardXP, refreshToday } = useSystemStore();
  const [record, setRecord] = useState<Partial<DailyRecord>>({
    date: todayDate,
    dayMode: 'green',
    stage: currentStage,
    week: 1,
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    getDailyRecord(todayDate).then(r => {
      if (r) setRecord(r);
    });
  }, [todayDate]);

  const update = (data: Partial<DailyRecord>) => {
    setRecord(prev => ({ ...prev, ...data }));
  };

  const save = async () => {
    setSaving(true);
    const xp = calcXPForDay(record, currentStage);
    const finalRecord = { ...record, xpEarned: xp, completionPercent: 0 };
    await saveDailyRecord(finalRecord as DailyRecord);
    await awardXP(xp);
    await refreshToday();
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const dayModes: { mode: DayMode; label: string; color: string }[] = [
    { mode: 'green', label: 'GREEN', color: '#39ff14' },
    { mode: 'yellow', label: 'YELLOW', color: '#ffd700' },
    { mode: 'red', label: 'RED', color: '#ff3333' },
  ];

  return (
    <div className="pb-24 min-h-full">
      {/* Header */}
      <div className="px-4 pt-6 pb-3 border-b border-system-border">
        <div className="system-font text-system-neon/60 text-xs tracking-widest mb-1">TASK TERMINAL</div>
        <h1 className="system-font text-white text-xl font-bold">{todayDate}</h1>
      </div>

      {/* Day Mode Selector */}
      <div className="px-4 pt-4">
        <div className="system-font text-xs text-white/40 tracking-widest mb-2">OPERATIONAL MODE</div>
        <div className="flex gap-2">
          {dayModes.map(({ mode, label, color }) => (
            <button
              key={mode}
              onClick={() => update({ dayMode: mode })}
              className="flex-1 py-2 system-font text-xs rounded border transition-all"
              style={record.dayMode === mode
                ? { borderColor: color, color, background: color + '15', boxShadow: `0 0 8px ${color}22` }
                : { borderColor: '#1a1a3e', color: '#ffffff30' }
              }
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Stage-specific tasks */}
      <div className="px-4 pt-4 space-y-4">
        <AnimatePresence mode="wait">
          {currentStage === 1 && <Stage1Tasks key="s1" record={record} update={update} dayMode={record.dayMode || 'green'} />}
          {currentStage === 2 && <Stage2Tasks key="s2" record={record} update={update} dayMode={record.dayMode || 'green'} />}
          {currentStage === 3 && <Stage3Tasks key="s3" record={record} update={update} dayMode={record.dayMode || 'green'} />}
        </AnimatePresence>
      </div>

      {/* Save button */}
      <div className="fixed bottom-20 left-4 right-4 z-20">
        <motion.button
          onClick={save}
          disabled={saving}
          className="w-full py-4 system-font text-sm tracking-widest rounded transition-all active:scale-95 relative overflow-hidden"
          style={{
            background: saved ? '#39ff1422' : 'linear-gradient(135deg, #00d4ff22, #9d4edd22)',
            border: `1px solid ${saved ? '#39ff14' : '#00d4ff44'}`,
            color: saved ? '#39ff14' : '#00d4ff',
            boxShadow: saved ? '0 0 15px #39ff1422' : '0 0 10px #00d4ff11',
          }}
          whileTap={{ scale: 0.97 }}
        >
          {saving ? 'SYNCING...' : saved ? '✓ SAVED — XP AWARDED' : 'SYNC PROGRESS →'}
        </motion.button>
      </div>
    </div>
  );
}
