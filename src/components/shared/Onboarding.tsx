import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { saveProfile } from '../../lib/db';
import { useSystemStore } from '../../store/systemStore';
import type { UserProfile } from '../../types';

const steps = ['identity', 'calibration', 'schedule', 'mode', 'ready'] as const;
type Step = typeof steps[number];

export default function Onboarding() {
  const { setProfile } = useSystemStore();
  const [step, setStep] = useState<Step>('identity');
  const [form, setForm] = useState({
    username: '',
    startWeek: 1,
    currentStage: 1 as 1 | 2 | 3,
    wakeTimeTarget: '06:00',
    trainingIntensity: 'intermediate' as 'beginner' | 'intermediate' | 'advanced',
    defaultDayMode: 'green' as 'green' | 'yellow' | 'red',
  });

  const stepIndex = steps.indexOf(step);

  const next = () => {
    if (stepIndex < steps.length - 1) setStep(steps[stepIndex + 1]);
  };

  const complete = async () => {
    const profile: UserProfile = {
      username: form.username || 'OPERATOR',
      startDate: new Date().toISOString().split('T')[0],
      startWeek: form.startWeek,
      currentStage: form.currentStage,
      wakeTimeTarget: form.wakeTimeTarget,
      trainingIntensity: form.trainingIntensity,
      defaultDayMode: form.defaultDayMode,
      hardcoreMode: false,
      soundEnabled: true,
      vibrationEnabled: true,
      theme: 'hybrid',
      accentColor: 'neon',
      onboardingComplete: true,
      createdAt: new Date().toISOString(),
    };
    await saveProfile(profile);
    setProfile(profile);
    window.location.reload();
  };

  return (
    <div className="fixed inset-0 bg-system-bg grid-bg flex flex-col overflow-hidden">
      {/* Header */}
      <div className="p-6 text-center border-b border-system-border">
        <div className="system-font text-system-neon/60 text-xs tracking-widest mb-1">
          SYSTEM INITIALIZATION
        </div>
        <h1 className="system-font text-white text-xl font-bold">
          HYBRID SYSTEM
        </h1>
        <div className="system-font text-white/40 text-xs mt-1">AYANOKOJI × JINWOO</div>
      </div>

      {/* Progress dots */}
      <div className="flex justify-center gap-2 py-4">
        {steps.slice(0, -1).map((s, i) => (
          <div key={s} className={`w-2 h-2 rounded-full transition-all duration-300 ${
            i <= stepIndex ? 'bg-system-neon shadow-[0_0_6px_#00d4ff]' : 'bg-system-border'
          }`} />
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-6 py-4">
        <AnimatePresence mode="wait">
          {step === 'identity' && (
            <motion.div key="identity" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }} className="space-y-6">
              <div>
                <div className="system-font text-system-neon text-sm tracking-wider mb-1">STEP 01</div>
                <h2 className="text-white text-2xl font-bold mb-1">OPERATOR IDENTITY</h2>
                <p className="text-white/40 text-sm">Establish your designation in the system.</p>
              </div>
              <div className="system-panel p-4">
                <label className="system-font text-xs text-white/50 tracking-widest block mb-2">CODENAME</label>
                <input className="w-full bg-transparent border-0 border-b border-system-neon/30 focus:border-system-neon text-white text-lg system-font py-2 outline-none"
                  placeholder="Enter operator name..."
                  value={form.username}
                  onChange={e => setForm(f => ({ ...f, username: e.target.value }))}
                />
              </div>
              <div className="system-panel p-4">
                <label className="system-font text-xs text-white/50 tracking-widest block mb-2">CURRENT WEEK</label>
                <div className="flex gap-3">
                  {[1, 2, 3, 4, 5].map(w => (
                    <button key={w} onClick={() => setForm(f => ({ ...f, startWeek: w }))}
                      className={`flex-1 py-3 system-font text-sm border rounded transition-all ${
                        form.startWeek === w ? 'border-system-neon text-system-neon bg-system-neon/10' : 'border-system-border text-white/40'
                      }`}>
                      W{w}
                    </button>
                  ))}
                </div>
              </div>
              <div className="system-panel p-4">
                <label className="system-font text-xs text-white/50 tracking-widest block mb-2">CURRENT STAGE</label>
                <div className="grid grid-cols-3 gap-3">
                  {([1, 2, 3] as const).map(s => (
                    <button key={s} onClick={() => setForm(f => ({ ...f, currentStage: s }))}
                      className={`py-4 system-font text-sm border rounded transition-all ${
                        form.currentStage === s ? 'border-system-neon text-system-neon bg-system-neon/10' : 'border-system-border text-white/40'
                      }`}>
                      <div className="text-xl font-bold">{s}</div>
                      <div className="text-xs mt-1">{['Foundation', 'Strategy', 'Adaptation'][s - 1]}</div>
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {step === 'calibration' && (
            <motion.div key="calibration" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }} className="space-y-6">
              <div>
                <div className="system-font text-system-neon text-sm tracking-wider mb-1">STEP 02</div>
                <h2 className="text-white text-2xl font-bold mb-1">SYSTEM CALIBRATION</h2>
                <p className="text-white/40 text-sm">Configure your training parameters.</p>
              </div>
              <div className="system-panel p-4">
                <label className="system-font text-xs text-white/50 tracking-widest block mb-3">TARGET WAKE TIME</label>
                <input type="time" className="w-full system-font text-system-neon text-2xl text-center bg-transparent border border-system-neon/30 rounded p-3"
                  value={form.wakeTimeTarget}
                  onChange={e => setForm(f => ({ ...f, wakeTimeTarget: e.target.value }))} />
              </div>
              <div className="system-panel p-4">
                <label className="system-font text-xs text-white/50 tracking-widest block mb-3">TRAINING INTENSITY</label>
                {(['beginner', 'intermediate', 'advanced'] as const).map(level => (
                  <button key={level} onClick={() => setForm(f => ({ ...f, trainingIntensity: level }))}
                    className={`w-full py-3 mb-2 border rounded flex items-center justify-between px-4 transition-all ${
                      form.trainingIntensity === level ? 'border-system-neon text-system-neon bg-system-neon/5' : 'border-system-border text-white/40'
                    }`}>
                    <span className="system-font text-sm uppercase">{level}</span>
                    {form.trainingIntensity === level && <span className="text-xs">◀ SELECTED</span>}
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {step === 'schedule' && (
            <motion.div key="schedule" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }} className="space-y-6">
              <div>
                <div className="system-font text-system-neon text-sm tracking-wider mb-1">STEP 03</div>
                <h2 className="text-white text-2xl font-bold mb-1">STAGE OVERVIEW</h2>
                <p className="text-white/40 text-sm">The 52-week path ahead.</p>
              </div>
              {[
                { stage: 1, name: 'FOUNDATION', weeks: 'Weeks 1–12', color: '#39ff14', desc: 'Discipline, observation, baseline strength' },
                { stage: 2, name: 'STRATEGY & CONTROL', weeks: 'Weeks 13–28', color: '#00d4ff', desc: 'Prediction, influence, emotional composure' },
                { stage: 3, name: 'HIGH-STAKES ADAPTATION', weeks: 'Weeks 29–52', color: '#9d4edd', desc: 'Chaos exposure, missions, failure cycles' },
              ].map(s => (
                <div key={s.stage} className="system-panel p-4" style={{ borderColor: s.color + '33' }}>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="system-font font-bold text-lg" style={{ color: s.color }}>0{s.stage}</div>
                    <div>
                      <div className="system-font text-sm text-white">{s.name}</div>
                      <div className="mono-font text-xs text-white/40">{s.weeks}</div>
                    </div>
                  </div>
                  <p className="text-white/60 text-sm">{s.desc}</p>
                </div>
              ))}
            </motion.div>
          )}

          {step === 'mode' && (
            <motion.div key="mode" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }} className="space-y-6">
              <div>
                <div className="system-font text-system-neon text-sm tracking-wider mb-1">STEP 04</div>
                <h2 className="text-white text-2xl font-bold mb-1">DEFAULT DAY MODE</h2>
                <p className="text-white/40 text-sm">Your baseline operational mode.</p>
              </div>
              {[
                { mode: 'green', label: 'GREEN — FULL MODE', desc: 'Complete all tasks. Maximum XP gain.', color: '#39ff14', detail: 'Recommended for most days' },
                { mode: 'yellow', label: 'YELLOW — REDUCED MODE', desc: 'Auto-reduced workload. 70% XP.', color: '#ffd700', detail: 'For busy or moderate days' },
                { mode: 'red', label: 'RED — MINIMUM VIABLE', desc: 'Anchors only. 40% XP. Streak maintained.', color: '#ff3333', detail: 'For extreme low-energy days' },
              ].map(m => (
                <button key={m.mode} onClick={() => setForm(f => ({ ...f, defaultDayMode: m.mode as 'green' | 'yellow' | 'red' }))}
                  className={`w-full system-panel p-4 text-left transition-all ${
                    form.defaultDayMode === m.mode ? 'ring-1' : ''
                  }`}
                  style={form.defaultDayMode === m.mode ? { borderColor: m.color, boxShadow: `0 0 10px ${m.color}22` } : {}}>
                  <div className="system-font text-sm mb-1" style={{ color: m.color }}>{m.label}</div>
                  <div className="text-white/70 text-sm">{m.desc}</div>
                  <div className="text-white/30 text-xs mt-1">{m.detail}</div>
                </button>
              ))}
            </motion.div>
          )}

          {step === 'ready' && (
            <motion.div key="ready" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }} className="flex flex-col items-center justify-center min-h-64 text-center space-y-6">
              <motion.div
                animate={{ scale: [1, 1.05, 1] }} transition={{ duration: 2, repeat: Infinity }}
                className="w-32 h-32 rounded-full border-2 border-system-neon flex items-center justify-center"
                style={{ boxShadow: '0 0 40px #00d4ff66, inset 0 0 30px #00d4ff22' }}>
                <span className="system-font text-system-neon text-3xl font-black">HS</span>
              </motion.div>
              <div>
                <div className="system-font text-system-neon text-sm tracking-widest mb-2">OPERATOR: {form.username || 'UNNAMED'}</div>
                <h2 className="text-white text-3xl font-bold mb-2 system-font">SYSTEM READY</h2>
                <p className="text-white/50 text-sm">Your 52-week transformation begins now.</p>
              </div>
              <div className="w-full system-panel p-4">
                <div className="grid grid-cols-2 gap-3 text-left">
                  <div><div className="text-white/40 text-xs mono-font">STAGE</div><div className="text-white system-font">{form.currentStage}</div></div>
                  <div><div className="text-white/40 text-xs mono-font">WEEK</div><div className="text-white system-font">{form.startWeek}</div></div>
                  <div><div className="text-white/40 text-xs mono-font">WAKE</div><div className="text-white system-font">{form.wakeTimeTarget}</div></div>
                  <div><div className="text-white/40 text-xs mono-font">INTENSITY</div><div className="text-white system-font uppercase">{form.trainingIntensity}</div></div>
                </div>
              </div>
              <button onClick={complete}
                className="w-full py-4 system-font text-black font-bold text-sm tracking-widest rounded transition-all active:scale-95"
                style={{ background: 'linear-gradient(135deg, #00d4ff, #9d4edd)', boxShadow: '0 0 20px #00d4ff44' }}>
                INITIALIZE SYSTEM
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Navigation */}
      {step !== 'ready' && (
        <div className="p-6 border-t border-system-border">
          <button onClick={next} disabled={step === 'identity' && !form.username.trim()}
            className="w-full py-4 system-font text-sm tracking-widest border border-system-neon text-system-neon rounded transition-all hover:bg-system-neon/10 active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed">
            CONTINUE →
          </button>
        </div>
      )}
    </div>
  );
}
