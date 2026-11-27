/** レベル level から次のレベルに必要なXP */
export function xpNeededFor(level: number): number {
  return 100 + (level - 1) * 40
}

/** 累計XPから現在レベル・レベル内XP・次レベルまでの必要XPを求める */
export function levelFromXp(xp: number): { level: number; into: number; need: number } {
  let level = 1
  let rest = xp
  while (rest >= xpNeededFor(level)) {
    rest -= xpNeededFor(level)
    level++
  }
  return { level, into: rest, need: xpNeededFor(level) }
}

export const LEVEL_TITLES: { level: number; title: string }[] = [
  { level: 1, title: '見習い学徒' },
  { level: 3, title: '駆け出し冒険者' },
  { level: 5, title: '知識の探索者' },
  { level: 8, title: '賢者の卵' },
  { level: 12, title: '熟練の学徒' },
  { level: 16, title: '博識の旅人' },
  { level: 20, title: '賢者' },
  { level: 25, title: '大賢者' },
  { level: 30, title: '学問の勇者' },
  { level: 40, title: '真理の探究者' },
]

export function titlesForLevel(level: number): string[] {
  return LEVEL_TITLES.filter(t => level >= t.level).map(t => t.title)
}
