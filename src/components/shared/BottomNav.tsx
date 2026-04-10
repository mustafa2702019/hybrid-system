import { LayoutDashboard, CheckSquare, BarChart3, Target, Music } from 'lucide-react';
import { useSystemStore } from '../../store/systemStore';

const TABS = [
  { id: 'dashboard', label: 'HOME', Icon: LayoutDashboard },
  { id: 'tasks', label: 'TASKS', Icon: CheckSquare },
  { id: 'stats', label: 'STATS', Icon: BarChart3 },
  { id: 'missions', label: 'OPS', Icon: Target },
  { id: 'music', label: 'AUDIO', Icon: Music },
] as const;

export default function BottomNav() {
  const { currentTab, setTab } = useSystemStore();

  return (
    <div className="relative z-10 border-t border-system-border glass-panel">
      <div className="flex">
        {TABS.map(({ id, label, Icon }) => {
          const active = currentTab === id;
          return (
            <button key={id} onClick={() => setTab(id)}
              className={`flex-1 flex flex-col items-center justify-center py-3 gap-1 transition-all duration-200 relative ${
                active ? 'tab-active' : ''
              }`}>
              {active && (
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-system-neon rounded-b"
                  style={{ boxShadow: '0 0 6px #00d4ff' }} />
              )}
              <Icon size={18} className={active ? 'text-system-neon' : 'text-white/30'} />
              <span className={`system-font text-[9px] tracking-widest ${active ? 'text-system-neon' : 'text-white/30'}`}>
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
