import { motion } from 'framer-motion';
import { useSystemStore } from '../../store/systemStore';
import { useEffect } from 'react';

export default function LevelUpOverlay() {
  const { levelUpNewLevel, dismissLevelUp, profile } = useSystemStore();

  useEffect(() => {
    const timer = setTimeout(dismissLevelUp, 4000);
    return () => clearTimeout(timer);
  }, [dismissLevelUp]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={dismissLevelUp}
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: 'radial-gradient(ellipse at center, #9d4edd33 0%, #050508ee 70%)' }}>
      <div className="text-center space-y-4">
        {[120, 90, 60].map((size, i) => (
          <motion.div key={i}
            className="absolute rounded-full border border-system-purple/30"
            style={{ width: size * 2, height: size * 2, top: '50%', left: '50%', marginTop: -size, marginLeft: -size }}
            animate={{ scale: [1, 2], opacity: [0.6, 0] }}
            transition={{ duration: 2, delay: i * 0.2, repeat: Infinity }} />
        ))}

        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 200, damping: 15 }}
          className="relative z-10">
          <div className="system-font text-system-neon text-xs tracking-[4px] mb-3">SYSTEM NOTIFICATION</div>
          <div className="system-font text-white/60 text-sm tracking-widest mb-2">LEVEL UP</div>
          <motion.div
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 1, repeat: Infinity }}
            className="system-font font-black text-8xl"
            style={{ color: '#ffd700', textShadow: '0 0 40px #ffd70088, 0 0 80px #ffd70044' }}>
            {levelUpNewLevel}
          </motion.div>
          <div className="system-font text-white/40 text-sm mt-2 tracking-widest">
            {profile?.username || 'OPERATOR'} · RANK INCREASED
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="relative z-10 mt-6 system-font text-white/20 text-xs tracking-widest">
          TAP TO CONTINUE
        </motion.div>
      </div>
    </motion.div>
  );
}
