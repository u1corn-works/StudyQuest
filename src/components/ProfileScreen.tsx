import { levelFromXp } from '../game/xp'
import type { PlayerState } from '../game/types'

export function ProfileScreen({ player, onEquip, onBuy, onReset }: {
  player: PlayerState
  onEquip: (title: string) => void
  onBuy: (item: 'boost' | 'shield') => void
  onReset: () => void
}) {
  const lv = levelFromXp(player.xp)
  const acc = player.totalAnswered > 0 ? Math.round((player.totalCorrect / player.totalAnswered) * 100) : 0
  const stats: [string, string][] = [
    ['レベル', `Lv ${lv.level}`],
    ['総回答数', `${player.totalAnswered}問`],
    ['正解率', `${acc}%`],
    ['クエスト回数', `${player.questsCleared}回`],
    ['最高コンボ', `×${player.bestCombo}`],
    ['パーフェクト', `${player.perfectClears}回`],
    ['最高ストリーク', `${player.streakBest}日`],
    ['エピック宝箱', `${player.epicChests}個`],
  ]

  return (
    <div className="screen">
      <header className="app-header">
        <h1 className="logo">👤 プロフィール</h1>
        <span className="coin-badge">🪙 {player.coins}</span>
      </header>

      <section className="card">
        <h3 className="card-title">📊 統計</h3>
        <div className="stats-grid">
          {stats.map(([k, v]) => (
            <div key={k} className="stat-cell">
              <span className="stat-key">{k}</span>
              <span className="stat-val">{v}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="card">
        <h3 className="card-title">🎖 称号（タップで装備）</h3>
        <div className="title-list">
          {player.unlockedTitles.map(t => (
            <button key={t} className={`title-chip ${player.equippedTitle === t ? 'equipped' : ''}`} onClick={() => onEquip(t)}>
              {t}
            </button>
          ))}
        </div>
      </section>

      <section className="card">
        <h3 className="card-title">🛒 ショップ</h3>
        <div className="shop-row">
          <div>
            <strong>⚡ XPブースト</strong>
            <p className="shop-desc">次のクエストのXPが2倍になる（所持: {player.boosts}）</p>
          </div>
          <button className="btn" disabled={player.coins < 150} onClick={() => onBuy('boost')}>🪙150</button>
        </div>
        <div className="shop-row">
          <div>
            <strong>🛡 ストリークシールド</strong>
            <p className="shop-desc">連続記録の途切れを1回自動で防ぐ（所持: {player.shields}/2）</p>
          </div>
          <button className="btn" disabled={player.coins < 300 || player.shields >= 2} onClick={() => onBuy('shield')}>🪙300</button>
        </div>
      </section>

      <button className="btn danger" onClick={onReset}>データをリセット</button>
    </div>
  )
}
