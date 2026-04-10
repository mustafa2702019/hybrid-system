import { ReactNode, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

interface Props {
  title: string;
  subtitle?: string;
  color?: string;
  completed?: boolean;
  children: ReactNode;
  defaultOpen?: boolean;
  xp?: number;
}

export default function TaskCard({ title, subtitle, color = '#00d4ff', completed, children, defaultOpen = false, xp }: Props) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <motion.div
      className="system-panel overflow-hidden"
      style={{ borderColor: completed ? color + '44' : '#1a1a3e' }}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <button
        className="w-full flex items-center justify-between p-4 text-left"
        onClick={() => setOpen(o => !o)}
      >
        <div className="flex items-center gap-3">
          <div className={`w-2 h-2 rounded-full flex-shrink-0 transition-all`}
            style={{ backgroundColor: completed ? color : '#1a1a3e', boxShadow: completed ? `0 0 6px ${color}` : 'none' }} />
          <div>
            <div className={`system-font text-sm font-bold ${completed ? '' : 'text-white/70'}`}
              style={completed ? { color } : {}}>
              {title}
            </div>
            {subtitle && <div className="text-white/30 text-xs">{subtitle}</div>}
          </div>
        </div>
        <div className="flex items-center gap-2">
          {xp && completed && (
            <div className="mono-font text-xs text-system-neon/50">+{xp}xp</div>
          )}
          <motion.div animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }}>
            <ChevronDown size={14} className="text-white/30" />
          </motion.div>
        </div>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 border-t border-system-border pt-3">
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
