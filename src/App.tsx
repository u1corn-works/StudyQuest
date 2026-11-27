import { useEffect, useState } from 'react'
import { findPack } from './data/subjects'
import { dailyChest } from './game/chest'
import { applyQuest, clone, grantXp, todayStr } from './game/engine'
import { ACHIEVEMENTS, DAILY_POOL, dailyProgress, ensureDaily } from './game/missions'
import { defaultState, loadState, resetSave, saveState } from './game/storage'
import type { Chest, PlayerState, QuestSummary } from './game/types'
import { BottomNav, type Tab } from './components/BottomNav'
import { ChestModal } from './components/ChestModal'
import { HomeScreen } from './components/HomeScreen'
import { MissionsScreen } from './components/MissionsScreen'
import { ProfileScreen } from './components/ProfileScreen'
import { QuizScreen } from './components/QuizScreen'
import { ResultScreen } from './components/ResultScreen'

type Screen =
  | { view: 'tabs'; tab: Tab }
  | { view: 'quiz'; subjectId: string; packId: string }
  | { view: 'result'; summary: QuestSummary; subjectId: string; packId: string }

export default function App() {
  const [player, setPlayer] = useState<PlayerState>(() => loadState())
  const [screen, setScreen] = useState<Screen>({ view: 'tabs', tab: 'home' })
  const [chestReveal, setChestReveal] = useState<Chest | null>(null)

  useEffect(() => {
    saveState(player)
  }, [player])

  const dailyDefs = player.daily.missionIds
    .map(id => DAILY_POOL.find(d => d.id === id))
    .filter((d): d is NonNullable<typeof d> => d != null)
  const missionBadge = dailyDefs.some(
    d => !player.daily.claimed.includes(d.id) && dailyProgress(player.daily, d) >= d.target
  )

  function claimDaily(id: string) {
    const s = clone(player)
    ensureDaily(s, todayStr())
    const def = DAILY_POOL.find(d => d.id === id)
    if (!def || s.daily.claimed.includes(id) || dailyProgress(s.daily, def) < def.target) return
    s.daily.claimed.push(id)
    s.coins += def.coins
    grantXp(s, def.xp)
    setPlayer(s)
  }

  function claimDailyChest() {
    const s = clone(player)
    ensureDaily(s, todayStr())
    const defs = s.daily.missionIds
      .map(id => DAILY_POOL.find(d => d.id === id))
      .filter((d): d is NonNullable<typeof d> => d != null)
    if (s.daily.chestClaimed || defs.length === 0 || !defs.every(d => s.daily.claimed.includes(d.id))) return
    const chest = dailyChest()
    s.daily.chestClaimed = true
    s.coins += chest.coins
    grantXp(s, chest.xp)
    setPlayer(s)
    setChestReveal(chest)
  }

  function claimAchievement(id: string) {
    const s = clone(player)
    const def = ACHIEVEMENTS.find(a => a.id === id)
    if (!def) return
    const n = s.claimedTiers[id] ?? 0
    if (n >= def.tiers.length) return
    const tier = def.tiers[n]
    if (def.metric(s) < tier.target) return
    s.claimedTiers[id] = n + 1
    s.coins += tier.coins
    if (tier.title && !s.unlockedTitles.includes(tier.title)) s.unlockedTitles.push(tier.title)
    grantXp(s, tier.xp)
    setPlayer(s)
  }

  function buy(item: 'boost' | 'shield') {
    const s = clone(player)
    if (item === 'boost' && s.coins >= 150) {
      s.coins -= 150
      s.boosts++
    } else if (item === 'shield' && s.coins >= 300 && s.shields < 2) {
      s.coins -= 300
      s.shields++
    } else {
      return
    }
    setPlayer(s)
  }

  function equip(title: string) {
    if (!player.unlockedTitles.includes(title)) return
    const s = clone(player)
    s.equippedTitle = title
    setPlayer(s)
  }

  function reset() {
    if (window.confirm('本当に全データをリセットしますか？この操作は取り消せません。')) {
      resetSave()
      setPlayer(defaultState())
      setScreen({ view: 'tabs', tab: 'home' })
    }
  }

  if (screen.view === 'quiz') {
    const found = findPack(screen.subjectId, screen.packId)
    if (!found) {
      return (
        <div className="app">
          <div className="screen">
            <p>パックが見つかりませんでした。</p>
            <button className="btn" onClick={() => setScreen({ view: 'tabs', tab: 'home' })}>ホームへ</button>
          </div>
        </div>
      )
    }
    return (
      <div className="app">
        <QuizScreen
          subject={found.subject}
          pack={found.pack}
          seen={player.seen}
          onQuit={() => setScreen({ view: 'tabs', tab: 'home' })}
          onFinish={r => {
            const { state, summary } = applyQuest(player, r)
            setPlayer(state)
            setScreen({ view: 'result', summary, subjectId: r.subjectId, packId: r.packId })
          }}
        />
      </div>
    )
  }

  if (screen.view === 'result') {
    return (
      <div className="app">
        <ResultScreen
          summary={screen.summary}
          onHome={() => setScreen({ view: 'tabs', tab: 'home' })}
          onRetry={() => setScreen({ view: 'quiz', subjectId: screen.subjectId, packId: screen.packId })}
        />
      </div>
    )
  }

  return (
    <div className="app">
      {screen.tab === 'home' && (
        <HomeScreen
          player={player}
          onStart={(subjectId, packId) => setScreen({ view: 'quiz', subjectId, packId })}
          onGoMissions={() => setScreen({ view: 'tabs', tab: 'missions' })}
        />
      )}
      {screen.tab === 'missions' && (
        <MissionsScreen
          player={player}
          onClaimDaily={claimDaily}
          onClaimDailyChest={claimDailyChest}
          onClaimAchievement={claimAchievement}
        />
      )}
      {screen.tab === 'profile' && (
        <ProfileScreen player={player} onEquip={equip} onBuy={buy} onReset={reset} />
      )}
      <BottomNav tab={screen.tab} badge={missionBadge} onChange={t => setScreen({ view: 'tabs', tab: t })} />
      {chestReveal && <ChestModal chest={chestReveal} onClose={() => setChestReveal(null)} />}
    </div>
  )
}
