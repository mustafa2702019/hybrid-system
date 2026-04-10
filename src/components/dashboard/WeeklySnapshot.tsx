import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { db } from '../../lib/db';
import type { Stage } from '../../types';

interface Props {
  week: number;
  stage: Stage;
}

export default function WeeklySnapshot({ week, stage }: Props) {
  const [record, setRecord] = useState<any>(null);
  const [dailyAvg, setDailyAvg] = useState(0);

  useEffect(() => {
    db.weekly.where('week').equals(week).first().then(setRecord);

    // Compute avg from daily records this week
    const now = new Date();
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay());
    db.daily.where('week').equals(week).toArray().then(days => {
      if (days.length === 0) { setDailyAvg(0); return; }
      const avg = days.reduce((s, d) => s + (d.completionPercent || 0), 0) / days.length;
      setDailyAvg(avg);
    });
  }, [week]);

  const score = record?.stageScore ?? dailyAvg * 100;
  const compliance = record?.compliancePercent ?? dailyAvg * 100;

  const metrics = [
    { label: 'STAGE SCORE', value: `${Math.round(score)}%`, color: score >= 85 ? '#39ff14' : score >= 70 ? '#ffd700' : '#ff3333' },
    { label: 'COMPLIANCE', value: `${Math.round(compliance)}%`, color: '#00d4ff' },
    { label: 'WEEK', value: `W${week}`, color: '#9d4edd' },
    { label: 'STAGE', value: `${stage}`, color: '#ff6b35' },
  ];

  return (
    <motion.div
      className="system-panel p-4"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5 }}
    >
      <div className="system-font text-xs text-white/50 tracking-widest mb-3">WEEKLY SNAPSHOT</div>
      <div className="grid grid-cols-4 gap-2">
        {metrics.map(m => (
          <div key={m.label} className="text-center">
            <div className="system-font text-lg font-bold" style={{ color: m.color }}>{m.value}</div>
            <div className="mono-font text-white/30 text-[9px] mt-0.5">{m.label}</div>
          </div>
        ))}
      </div>

      {record?.passed && (
        <div className="mt-3 flex items-center gap-2 justify-center">
          <div className="w-1.5 h-1.5 rounded-full bg-system-green" style={{ boxShadow: '0 0 4px #39ff14' }} />
          <span className="system-font text-system-green text-xs tracking-wider">WEEK PASSED</span>
        </div>
      )}
    </motion.div>
  );
}
