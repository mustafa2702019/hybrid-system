import { motion } from 'framer-motion';
import { useSystemStore } from '../../store/systemStore';

export default function XPPanel() {
  const { xp } = useSystemStore();
  const xpForLevel = (l: number) => 100 + l * 50;
  const needed = xpForLevel(xp.level);
  const pct = Math.min(100, (xp.currentXP / needed) * 100);

  const getRankLabel = (lvl: number) => {
    if (lvl >= 90) return { label: 'MONARCH', color: '#ffd700' };
    if (lvl >= 70) return { label: 'SHADOW', color: '#9d4edd' };
    if (lvl >= 50) return { label: 'ELITE', color: '#00d4ff' };
    if (lvl >= 30) return { label: 'HUNTER', color: '#39ff14' };
    if (lvl >= 15) return { label: 'FIGHTER', color: '#ff6b35' };
    return { label: 'E-RANK', color: '#888' };
  };

  const rank = getRankLabel(xp.level);

  return (
    <motion.div
      className="system-panel p-4"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="system-font text-xs text-white/50 tracking-widest">OPERATOR STATUS</div>
        <div className="system-font text-xs font-bold" style={{ color: rank.color }}>{rank.label}</div>
      </div>

      <div className="flex items-end justify-between mb-2">
        <div>
          <div className="text-white/40 text-xs mono-font">LEVEL</div>
          <div className="system-font text-4xl font-black text-white"
            style={{ textShadow: '0 0 20px #00d4ff44' }}>
            {xp.level}
          </div>
        </div>
        <div className="text-right">
          <div className="text-white/40 text-xs mono-font">TOTAL XP</div>
          <div className="system-font text-lg text-system-neon">{xp.totalXP.toLocaleString()}</div>
        </div>
      </div>

      {/* XP Bar */}
      <div className="xp-bar mb-1">
        <motion.div
          className="xp-bar-fill"
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 1.2, ease: 'easeOut', delay: 0.4 }}
        />
      </div>
      <div className="flex justify-between mono-font text-xs text-white/30">
        <span>{xp.currentXP} XP</span>
        <span>{needed} XP needed</span>
      </div>
    </motion.div>
  );
}
