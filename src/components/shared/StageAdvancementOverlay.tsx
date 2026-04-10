import { motion } from 'framer-motion';
import { useSystemStore } from '../../store/systemStore';
import { useEffect } from 'react';

export default function StageAdvancementOverlay() {
  const { stageAdvancementMsg, dismissStageAdvancement, currentStage } = useSystemStore();

  useEffect(() => {
    const timer = setTimeout(dismissStageAdvancement, 6000);
    return () => clearTimeout(timer);
  }, [dismissStageAdvancement]);

  const stageColors = { 1: '#39ff14', 2: '#00d4ff', 3: '#9d4edd' };
  const color = stageColors[currentStage] || '#00d4ff';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={dismissStageAdvancement}
      className="fixed inset-0 z-50 flex items-center justify-center px-6"
      style={{ background: 'rgba(5,5,8,0.95)' }}>

      {/* Scan lines effect */}
      <div className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,212,255,0.02) 2px, rgba(0,212,255,0.02) 4px)',
        }} />

      <div className="relative z-10 w-full max-w-sm">
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.3 }}
          className="h-px mb-6"
          style={{ background: `linear-gradient(90deg, transparent, ${color}, transparent)` }} />

        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="system-font text-xs tracking-[4px] mb-3"
          style={{ color }}>
          ■ SYSTEM UPDATE ■
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
          className="system-font text-white text-2xl font-bold mb-4 leading-tight">
          {stageAdvancementMsg || 'STAGE ADVANCEMENT\nUNLOCKED'}
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="system-panel p-4 mb-6"
          style={{ borderColor: color + '44' }}>
          <div className="mono-font text-xs text-white/40 space-y-1">
            <div>{'> CRITERIA MET: CONFIRMED'}</div>
            <div>{'> PERFORMANCE: VALIDATED'}</div>
            <div>{'> NEW PROTOCOLS: LOADING...'}</div>
          </div>
        </motion.div>

        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.3, delay: 1 }}
          className="h-px"
          style={{ background: `linear-gradient(90deg, transparent, ${color}, transparent)` }} />

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          className="system-font text-white/20 text-xs tracking-widest text-center mt-4">
          TAP TO CONTINUE
        </motion.div>
      </div>
    </motion.div>
  );
}
