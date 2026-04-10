import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useSystemStore } from '../../store/systemStore';
import { getProfile, saveProfile, exportAllData, importAllData } from '../../lib/db';
import type { UserProfile, Stage } from '../../types';

export default function SettingsPage() {
  const { profile, setProfile, showStageUnlock } = useSystemStore();
  const [localProfile, setLocalProfile] = useState<UserProfile | null>(profile);
  const [saved, setSaved] = useState(false);
  const [exportMsg, setExportMsg] = useState('');
  const [dangerOpen, setDangerOpen] = useState(false);
  const [stageOverrideOpen, setStageOverrideOpen] = useState(false);

  useEffect(() => { setLocalProfile(profile); }, [profile]);

  const update = (patch: Partial<UserProfile>) => {
    setLocalProfile(p => p ? { ...p, ...patch } : p);
  };

  const save = async () => {
    if (!localProfile) return;
    await saveProfile(localProfile);
    setProfile(localProfile);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleExport = async () => {
    try {
      const json = await exportAllData();
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `hybrid-system-backup-${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setExportMsg('EXPORT COMPLETE');
    } catch {
      setExportMsg('EXPORT FAILED');
    }
    setTimeout(() => setExportMsg(''), 3000);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      try {
        await importAllData(ev.target?.result as string);
        setExportMsg('IMPORT COMPLETE — RELOAD TO APPLY');
      } catch {
        setExportMsg('IMPORT FAILED — INVALID FILE');
      }
    };
    reader.readAsText(file);
  };

  const handleReset = async () => {
    const { db } = await import('../../lib/db');
    await db.daily.clear();
    await db.weekly.clear();
    await db.xp.clear();
    await db.achievements.clear();
    await db.workouts.clear();
    await db.missions.clear();
    await db.predictions.clear();
    window.location.reload();
  };

  const handleStageOverride = async (stage: Stage) => {
    if (!localProfile) return;
    const updated = { ...localProfile, currentStage: stage };
    await saveProfile(updated);
    setProfile(updated);
    setLocalProfile(updated);
    setStageOverrideOpen(false);
    showStageUnlock(`STAGE ${stage} MANUALLY ACTIVATED`);
  };

  if (!localProfile) return null;

  const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <div className="system-panel overflow-hidden">
      <div className="px-4 py-3 border-b border-system-border">
        <div className="system-font text-xs text-white/40 tracking-widest">{title}</div>
      </div>
      <div className="p-4 space-y-4">{children}</div>
    </div>
  );

  const Toggle = ({ label, sub, value, onChange }: { label: string; sub?: string; value: boolean; onChange: (v: boolean) => void }) => (
    <div className="flex items-center justify-between">
      <div>
        <div className="text-white/80 text-sm">{label}</div>
        {sub && <div className="text-white/30 text-xs">{sub}</div>}
      </div>
      <button
        onClick={() => onChange(!value)}
        className={`relative w-12 h-6 rounded-full transition-all duration-300 border ${
          value ? 'bg-system-neon/20 border-system-neon' : 'bg-white/5 border-white/10'
        }`}
      >
        <motion.div
          className="absolute top-0.5 w-5 h-5 rounded-full"
          animate={{ left: value ? '24px' : '2px' }}
          transition={{ type: 'spring', stiffness: 400, damping: 30 }}
          style={{ background: value ? '#00d4ff' : '#444', boxShadow: value ? '0 0 8px #00d4ff' : 'none' }}
        />
      </button>
    </div>
  );

  return (
    <div className="pb-6 min-h-full">
      <div className="px-4 pt-6 pb-3 border-b border-system-border">
        <div className="system-font text-system-neon/60 text-xs tracking-widest mb-1">SYSTEM CONFIG</div>
        <h1 className="system-font text-white text-xl font-bold">SETTINGS</h1>
      </div>

      <div className="px-4 mt-4 space-y-4">

        {/* Profile */}
        <Section title="OPERATOR PROFILE">
          <div>
            <label className="mono-font text-xs text-white/40 block mb-1">CODENAME</label>
            <input
              className="w-full p-2 rounded system-font text-white"
              value={localProfile.username}
              onChange={e => update({ username: e.target.value })}
            />
          </div>
          <div>
            <label className="mono-font text-xs text-white/40 block mb-1">TARGET WAKE TIME</label>
            <input
              type="time"
              className="w-full p-2 rounded system-font text-system-neon"
              value={localProfile.wakeTimeTarget}
              onChange={e => update({ wakeTimeTarget: e.target.value })}
            />
          </div>
        </Section>

        {/* Theme */}
        <Section title="INTERFACE THEME">
          <div>
            <label className="mono-font text-xs text-white/40 block mb-2">SYSTEM THEME</label>
            <div className="grid grid-cols-3 gap-2">
              {(['cote', 'solo-leveling', 'hybrid'] as const).map(t => (
                <button key={t} onClick={() => update({ theme: t })}
                  className={`py-3 system-font text-xs rounded border transition-all uppercase ${
                    localProfile.theme === t ? 'border-system-neon text-system-neon bg-system-neon/10' : 'border-system-border text-white/30'
                  }`}>{t.replace('-', ' ')}</button>
              ))}
            </div>
          </div>
          <div>
            <label className="mono-font text-xs text-white/40 block mb-2">ACCENT COLOR</label>
            <div className="flex gap-2">
              {([
                { id: 'neon', color: '#00d4ff', label: 'NEON' },
                { id: 'purple', color: '#9d4edd', label: 'SHADOW' },
                { id: 'green', color: '#39ff14', label: 'MATRIX' },
              ] as const).map(c => (
                <button key={c.id} onClick={() => update({ accentColor: c.id })}
                  className={`flex-1 py-3 system-font text-xs rounded border transition-all ${
                    localProfile.accentColor === c.id ? 'border-current' : 'border-system-border'
                  }`}
                  style={{ color: c.color, borderColor: localProfile.accentColor === c.id ? c.color : undefined,
                    background: localProfile.accentColor === c.id ? c.color + '15' : undefined }}>
                  {c.label}
                </button>
              ))}
            </div>
          </div>
        </Section>

        {/* Notifications */}
        <Section title="SYSTEM ALERTS">
          <Toggle label="Sound Effects" sub="Level up, achievement, mission" value={localProfile.soundEnabled} onChange={v => update({ soundEnabled: v })} />
          <Toggle label="Vibration" sub="Mobile haptic feedback" value={localProfile.vibrationEnabled} onChange={v => update({ vibrationEnabled: v })} />
        </Section>

        {/* Training */}
        <Section title="TRAINING PROTOCOL">
          <div>
            <label className="mono-font text-xs text-white/40 block mb-2">INTENSITY LEVEL</label>
            <div className="flex gap-2">
              {(['beginner', 'intermediate', 'advanced'] as const).map(i => (
                <button key={i} onClick={() => update({ trainingIntensity: i })}
                  className={`flex-1 py-2 system-font text-xs rounded border transition-all uppercase ${
                    localProfile.trainingIntensity === i ? 'border-system-neon text-system-neon bg-system-neon/10' : 'border-system-border text-white/30'
                  }`}>{i}</button>
              ))}
            </div>
          </div>
          <Toggle label="Hardcore Mode" sub="Disables recovery tokens. No mercy." value={localProfile.hardcoreMode} onChange={v => update({ hardcoreMode: v })} />
        </Section>

        {/* Save */}
        <motion.button
          onClick={save}
          className="w-full py-4 system-font text-sm tracking-widest rounded transition-all active:scale-95"
          style={{
            background: saved ? '#39ff1411' : 'linear-gradient(135deg, #00d4ff11, #9d4edd11)',
            border: `1px solid ${saved ? '#39ff14' : '#00d4ff44'}`,
            color: saved ? '#39ff14' : '#00d4ff',
          }}
          whileTap={{ scale: 0.97 }}
        >
          {saved ? '✓ SETTINGS SAVED' : 'SAVE CONFIGURATION →'}
        </motion.button>

        {/* Stage Override */}
        <Section title="ADMIN OVERRIDE">
          <button onClick={() => setStageOverrideOpen(o => !o)} className="w-full btn-system py-3">
            MANUAL STAGE OVERRIDE
          </button>
          {stageOverrideOpen && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="grid grid-cols-3 gap-2">
              {([1, 2, 3] as Stage[]).map(s => (
                <button key={s} onClick={() => handleStageOverride(s)}
                  className={`py-4 system-font text-sm border rounded transition-all ${
                    localProfile.currentStage === s ? 'border-system-neon text-system-neon bg-system-neon/10' : 'border-system-border text-white/40'
                  }`}>
                  <div className="text-2xl font-black">{s}</div>
                  <div className="text-xs mt-1">{['Foundation', 'Strategy', 'Adapt'][s - 1]}</div>
                </button>
              ))}
            </motion.div>
          )}
        </Section>

        {/* Data */}
        <Section title="DATA MANAGEMENT">
          <button onClick={handleExport} className="w-full btn-system py-3 flex items-center justify-center gap-2">
            ↓ EXPORT BACKUP (JSON)
          </button>
          <label className="w-full btn-system py-3 flex items-center justify-center gap-2 cursor-pointer">
            ↑ IMPORT BACKUP
            <input type="file" accept=".json" className="hidden" onChange={handleImport} />
          </label>
          {exportMsg && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="mono-font text-center text-xs py-2"
              style={{ color: exportMsg.includes('FAIL') ? '#ff3333' : '#39ff14' }}>
              {exportMsg}
            </motion.div>
          )}
        </Section>

        {/* Danger zone */}
        <div className="system-panel border-red-500/30" style={{ borderColor: '#ff333333' }}>
          <div className="px-4 py-3 border-b border-red-500/20">
            <div className="system-font text-xs text-red-400/60 tracking-widest">DANGER ZONE</div>
          </div>
          <div className="p-4">
            <button onClick={() => setDangerOpen(o => !o)} className="w-full btn-system-danger btn-system py-3">
              RESET ALL PROGRESS
            </button>
            {dangerOpen && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-3 space-y-3">
                <div className="text-red-400/70 text-sm text-center">
                  This will erase ALL daily records, XP, achievements, missions, and workouts. Profile is kept.
                </div>
                <div className="flex gap-2">
                  <button onClick={() => setDangerOpen(false)} className="flex-1 btn-system py-2 text-xs">CANCEL</button>
                  <button onClick={handleReset} className="flex-1 btn-system-danger btn-system py-2 text-xs">CONFIRM RESET</button>
                </div>
              </motion.div>
            )}
          </div>
        </div>

        {/* App info */}
        <div className="text-center py-4 space-y-1">
          <div className="system-font text-white/20 text-xs tracking-widest">HYBRID SYSTEM v1.0</div>
          <div className="mono-font text-white/10 text-xs">AYANOKOJI × JINWOO PROTOCOL</div>
          <div className="mono-font text-white/10 text-xs">52-WEEK TRANSFORMATION ENGINE</div>
        </div>
      </div>
    </div>
  );
}
