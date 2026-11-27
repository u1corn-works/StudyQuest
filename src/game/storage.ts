import { freshDaily } from './missions'
import { todayStr } from './engine'
import type { PlayerState } from './types'

const KEY = 'studyquest-save-v1'

export function defaultState(): PlayerState {
  return {
    xp: 0,
    coins: 0,
    equippedTitle: '見習い学徒',
    unlockedTitles: ['見習い学徒'],
    boosts: 0,
    shields: 0,
    streakCurrent: 0,
    streakBest: 0,
    lastStudyDate: '',
    totalAnswered: 0,
    totalCorrect: 0,
    questsCleared: 0,
    perfectClears: 0,
    bestCombo: 0,
    epicChests: 0,
    subjectStats: {},
    daily: freshDaily(todayStr()),
    claimedTiers: {},
    seen: {},
  }
}

export function loadState(): PlayerState {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return defaultState()
    const saved = JSON.parse(raw) as Partial<PlayerState>
    // 将来フィールドが増えてもデフォルト値で補完できるようにマージする
    const state = { ...defaultState(), ...saved } as PlayerState
    if (state.daily.date !== todayStr()) {
      state.daily = freshDaily(todayStr())
    }
    return state
  } catch {
    return defaultState()
  }
}

export function saveState(s: PlayerState): void {
  localStorage.setItem(KEY, JSON.stringify(s))
}

export function resetSave(): void {
  localStorage.removeItem(KEY)
}
