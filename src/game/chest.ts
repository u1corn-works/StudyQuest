import type { Chest, ChestRarity } from './types'

const randInt = (min: number, max: number) => Math.floor(min + Math.random() * (max - min + 1))

function makeChest(rarity: ChestRarity): Chest {
  switch (rarity) {
    case 'common': return { rarity, coins: randInt(20, 50), xp: randInt(5, 15) }
    case 'rare': return { rarity, coins: randInt(60, 120), xp: randInt(30, 60) }
    case 'epic': return { rarity, coins: randInt(180, 300), xp: randInt(80, 150) }
  }
}

/** クエストクリア時の宝箱抽選。通常35%ドロップ、パーフェクトなら確定 */
export function rollChest(perfect: boolean): Chest | null {
  if (!perfect && Math.random() > 0.35) return null
  const r = Math.random()
  if (perfect) {
    return makeChest(r < 0.15 ? 'epic' : r < 0.6 ? 'rare' : 'common')
  }
  return makeChest(r < 0.05 ? 'epic' : r < 0.3 ? 'rare' : 'common')
}

/** デイリーミッション全達成のボーナス宝箱（レア以上確定） */
export function dailyChest(): Chest {
  return makeChest(Math.random() < 0.2 ? 'epic' : 'rare')
}

export const RARITY_LABEL: Record<ChestRarity, string> = {
  common: 'コモン',
  rare: 'レア',
  epic: 'エピック',
}
