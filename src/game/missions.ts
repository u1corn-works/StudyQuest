import type { DailyState, PlayerState } from './types'
import { levelFromXp } from './xp'

// ---------- デイリーミッション ----------

export type DailyMetric = 'answered' | 'correct' | 'quests' | 'combo' | 'subjects' | 'perfect'

export interface DailyMissionDef {
  id: string
  name: string
  metric: DailyMetric
  target: number
  coins: number
  xp: number
}

export const DAILY_POOL: DailyMissionDef[] = [
  { id: 'd-answer20', name: '問題を20問解く', metric: 'answered', target: 20, coins: 40, xp: 30 },
  { id: 'd-correct15', name: '15問正解する', metric: 'correct', target: 15, coins: 50, xp: 40 },
  { id: 'd-quests2', name: 'クエストを2回クリアする', metric: 'quests', target: 2, coins: 40, xp: 30 },
  { id: 'd-combo5', name: 'コンボ5を達成する', metric: 'combo', target: 5, coins: 50, xp: 40 },
  { id: 'd-subjects2', name: '2つの科目で勉強する', metric: 'subjects', target: 2, coins: 40, xp: 30 },
  { id: 'd-perfect1', name: 'ノーミスでクエストをクリアする', metric: 'perfect', target: 1, coins: 60, xp: 50 },
]

export function dailyProgress(d: DailyState, def: DailyMissionDef): number {
  switch (def.metric) {
    case 'answered': return d.answered
    case 'correct': return d.correct
    case 'quests': return d.quests
    case 'combo': return d.combo
    case 'perfect': return d.perfect
    case 'subjects': return d.subjectIds.length
  }
}

/** 日付文字列から決定的に3つのミッションを選出する */
export function pickDailyMissions(date: string): string[] {
  let h = 2166136261
  for (let i = 0; i < date.length; i++) {
    h ^= date.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  const rand = () => {
    h = Math.imul(h ^ (h >>> 15), h | 1)
    h ^= h + Math.imul(h ^ (h >>> 7), h | 61)
    return ((h ^ (h >>> 14)) >>> 0) / 4294967296
  }
  const ids = DAILY_POOL.map(d => d.id)
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[ids[i], ids[j]] = [ids[j], ids[i]]
  }
  return ids.slice(0, 3)
}

export function freshDaily(date: string): DailyState {
  return {
    date,
    missionIds: pickDailyMissions(date),
    claimed: [],
    chestClaimed: false,
    answered: 0,
    correct: 0,
    quests: 0,
    combo: 0,
    perfect: 0,
    subjectIds: [],
  }
}

/** 日付が変わっていたらデイリーミッションを再生成する（stateを直接変更） */
export function ensureDaily(s: PlayerState, date: string): void {
  if (s.daily.date !== date) {
    s.daily = freshDaily(date)
  }
}

// ---------- 恒常ミッション（実績） ----------

export interface AchievementTier {
  target: number
  coins: number
  xp: number
  title?: string
}

export interface AchievementDef {
  id: string
  name: string
  icon: string
  unit: string
  metric: (s: PlayerState) => number
  tiers: AchievementTier[]
}

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'a-answered', name: '積み重ねの道', icon: '📚', unit: '問',
    metric: s => s.totalAnswered,
    tiers: [
      { target: 50, coins: 50, xp: 40 },
      { target: 200, coins: 100, xp: 80 },
      { target: 500, coins: 200, xp: 150 },
      { target: 1000, coins: 400, xp: 300, title: '千本ノック' },
      { target: 2000, coins: 800, xp: 600 },
    ],
  },
  {
    id: 'a-correct', name: '正解の探究', icon: '🎯', unit: '問',
    metric: s => s.totalCorrect,
    tiers: [
      { target: 30, coins: 50, xp: 40 },
      { target: 150, coins: 100, xp: 80 },
      { target: 400, coins: 200, xp: 150 },
      { target: 800, coins: 400, xp: 300 },
    ],
  },
  {
    id: 'a-streak', name: '継続は力なり', icon: '🔥', unit: '日',
    metric: s => s.streakBest,
    tiers: [
      { target: 3, coins: 60, xp: 50 },
      { target: 7, coins: 120, xp: 100 },
      { target: 14, coins: 250, xp: 200, title: '不屈の継続者' },
      { target: 30, coins: 500, xp: 400, title: '鋼の意志' },
      { target: 60, coins: 1000, xp: 800 },
    ],
  },
  {
    id: 'a-level', name: '成長の証', icon: '⭐', unit: 'Lv',
    metric: s => levelFromXp(s.xp).level,
    tiers: [
      { target: 5, coins: 80, xp: 0 },
      { target: 10, coins: 160, xp: 0 },
      { target: 20, coins: 320, xp: 0, title: '頂の挑戦者' },
      { target: 30, coins: 640, xp: 0 },
    ],
  },
  {
    id: 'a-quests', name: 'クエストマスター', icon: '⚔️', unit: '回',
    metric: s => s.questsCleared,
    tiers: [
      { target: 10, coins: 60, xp: 50 },
      { target: 50, coins: 150, xp: 120 },
      { target: 150, coins: 400, xp: 300 },
    ],
  },
  {
    id: 'a-perfect', name: '完全無欠', icon: '💎', unit: '回',
    metric: s => s.perfectClears,
    tiers: [
      { target: 5, coins: 100, xp: 80 },
      { target: 20, coins: 250, xp: 200, title: '完璧主義者' },
      { target: 50, coins: 600, xp: 450 },
    ],
  },
]
