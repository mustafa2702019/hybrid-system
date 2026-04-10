import { motion } from 'framer-motion';
import { useSystemStore } from '../../store/systemStore';
import { useEffect } from 'react';

export default function AchievementPopup() {
  const { achievementPopupData, dismissAchievement } = useSystemStore();

  useEffect(() => {
    const timer = setTimeout(dismissAchievement, 3500);
    return () => clearTimeout(timer);
  }, [dismissAchievement]);

  if (!achievementPopupData) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -80, x: '-50%' }}
      animate={{ opacity: 1, y: 0, x: '-50%' }}
      exit={{ opacity: 0, y: -80, x: '-50%' }}
      className="fixed top-16 left-1/2 z-50 w-72"
      onClick={dismissAchievement}>
      <div className="system-panel p-4 neon-border">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-lg flex items-center justify-center text-2xl border border-system-neon/30 bg-system-neon/5">
            {achievementPopupData.icon}
          </div>
          <div className="flex-1">
            <div className="system-font text-xs text-system-neon tracking-widest mb-1">ACHIEVEMENT UNLOCKED</div>
            <div className="text-white font-semibold text-sm">{achievementPopupData.title}</div>
            <div className="mono-font text-xs text-system-gold mt-1">+{achievementPopupData.xp} XP</div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
