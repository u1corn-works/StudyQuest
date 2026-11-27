import { useState } from 'react'
import { ACHIEVEMENTS, DAILY_POOL, dailyProgress } from '../game/missions'
import type { PlayerState } from '../game/types'
import { Gauge } from './Gauge'

export function MissionsScreen({ player, onClaimDaily, onClaimDailyChest, onClaimAchievement }: {
  player: PlayerState
  onClaimDaily: (id: string) => void
  onClaimDailyChest: () => void
  onClaimAchievement: (id: string) => void
}) {
  const [tab, setTab] = useState<'daily' | 'achieve'>('daily')
  const dailyDefs = player.daily.missionIds
    .map(id => DAILY_POOL.find(d => d.id === id))
    .filter((d): d is NonNullable<typeof d> => d != null)
  const claimedCount = dailyDefs.filter(d => player.daily.claimed.includes(d.id)).length
  const allClaimed = dailyDefs.length > 0 && claimedCount === dailyDefs.length

  return (
    <div className="screen">
      <header className="app-header">
        <h1 className="logo">📜 ミッション</h1>
        <span className="coin-badge">🪙 {player.coins}</span>
      </header>

      <div className="tab-row">
        <button className={`tab-btn ${tab === 'daily' ? 'active' : ''}`} onClick={() => setTab('daily')}>デイリー</button>
        <button className={`tab-btn ${tab === 'achieve' ? 'active' : ''}`} onClick={() => setTab('achieve')}>実績</button>
      </div>

      {tab === 'daily' && (
        <>
          {dailyDefs.map(d => {
            const prog = Math.min(dailyProgress(player.daily, d), d.target)
            const claimed = player.daily.claimed.includes(d.id)
            const ready = !claimed && prog >= d.target
            return (
              <section key={d.id} className={`card mission-card ${claimed ? 'done' : ''}`}>
                <div className="mission-info">
                  <span className="mission-name">{d.name}</span>
                  <span className="mission-reward">報酬: 🪙{d.coins} ・ ⭐{d.xp}XP</span>
                  <Gauge value={prog} max={d.target} label={`${prog} / ${d.target}`} />
                </div>
                <button className={`btn claim-btn ${ready ? 'primary glow' : ''}`} disabled={!ready} onClick={() => onClaimDaily(d.id)}>
                  {claimed ? '受取済' : ready ? '受け取る' : '未達成'}
                </button>
              </section>
            )
          })}
          <section className={`card daily-chest-card ${allClaimed && !player.daily.chestClaimed ? 'glow' : ''}`}>
            <span className="mission-name">🎁 全ミッション達成ボーナス宝箱</span>
            <button
              className={`btn claim-btn ${allClaimed && !player.daily.chestClaimed ? 'primary' : ''}`}
              disabled={!allClaimed || player.daily.chestClaimed}
              onClick={onClaimDailyChest}
            >
              {player.daily.chestClaimed ? '受取済' : allClaimed ? '開ける！' : `${claimedCount}/${dailyDefs.length}`}
            </button>
          </section>
        </>
      )}

      {tab === 'achieve' && ACHIEVEMENTS.map(a => {
        const claimedN = player.claimedTiers[a.id] ?? 0
        const done = claimedN >= a.tiers.length
        const tier = done ? a.tiers[a.tiers.length - 1] : a.tiers[claimedN]
        const value = a.metric(player)
        const ready = !done && value >= tier.target
        return (
          <section key={a.id} className={`card mission-card ${done ? 'done' : ''}`}>
            <div className="mission-info">
              <span className="mission-name">
                {a.icon} {a.name} <small className="tier-tag">Tier {Math.min(claimedN + 1, a.tiers.length)}/{a.tiers.length}</small>
              </span>
              <span className="mission-reward">
                {done
                  ? '全ティア制覇！'
                  : `目標 ${tier.target}${a.unit} ・ 🪙${tier.coins}${tier.xp > 0 ? ` ・ ⭐${tier.xp}XP` : ''}${tier.title ? ` ・ 🎖${tier.title}` : ''}`}
              </span>
              <Gauge value={Math.min(value, tier.target)} max={tier.target} label={`${Math.min(value, tier.target)} / ${tier.target}`} />
            </div>
            <button className={`btn claim-btn ${ready ? 'primary glow' : ''}`} disabled={!ready} onClick={() => onClaimAchievement(a.id)}>
              {done ? '制覇' : ready ? '受け取る' : '挑戦中'}
            </button>
          </section>
        )
      })}
    </div>
  )
}
