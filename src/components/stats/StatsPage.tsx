import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, Radar } from 'recharts';
import { useSystemStore } from '../../store/systemStore';
import { db } from '../../lib/db';
import type { RPGAttributes } from '../../types';
import { ACHIEVEMENTS_CATALOG } from '../../utils/scoring';

export default function StatsPage() {
  const { xp, currentStage, profile } = useSystemStore();
  const [dailyData, setDailyData] = useState<any[]>([]);
  const [attrs, setAttrs] = useState<RPGAttributes>({ strength: 10, perception: 10, intelligence: 10, charisma: 10, discipline: 10, adaptability: 10 });
  const [achievements, setAchievements] = useState(ACHIEVEMENTS_CATALOG);
  const [totalTraining, setTotalTraining] = useState(0);
  const [tab, setTab] = useState<'stats' | 'attrs' | 'achievements'>('stats');

  useEffect(() => {
    async function load() {
      const days = await db.daily.orderBy('date').limit(30).toArray();
      setDailyData(days.map(d => ({
        date: d.date.slice(5),
        completion: Math.round((d.completionPercent || 0) * 100),
        xp: d.xpEarned || 0,
      })));

      const workouts = await db.workouts.count();
      setTotalTraining(workouts);

      // Calculate attributes from records
      const obsDays = days.filter(d => d.observationComplete);
      const obsCorrRate = obsDays.length ? obsDays.filter(d => d.observationAccuracy === 'correct').length / obsDays.length : 0.1;
      const trainingDays = days.filter(d => d.training).length;
      const journalDays = days.filter(d => d.journalComplete).length;
      const influenceDays = days.filter(d => d.influenceAttempt).length;
      const influenceSuccess = days.filter(d => d.influenceResult === 'success').length;
      const influenceRate = influenceDays > 0 ? influenceSuccess / influenceDays : 0.1;

      setAttrs({
        strength: Math.min(100, 10 + trainingDays * 2),
        perception: Math.min(100, 10 + obsCorrRate * 80),
        intelligence: Math.min(100, 10 + journalDays * 1.5),
        charisma: Math.min(100, 10 + influenceRate * 80),
        discipline: Math.min(100, 10 + (trainingDays + journalDays) * 0.8),
        adaptability: Math.min(100, 10 + xp.level * 0.8),
      });

      const dbAchievements = await db.achievements.toArray();
      if (dbAchievements.length > 0) {
        setAchievements(prev => prev.map(a => {
          const found = dbAchievements.find(d => d.id === a.id);
          return found ? { ...a, ...found } : a;
        }));
      }
    }
    load();
  }, [xp.level]);

  const radarData = [
    { attr: 'STR', value: attrs.strength },
    { attr: 'PER', value: attrs.perception },
    { attr: 'INT', value: attrs.intelligence },
    { attr: 'CHA', value: attrs.charisma },
    { attr: 'DIS', value: attrs.discipline },
    { attr: 'ADP', value: attrs.adaptability },
  ];

  const attrList = [
    { key: 'strength', label: 'STRENGTH', desc: 'Workout consistency', color: '#ff6b35', val: attrs.strength },
    { key: 'perception', label: 'PERCEPTION', desc: 'Observation accuracy', color: '#9d4edd', val: attrs.perception },
    { key: 'intelligence', label: 'INTELLIGENCE', desc: 'Micro-skill consistency', color: '#00d4ff', val: attrs.intelligence },
    { key: 'charisma', label: 'CHARISMA', desc: 'Influence success rate', color: '#ffd700', val: attrs.charisma },
    { key: 'discipline', label: 'DISCIPLINE', desc: 'Wake & journal consistency', color: '#39ff14', val: attrs.discipline },
    { key: 'adaptability', label: 'ADAPTABILITY', desc: 'Failure cycle + chaos', color: '#ff3333', val: attrs.adaptability },
  ];

  return (
    <div className="pb-6 min-h-full">
      <div className="px-4 pt-6 pb-3 border-b border-system-border">
        <div className="system-font text-system-neon/60 text-xs tracking-widest mb-1">STATUS WINDOW</div>
        <h1 className="system-font text-white text-xl font-bold">OPERATOR PROFILE</h1>
      </div>

      {/* Profile card — Solo Leveling style */}
      <div className="mx-4 mt-4 system-panel p-4" style={{ borderColor: '#9d4edd44' }}>
        <div className="flex items-center gap-4">
          <div className="relative">
            <div className="w-16 h-16 rounded-full border-2 border-purple-400/50 flex items-center justify-center"
              style={{ background: 'radial-gradient(circle, #9d4edd22, #050508)', boxShadow: '0 0 20px #9d4edd33' }}>
              <span className="system-font text-purple-400 font-black text-xl">
                {(profile?.username || 'O')[0].toUpperCase()}
              </span>
            </div>
            <motion.div className="absolute inset-0 rounded-full border border-purple-400/20"
              animate={{ scale: [1, 1.3, 1], opacity: [0.5, 0, 0.5] }}
              transition={{ duration: 3, repeat: Infinity }} />
          </div>
          <div className="flex-1">
            <div className="system-font text-white text-lg font-bold">{profile?.username || 'OPERATOR'}</div>
            <div className="mono-font text-purple-400/60 text-xs">HYBRID SYSTEM OPERATOR</div>
            <div className="flex items-center gap-2 mt-1">
              <div className="rank-badge rank-B text-xs">LVL {xp.level}</div>
              <div className="data-tag">STAGE {currentStage}</div>
            </div>
          </div>
          <div className="text-right">
            <div className="system-font text-2xl font-black text-white">{xp.totalXP.toLocaleString()}</div>
            <div className="mono-font text-white/30 text-xs">TOTAL XP</div>
          </div>
        </div>
      </div>

      {/* Tab selector */}
      <div className="flex px-4 mt-4 gap-2">
        {(['stats', 'attrs', 'achievements'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`flex-1 py-2 system-font text-xs rounded border transition-all uppercase ${
              tab === t ? 'border-system-neon text-system-neon bg-system-neon/10' : 'border-system-border text-white/30'
            }`}>{t}</button>
        ))}
      </div>

      <div className="px-4 mt-4 space-y-4">
        {tab === 'stats' && (
          <motion.div className="space-y-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            {/* XP Growth */}
            {dailyData.length > 1 && (
              <div className="system-panel p-4">
                <div className="system-font text-xs text-white/50 tracking-widest mb-3">XP GROWTH (30 DAYS)</div>
                <ResponsiveContainer width="100%" height={120}>
                  <LineChart data={dailyData}>
                    <XAxis dataKey="date" tick={{ fill: '#ffffff30', fontSize: 10 }} axisLine={false} tickLine={false} />
                    <YAxis hide />
                    <Tooltip
                      contentStyle={{ background: '#0a0a16', border: '1px solid #1a1a3e', borderRadius: 4 }}
                      labelStyle={{ color: '#ffffff60', fontSize: 11 }}
                      itemStyle={{ color: '#00d4ff', fontSize: 11 }}
                    />
                    <Line type="monotone" dataKey="xp" stroke="#00d4ff" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* Key metrics */}
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'LEVEL', value: xp.level, color: '#00d4ff' },
                { label: 'STAGE', value: currentStage, color: '#9d4edd' },
                { label: 'SESSIONS', value: totalTraining, color: '#39ff14' },
                { label: 'TOTAL XP', value: xp.totalXP.toLocaleString(), color: '#ffd700' },
              ].map(m => (
                <div key={m.label} className="stat-card">
                  <div className="mono-font text-xs text-white/30 mb-1">{m.label}</div>
                  <div className="system-font text-2xl font-bold" style={{ color: m.color }}>{m.value}</div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {tab === 'attrs' && (
          <motion.div className="space-y-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            {/* Radar */}
            <div className="system-panel p-4">
              <div className="system-font text-xs text-white/50 tracking-widest mb-3">ATTRIBUTE MATRIX</div>
              <ResponsiveContainer width="100%" height={200}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="#1a1a3e" />
                  <PolarAngleAxis dataKey="attr" tick={{ fill: '#ffffff50', fontSize: 11, fontFamily: 'Orbitron' }} />
                  <Radar dataKey="value" stroke="#9d4edd" fill="#9d4edd" fillOpacity={0.2} />
                </RadarChart>
              </ResponsiveContainer>
            </div>

            {/* Attribute bars */}
            {attrList.map((a, i) => (
              <motion.div key={a.key} className="stat-card"
                initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}>
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <div className="system-font text-sm font-bold" style={{ color: a.color }}>{a.label}</div>
                    <div className="mono-font text-xs text-white/30">{a.desc}</div>
                  </div>
                  <div className="system-font text-xl font-black" style={{ color: a.color }}>{Math.round(a.val)}</div>
                </div>
                <div className="xp-bar">
                  <motion.div className="xp-bar-fill"
                    style={{ background: a.color }}
                    initial={{ width: 0 }}
                    animate={{ width: `${a.val}%` }}
                    transition={{ duration: 0.8, delay: i * 0.05 }} />
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}

        {tab === 'achievements' && (
          <motion.div className="space-y-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="system-font text-xs text-white/40 tracking-widest">
              {achievements.filter(a => a.unlocked).length}/{achievements.length} UNLOCKED
            </div>
            {achievements.map((a, i) => (
              <motion.div key={a.id}
                className={`system-panel p-3 flex items-center gap-3 ${!a.unlocked ? 'opacity-30' : ''}`}
                style={a.unlocked ? { borderColor: '#ffd70033' } : {}}
                initial={{ opacity: 0, y: 8 }} animate={{ opacity: a.unlocked ? 1 : 0.3, y: 0 }}
                transition={{ delay: i * 0.03 }}>
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-xl flex-shrink-0 ${
                  a.unlocked ? 'bg-yellow-500/10 border border-yellow-500/30' : 'bg-white/5 border border-white/10'
                }`}>
                  {a.unlocked ? a.icon : '🔒'}
                </div>
                <div className="flex-1 min-w-0">
                  <div className={`system-font text-sm ${a.unlocked ? 'text-yellow-400' : 'text-white/30'}`}>{a.title}</div>
                  <div className="text-white/30 text-xs truncate">{a.description}</div>
                </div>
                <div className="mono-font text-xs text-yellow-400/50 flex-shrink-0">+{a.xpReward}</div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
}
