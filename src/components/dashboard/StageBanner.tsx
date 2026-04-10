import { motion } from 'framer-motion';
import { useSystemStore } from '../../store/systemStore';

const STAGE_INFO = {
  1: { name: 'FOUNDATION', color: '#39ff14', range: 'Weeks 1–12', desc: 'Discipline · Observation · Baseline Strength' },
  2: { name: 'STRATEGY & CONTROL', color: '#00d4ff', range: 'Weeks 13–28', desc: 'Prediction · Influence · Emotional Control' },
  3: { name: 'HIGH-STAKES ADAPTATION', color: '#9d4edd', range: 'Weeks 29–52', desc: 'Chaos Exposure · Missions · Failure Cycles' },
};

export default function StageBanner() {
  const { currentStage, currentWeek } = useSystemStore();
  const info = STAGE_INFO[currentStage];
  const totalWeeks = currentStage === 1 ? 12 : currentStage === 2 ? 16 : 24;
  const stageStartWeek = currentStage === 1 ? 1 : currentStage === 2 ? 13 : 29;
  const weekInStage = Math.max(1, currentWeek - stageStartWeek + 1);
  const progress = Math.min(100, (weekInStage / totalWeeks) * 100);

  return (
    <motion.div
      className="system-panel p-4 relative overflow-hidden"
      style={{ borderColor: info.color + '33' }}
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
    >
      {/* Background glow */}
      <div className="absolute inset-0 opacity-5" style={{ background: `radial-gradient(ellipse at top left, ${info.color}, transparent 70%)` }} />

      <div className="relative">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2">
            <div className="system-font text-xs font-bold" style={{ color: info.color }}>
              STAGE {currentStage}
            </div>
            <div className="data-tag">W{currentWeek}</div>
          </div>
          <div className="mono-font text-white/30 text-xs">{info.range}</div>
        </div>

        <div className="system-font text-white font-bold text-lg leading-tight mb-1">{info.name}</div>
        <div className="text-white/40 text-xs mb-3">{info.desc}</div>

        {/* Progress bar */}
        <div className="flex items-center gap-2">
          <div className="flex-1 xp-bar">
            <motion.div
              className="xp-bar-fill"
              style={{ background: `linear-gradient(90deg, ${info.color}88, ${info.color})` }}
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 1, ease: 'easeOut', delay: 0.3 }}
            />
          </div>
          <div className="mono-font text-xs" style={{ color: info.color }}>{Math.round(progress)}%</div>
        </div>

        <div className="mono-font text-white/20 text-xs mt-1">
          Week {weekInStage} of {totalWeeks} in stage
        </div>
      </div>
    </motion.div>
  );
}
