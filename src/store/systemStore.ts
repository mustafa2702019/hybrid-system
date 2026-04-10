import { create } from 'zustand';
import type { UserProfile, XPRecord, DailyRecord, Stage, DayMode } from '../types';
import { getProfile, getXP, getDailyRecord, addXP } from '../lib/db';
import { getWeekNumber } from '../utils/scoring';

interface SystemState {
  // Profile
  profile: UserProfile | null;
  xp: XPRecord;
  todayRecord: DailyRecord | null;
  currentTab: 'dashboard' | 'tasks' | 'stats' | 'missions' | 'music';
  currentWeek: number;
  currentStage: Stage;
  isLoading: boolean;
  showLevelUpOverlay: boolean;
  levelUpNewLevel: number;
  showStageAdvancement: boolean;
  stageAdvancementMsg: string;
  showAchievementPopup: boolean;
  achievementPopupData: { title: string; icon: string; xp: number } | null;
  todayDate: string;

  // Actions
  init: () => Promise<void>;
  setTab: (tab: SystemState['currentTab']) => void;
  setProfile: (profile: UserProfile) => void;
  refreshXP: () => Promise<void>;
  refreshToday: () => Promise<void>;
  awardXP: (amount: number) => Promise<void>;
  dismissLevelUp: () => void;
  showStageUnlock: (msg: string) => void;
  dismissStageAdvancement: () => void;
  showAchievement: (title: string, icon: string, xp: number) => void;
  dismissAchievement: () => void;
  updateTodayRecord: (data: Partial<DailyRecord>) => void;
}

const today = new Date().toISOString().split('T')[0];

export const useSystemStore = create<SystemState>((set, get) => ({
  profile: null,
  xp: { level: 1, currentXP: 0, totalXP: 0, updatedAt: today },
  todayRecord: null,
  currentTab: 'dashboard',
  currentWeek: 1,
  currentStage: 1,
  isLoading: true,
  showLevelUpOverlay: false,
  levelUpNewLevel: 1,
  showStageAdvancement: false,
  stageAdvancementMsg: '',
  showAchievementPopup: false,
  achievementPopupData: null,
  todayDate: today,

  init: async () => {
    const profile = await getProfile();
    const xp = await getXP();
    const todayRecord = await getDailyRecord(today);
    const currentWeek = profile
      ? getWeekNumber(profile.startDate, profile.startWeek)
      : 1;

    set({
      profile: profile ?? null,
      xp,
      todayRecord: todayRecord ?? null,
      currentWeek,
      currentStage: profile?.currentStage ?? 1,
      isLoading: false,
    });

    window.addEventListener('level-up', (e: Event) => {
      const evt = e as CustomEvent<{ level: number }>;
      set({ showLevelUpOverlay: true, levelUpNewLevel: evt.detail.level });
    });
  },

  setTab: (tab) => set({ currentTab: tab }),

  setProfile: (profile) => {
    const week = getWeekNumber(profile.startDate, profile.startWeek);
    set({ profile, currentWeek: week, currentStage: profile.currentStage });
  },

  refreshXP: async () => {
    const xp = await getXP();
    set({ xp });
  },

  refreshToday: async () => {
    const todayRecord = await getDailyRecord(today);
    set({ todayRecord: todayRecord ?? null });
  },

  awardXP: async (amount) => {
    const xp = await addXP(amount);
    set({ xp });
  },

  dismissLevelUp: () => set({ showLevelUpOverlay: false }),

  showStageUnlock: (msg) => set({ showStageAdvancement: true, stageAdvancementMsg: msg }),
  dismissStageAdvancement: () => set({ showStageAdvancement: false, stageAdvancementMsg: '' }),

  showAchievement: (title, icon, xp) =>
    set({ showAchievementPopup: true, achievementPopupData: { title, icon, xp } }),
  dismissAchievement: () => set({ showAchievementPopup: false, achievementPopupData: null }),

  updateTodayRecord: (data) => {
    const current = get().todayRecord;
    set({ todayRecord: current ? { ...current, ...data } : null });
  },
}));
