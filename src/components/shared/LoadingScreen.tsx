import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

const BOOT_LINES = [
  'INITIALIZING HYBRID SYSTEM...',
  'LOADING AYANOKOJI PROTOCOL...',
  'SYNCING JINWOO SHADOW ENGINE...',
  'CALIBRATING OBSERVATION MATRIX...',
  'SYSTEM READY.',
];

export default function LoadingScreen() {
  const [lines, setLines] = useState<string[]>([]);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    BOOT_LINES.forEach((line, i) => {
      setTimeout(() => {
        setLines(prev => [...prev, line]);
        setProgress(((i + 1) / BOOT_LINES.length) * 100);
      }, i * 350);
    });
  }, []);

  return (
    <div className="fixed inset-0 bg-system-bg grid-bg flex flex-col items-center justify-center z-50 px-8">
      {/* Aura rings */}
      <div className="relative mb-10">
        {[80, 60, 40].map((size, i) => (
          <motion.div key={i} className="absolute rounded-full border border-system-neon/20"
            style={{ width: size * 2, height: size * 2, top: -size, left: -size }}
            animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.6, 0.3] }}
            transition={{ duration: 2, delay: i * 0.3, repeat: Infinity }} />
        ))}
        <div className="relative z-10 w-24 h-24 rounded-full border border-system-neon/60 flex items-center justify-center"
          style={{ boxShadow: '0 0 30px #00d4ff44, inset 0 0 20px #00d4ff22' }}>
          <motion.span className="system-font text-system-neon text-2xl font-black"
            animate={{ opacity: [0.5, 1, 0.5] }} transition={{ duration: 1.5, repeat: Infinity }}>
            HS
          </motion.span>
        </div>
      </div>

      <div className="system-font text-system-neon/80 text-xs tracking-widest mb-8">
        HYBRID SYSTEM v1.0 — AYANOKOJI × JINWOO
      </div>

      {/* Boot log */}
      <div className="w-full max-w-sm mono-font text-xs space-y-1 mb-8">
        {lines.map((line, i) => (
          <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
            className={i === lines.length - 1 ? 'text-system-neon' : 'text-white/30'}>
            {'> '}{line}
          </motion.div>
        ))}
        {lines.length < BOOT_LINES.length && (
          <motion.span className="text-system-neon" animate={{ opacity: [0, 1] }}
            transition={{ duration: 0.5, repeat: Infinity }}>█</motion.span>
        )}
      </div>

      {/* Progress bar */}
      <div className="w-full max-w-sm xp-bar">
        <motion.div className="xp-bar-fill"
          animate={{ width: `${progress}%` }} transition={{ duration: 0.3 }} />
      </div>
      <div className="mono-font text-system-neon/40 text-xs mt-2">{Math.round(progress)}%</div>
    </div>
  );
}
