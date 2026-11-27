import { rollChest } from './chest'
import { DAILY_POOL, dailyProgress, ensureDaily } from './missions'
import { levelFromXp, titlesForLevel } from './xp'
import type { PlayerState, QuestResult, QuestSummary } from './types'

export function todayStr(): string {
  const d = new Date()
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

function yesterdayStr(today: string): string {
  const [y, m, d] = today.split('-').map(Number)
  const dt = new Date(y, m - 1, d)
  dt.setDate(dt.getDate() - 1)
  const p = (n: number) => String(n).padStart(2, '0')
  return `${dt.getFullYear()}-${p(dt.getMonth() + 1)}-${p(dt.getDate())}`
}

export function clone(s: PlayerState): PlayerState {
  return JSON.parse(JSON.stringify(s)) as PlayerState
}

/** XPを加算し、レベル到達で解放された新称号のリストを返す（stateを直接変更） */
export function grantXp(s: PlayerState, xp: number): string[] {
  s.xp += xp
  const level = levelFromXp(s.xp).level
  const newTitles: string[] = []
  for (const t of titlesForLevel(level)) {
    if (!s.unlockedTitles.includes(t)) {
      s.unlockedTitles.push(t)
      newTitles.push(t)
    }
  }
  return newTitles
}

/** クエスト結果を状態に反映して、リザルト表示用のサマリーを返す */
export function applyQuest(prev: PlayerState, r: QuestResult): { state: PlayerState; summary: QuestSummary } {
  const s = clone(prev)
  const today = todayStr()
  ensureDaily(s, today)

  const perfect = r.total > 0 && r.correctCount === r.total
  const levelFrom = levelFromXp(s.xp).level

  // XP計算（クリアボーナス + パーフェクトボーナス + ブースト）
  let xp = r.baseXp + 20 + (perfect ? 30 : 0)
  let boosted = false
  if (s.boosts > 0) {
    s.boosts--
    xp *= 2
    boosted = true
  }
  let coins = r.baseCoins + 10

  // 統計更新
  s.totalAnswered += r.total
  s.totalCorrect += r.correctCount
  s.questsCleared++
  if (perfect) s.perfectClears++
  s.bestCombo = Math.max(s.bestCombo, r.bestCombo)
  const ss = s.subjectStats[r.subjectId] ?? { answered: 0, correct: 0 }
  ss.answered += r.total
  ss.correct += r.correctCount
  s.subjectStats[r.subjectId] = ss
  for (const qid of r.questionIds) {
    s.seen[qid] = (s.seen[qid] ?? 0) + 1
  }

  // ストリーク更新
  let streakExtended = false
  if (s.lastStudyDate !== today) {
    if (s.lastStudyDate === yesterdayStr(today)) {
      s.streakCurrent++
    } else if (s.lastStudyDate && s.shields > 0) {
      s.shields--
      s.streakCurrent++
    } else {
      s.streakCurrent = 1
    }
    s.lastStudyDate = today
    s.streakBest = Math.max(s.streakBest, s.streakCurrent)
    streakExtended = true
  }

  // デイリーミッション進捗（このクエストで達成した瞬間を検出）
  const defs = s.daily.missionIds
    .map(id => DAILY_POOL.find(d => d.id === id))
    .filter((d): d is NonNullable<typeof d> => d != null)
  const before = defs.map(d => dailyProgress(s.daily, d))
  s.daily.answered += r.total
  s.daily.correct += r.correctCount
  s.daily.quests++
  s.daily.combo = Math.max(s.daily.combo, r.bestCombo)
  if (perfect) s.daily.perfect++
  if (!s.daily.subjectIds.includes(r.subjectId)) s.daily.subjectIds.push(r.subjectId)
  const completedMissions = defs
    .filter((d, i) => before[i] < d.target && dailyProgress(s.daily, d) >= d.target)
    .map(d => d.name)

  // 宝箱抽選
  const chest = rollChest(perfect)
  const newTitles: string[] = []
  if (chest) {
    coins += chest.coins
    xp += chest.xp
    if (chest.rarity === 'epic') {
      s.epicChests++
      if (!s.unlockedTitles.includes('幸運の持ち主')) chest.title = '幸運の持ち主'
    }
    if (chest.title && !s.unlockedTitles.includes(chest.title)) {
      s.unlockedTitles.push(chest.title)
      newTitles.push(chest.title)
    }
  }

  s.coins += coins
  newTitles.push(...grantXp(s, xp))
  const levelTo = levelFromXp(s.xp).level

  const acc = r.total > 0 ? r.correctCount / r.total : 0
  const rank = acc >= 1 ? 'S' : acc >= 0.8 ? 'A' : acc >= 0.6 ? 'B' : acc >= 0.4 ? 'C' : 'D'

  return {
    state: s,
    summary: {
      correctCount: r.correctCount,
      total: r.total,
      rank,
      xpGained: xp,
      coinsGained: coins,
      boosted,
      levelFrom,
      levelTo,
      chest,
      newTitles,
      streak: s.streakCurrent,
      streakExtended,
      completedMissions,
    },
  }
}
