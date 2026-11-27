export interface QuestResult {
  subjectId: string
  packId: string
  total: number
  correctCount: number
  bestCombo: number
  baseXp: number
  baseCoins: number
  questionIds: string[]
}

export type ChestRarity = 'common' | 'rare' | 'epic'

export interface Chest {
  rarity: ChestRarity
  coins: number
  xp: number
  title?: string
}

export interface QuestSummary {
  correctCount: number
  total: number
  rank: string
  xpGained: number
  coinsGained: number
  boosted: boolean
  levelFrom: number
  levelTo: number
  chest: Chest | null
  newTitles: string[]
  streak: number
  streakExtended: boolean
  completedMissions: string[]
}

export interface DailyState {
  date: string
  missionIds: string[]
  claimed: string[]
  chestClaimed: boolean
  answered: number
  correct: number
  quests: number
  combo: number
  perfect: number
  subjectIds: string[]
}

export interface SubjectStats {
  answered: number
  correct: number
}

export interface PlayerState {
  xp: number
  coins: number
  equippedTitle: string
  unlockedTitles: string[]
  boosts: number
  shields: number
  streakCurrent: number
  streakBest: number
  lastStudyDate: string
  totalAnswered: number
  totalCorrect: number
  questsCleared: number
  perfectClears: number
  bestCombo: number
  epicChests: number
  subjectStats: Record<string, SubjectStats>
  daily: DailyState
  claimedTiers: Record<string, number>
  seen: Record<string, number>
}
