import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Settings } from 'lucide-react';
import { useSystemStore } from './store/systemStore';
import Onboarding from './components/shared/Onboarding';
import BottomNav from './components/shared/BottomNav';
import Dashboard from './components/dashboard/Dashboard';
import DailyTasks from './components/tasks/DailyTasks';
import StatsPage from './components/stats/StatsPage';
import MissionsPage from './components/missions/MissionsPage';
import MusicPlayer from './components/music/MusicPlayer';
import LevelUpOverlay from './components/shared/LevelUpOverlay';
import StageAdvancementOverlay from './components/shared/StageAdvancementOverlay';
import AchievementPopup from './components/shared/AchievementPopup';
import LoadingScreen from './components/shared/LoadingScreen';
import SettingsPage from './components/settings/SettingsPage';

export default function App() {
  const { init, isLoading, profile, currentTab,
    showLevelUpOverlay, showStageAdvancement, showAchievementPopup } = useSystemStore();
  const [booting, setBooting] = useState(true);
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    init().then(() => {
      setTimeout(() => setBooting(false), 2200);
    });
  }, [init]);

  if (booting || isLoading) return <LoadingScreen />;
  if (!profile?.onboardingComplete) return <Onboarding />;

  return (
    <div className="relative flex flex-col h-full w-full overflow-hidden bg-system-bg">
      <div className="scanline" />

      {/* Settings button */}
      <button
        onClick={() => setShowSettings(true)}
        className="fixed top-4 right-4 z-30 p-2 rounded-lg border border-system-border bg-system-panel/80 text-white/30 hover:text-white/70 transition-colors backdrop-blur-sm"
      >
        <Settings size={18} />
      </button>

      {/* Main content */}
      <div className="flex-1 overflow-hidden relative">
        <AnimatePresence mode="wait">
          {currentTab === 'dashboard' && (
            <motion.div key="dashboard" className="absolute inset-0 overflow-y-auto"
              initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }} transition={{ duration: 0.2 }}>
              <Dashboard />
            </motion.div>
          )}
          {currentTab === 'tasks' && (
            <motion.div key="tasks" className="absolute inset-0 overflow-y-auto"
              initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }} transition={{ duration: 0.2 }}>
              <DailyTasks />
            </motion.div>
          )}
          {currentTab === 'stats' && (
            <motion.div key="stats" className="absolute inset-0 overflow-y-auto"
              initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }} transition={{ duration: 0.2 }}>
              <StatsPage />
            </motion.div>
          )}
          {currentTab === 'missions' && (
            <motion.div key="missions" className="absolute inset-0 overflow-y-auto"
              initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }} transition={{ duration: 0.2 }}>
              <MissionsPage />
            </motion.div>
          )}
          {currentTab === 'music' && (
            <motion.div key="music" className="absolute inset-0 overflow-y-auto"
              initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }} transition={{ duration: 0.2 }}>
              <MusicPlayer />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <BottomNav />

      {/* Settings drawer */}
      <AnimatePresence>
        {showSettings && (
          <>
            <motion.div
              className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setShowSettings(false)}
            />
            <motion.div
              className="fixed inset-y-0 right-0 z-50 w-full max-w-sm overflow-y-auto"
              style={{ background: '#080810', borderLeft: '1px solid #1a1a3e' }}
              initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            >
              <div className="flex items-center justify-between px-4 pt-6 pb-3 border-b border-system-border">
                <button onClick={() => setShowSettings(false)}
                  className="system-font text-white/30 text-xs hover:text-white/70 transition-colors">
                  ← CLOSE
                </button>
              </div>
              <SettingsPage />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Global overlays */}
      <AnimatePresence>
        {showLevelUpOverlay && <LevelUpOverlay />}
        {showStageAdvancement && <StageAdvancementOverlay />}
        {showAchievementPopup && <AchievementPopup />}
      </AnimatePresence>
    </div>
  );
}
