import Dexie, { Table } from 'dexie';
import type {
  UserProfile, XPRecord, DailyRecord, WeeklyRecord,
  Prediction, Mission, Achievement, WorkoutLog, Playlist
} from '../types';

export class HybridSystemDB extends Dexie {
  profile!: Table<UserProfile>;
  xp!: Table<XPRecord>;
  daily!: Table<DailyRecord>;
  weekly!: Table<WeeklyRecord>;
  predictions!: Table<Prediction>;
  missions!: Table<Mission>;
  achievements!: Table<Achievement>;
  workouts!: Table<WorkoutLog>;
  playlists!: Table<Playlist>;

  constructor() {
    super('HybridSystemDB');
    this.version(1).stores({
      profile: '++id',
      xp: '++id',
      daily: '++id, date, stage, week',
      weekly: '++id, week, stage',
      predictions: '++id, createdDate, expectedDate, locked',
      missions: '++id, week, month',
      achievements: 'id',
      workouts: '++id, date',
      playlists: '++id',
    });
  }
}

export const db = new HybridSystemDB();

export async function getProfile(): Promise<UserProfile | undefined> {
  return db.profile.toCollection().first();
}

export async function saveProfile(profile: UserProfile): Promise<void> {
  const existing = await getProfile();
  if (existing?.id) {
    await db.profile.update(existing.id, profile);
  } else {
    await db.profile.add(profile);
  }
}

export async function getXP(): Promise<XPRecord> {
  const record = await db.xp.toCollection().first();
  return record ?? { level: 1, currentXP: 0, totalXP: 0, updatedAt: new Date().toISOString() };
}

export async function addXP(amount: number): Promise<XPRecord> {
  const current = await getXP();
  const xpPerLevel = (level: number) => 100 + level * 50;
  let { level, currentXP, totalXP } = current;
  currentXP += amount;
  totalXP += amount;
  let leveledUp = false;
  while (currentXP >= xpPerLevel(level)) {
    currentXP -= xpPerLevel(level);
    level++;
    leveledUp = true;
  }
  const updated: XPRecord = { level, currentXP, totalXP, updatedAt: new Date().toISOString() };
  const existing = await db.xp.toCollection().first();
  if (existing?.id) {
    await db.xp.update(existing.id, updated);
  } else {
    await db.xp.add(updated);
  }
  if (leveledUp) {
    window.dispatchEvent(new CustomEvent('level-up', { detail: { level } }));
  }
  return updated;
}

export async function getDailyRecord(date: string): Promise<DailyRecord | undefined> {
  return db.daily.where('date').equals(date).first();
}

export async function saveDailyRecord(record: Partial<DailyRecord> & { date: string }): Promise<void> {
  const existing = await getDailyRecord(record.date);
  if (existing?.id) {
    await db.daily.update(existing.id, record);
  } else {
    await db.daily.add({
      stage: 1, week: 1, dayMode: 'green',
      completionPercent: 0, xpEarned: 0,
      createdAt: new Date().toISOString(),
      ...record
    } as DailyRecord);
  }
}

export async function getWeeklyRecord(week: number): Promise<WeeklyRecord | undefined> {
  return db.weekly.where('week').equals(week).first();
}

export async function exportAllData(): Promise<string> {
  const [profile, xp, daily, weekly, predictions, missions, achievements, workouts, playlists] =
    await Promise.all([
      db.profile.toArray(),
      db.xp.toArray(),
      db.daily.toArray(),
      db.weekly.toArray(),
      db.predictions.toArray(),
      db.missions.toArray(),
      db.achievements.toArray(),
      db.workouts.toArray(),
      db.playlists.toArray(),
    ]);
  return JSON.stringify({ profile, xp, daily, weekly, predictions, missions, achievements, workouts, playlists, exportedAt: new Date().toISOString() }, null, 2);
}

export async function importAllData(json: string): Promise<void> {
  const data = JSON.parse(json);
  await db.transaction('rw', [db.profile, db.xp, db.daily, db.weekly, db.predictions, db.missions, db.achievements, db.workouts, db.playlists], async () => {
    await db.profile.clear(); if (data.profile?.length) await db.profile.bulkAdd(data.profile);
    await db.xp.clear(); if (data.xp?.length) await db.xp.bulkAdd(data.xp);
    await db.daily.clear(); if (data.daily?.length) await db.daily.bulkAdd(data.daily);
    await db.weekly.clear(); if (data.weekly?.length) await db.weekly.bulkAdd(data.weekly);
    await db.predictions.clear(); if (data.predictions?.length) await db.predictions.bulkAdd(data.predictions);
    await db.missions.clear(); if (data.missions?.length) await db.missions.bulkAdd(data.missions);
    await db.achievements.clear(); if (data.achievements?.length) await db.achievements.bulkAdd(data.achievements);
    await db.workouts.clear(); if (data.workouts?.length) await db.workouts.bulkAdd(data.workouts);
    await db.playlists.clear(); if (data.playlists?.length) await db.playlists.bulkAdd(data.playlists);
  });
}
