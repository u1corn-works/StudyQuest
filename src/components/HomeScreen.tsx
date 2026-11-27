import { useState } from 'react'
import { SUBJECTS } from '../data/subjects'
import { DAILY_POOL, dailyProgress } from '../game/missions'
import { levelFromXp } from '../game/xp'
import type { PlayerState } from '../game/types'
import { Gauge } from './Gauge'

export function HomeScreen({ player, onStart, onGoMissions }: {
  player: PlayerState
  onStart: (subjectId: string, packId: string) => void
  onGoMissions: () => void
}) {
  const [openSubject, setOpenSubject] = useState<string | null>(SUBJECTS[0]?.id ?? null)
  const lv = levelFromXp(player.xp)
  const dailyDefs = player.daily.missionIds
    .map(id => DAILY_POOL.find(d => d.id === id))
    .filter((d): d is NonNullable<typeof d> => d != null)

  return (
    <div className="screen">
      <header className="app-header">
        <h1 className="logo">⚔️ StudyQuest</h1>
        <span className="coin-badge">🪙 {player.coins}</span>
      </header>

      <section className="card level-card">
        <div className="level-row">
          <span className="title-badge">{player.equippedTitle}</span>
          <span className="level-num">Lv {lv.level}</span>
        </div>
        <Gauge value={lv.into} max={lv.need} label={`${lv.into} / ${lv.need} XP`} />
      </section>

      <section className="card streak-card">
        <div className="streak-flame">🔥</div>
        <div>
          <div className="streak-num">{player.streakCurrent}<span className="streak-unit"> 日連続</span></div>
          <div className="streak-sub">最高記録 {player.streakBest}日{player.shields > 0 ? ` ・ 🛡×${player.shields}` : ''}</div>
        </div>
      </section>

      <section className="card clickable" onClick={onGoMissions}>
        <h3 className="card-title">📜 今日のミッション</h3>
        {dailyDefs.map(d => {
          const prog = Math.min(dailyProgress(player.daily, d), d.target)
          const claimed = player.daily.claimed.includes(d.id)
          return (
            <div key={d.id} className={`mini-mission ${claimed ? 'done' : ''}`}>
              <span>{claimed ? '✅' : prog >= d.target ? '🎁' : '▫️'} {d.name}</span>
              <span className="mini-prog">{prog}/{d.target}</span>
            </div>
          )
        })}
      </section>

      <h3 className="section-title">⚔️ クエストに出発</h3>
      {SUBJECTS.map(sub => {
        const open = openSubject === sub.id
        return (
          <section key={sub.id} className="card subject-card">
            <button className="subject-head" onClick={() => setOpenSubject(open ? null : sub.id)}>
              <span className="subject-name" style={{ color: sub.color }}>{sub.icon} {sub.name}</span>
              <span className="subject-arrow">{open ? '▲' : '▼'}</span>
            </button>
            {open && sub.packs.map(p => {
              const seenCount = p.questions.filter(q => (player.seen[q.id] ?? 0) > 0).length
              return (
                <button key={p.id} className="pack-row" onClick={() => onStart(sub.id, p.id)}>
                  <div className="pack-info">
                    <span className="pack-name">{p.name}</span>
                    <span className="pack-desc">{p.desc}</span>
                  </div>
                  <div className="pack-right">
                    <Gauge value={seenCount} max={p.questions.length} color={sub.color} />
                    <span className="pack-count">挑戦済 {seenCount}/{p.questions.length}</span>
                  </div>
                </button>
              )
            })}
          </section>
        )
      })}
    </div>
  )
}
