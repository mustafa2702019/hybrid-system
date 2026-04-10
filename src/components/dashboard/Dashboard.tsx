import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useSystemStore } from '../../store/systemStore';
import { getDailyRecord } from '../../lib/db';
import { getDailyQuote, STAGE1_WORKOUT_SCHEDULE, calcDailyCompletion } from '../../utils/scoring';
import StageBanner from './StageBanner';
import StatusPanel from './StatusPanel';
import XPPanel from './XPPanel';
import QuoteBlock from './QuoteBlock';
import WeeklySnapshot from './WeeklySnapshot';

export default function Dashboard() {
  const { profile, currentWeek, currentStage, todayDate, xp } = useSystemStore();
  const [todayRecord, setTodayRecord] = useState<any>(null);
  const todayDow = new Date().getDay();
  const workout = STAGE1_WORKOUT_SCHEDULE[todayDow];
  const quote = getDailyQuote(todayDate);

  useEffect(() => {
    getDailyRecord(todayDate).then(setTodayRecord);
  }, [todayDate]);

  const completion = todayRecord ? calcDailyCompletion(todayRecord, currentStage) : 0;

  return (
    <div className="pb-6 min-h-full">
      <div className="px-4 pt-6 pb-3 border-b border-system-border relative">
        <div className="flex items-center justify-between mb-1">
          <div className="system-font text-system-neon/60 text-xs tracking-widest">HYBRID SYSTEM</div>
          <div className="mono-font text-white/30 text-xs">{todayDate}</div>
        </div>
        <div className="flex items-baseline gap-3">
          <h1 className="system-font text-white text-xl font-bold">
            {profile?.username || 'OPERATOR'}
          </h1>
          <div className="rank-badge rank-B text-xs">LVL {xp.level}</div>
        </div>
        <motion.div
          className="absolute bottom-0 left-0 h-px bg-gradient-to-r from-transparent via-system-neon to-transparent w-full opacity-50"
          animate={{ opacity: [0.2, 0.6, 0.2] }}
          transition={{ duration: 3, repeat: Infinity }}
        />
      </div>

      <div className="px-4 space-y-4 pt-4">
        <StageBanner />
        <XPPanel />
        <StatusPanel todayRecord={todayRecord} completion={completion} />
        {currentStage === 1 && (
          <motion.div className="system-panel p-4" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <div className="flex items-center justify-between mb-3">
              <div className="system-font text-xs text-white/50 tracking-widest">TODAY'S TRAINING</div>
              <div className={`mono-font text-xs px-2 py-1 rounded border ${workout.isRest ? 'text-white/30 border-white/10' : 'text-system-green border-system-green/30'}`}>
                {workout.isRest ? 'REST DAY' : 'ACTIVE'}
              </div>
            </div>
            <div className="text-white font-semibold mb-1">{workout.type}</div>
            <div className="text-white/50 text-sm">{workout.description}</div>
          </motion.div>
        )}
        <QuoteBlock quote={quote} />
        <WeeklySnapshot week={currentWeek} stage={currentStage} />
      </div>
    </div>
  );
}
