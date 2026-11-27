import { useState } from 'react'
import { RARITY_LABEL } from '../game/chest'
import type { QuestSummary } from '../game/types'
import { ChestModal } from './ChestModal'

export function ResultScreen({ summary, onRetry, onHome }: {
  summary: QuestSummary
  onRetry: () => void
  onHome: () => void
}) {
  const [showChest, setShowChest] = useState(false)
  const [chestOpened, setChestOpened] = useState(false)
  const s = summary

  return (
    <div className="screen result">
      <h2 className="result-title">QUEST CLEAR!</h2>
      <div className={`rank rank-${s.rank}`}>{s.rank}</div>
      <p className="result-score">{s.correctCount} / {s.total} 正解</p>

      <div className="card result-rows">
        <div className="result-row"><span>獲得XP</span><strong>⭐ +{s.xpGained}{s.boosted ? '（ブースト×2!）' : ''}</strong></div>
        <div className="result-row"><span>獲得コイン</span><strong>🪙 +{s.coinsGained}</strong></div>
        <div className="result-row"><span>ストリーク</span><strong>🔥 {s.streak}日{s.streakExtended ? '（+1!）' : ''}</strong></div>
      </div>

      {s.levelTo > s.levelFrom && (
        <div className="levelup">⭐ LEVEL UP! Lv{s.levelFrom} → Lv{s.levelTo} ⭐</div>
      )}
      {s.newTitles.length > 0 && (
        <div className="mission-toast">🎖 新しい称号: {s.newTitles.join('、')}</div>
      )}
      {s.completedMissions.length > 0 && (
        <div className="mission-toast">✅ ミッション達成: {s.completedMissions.join('、')}</div>
      )}

      {s.chest && !chestOpened && (
        <button className="btn chest-btn glow" onClick={() => setShowChest(true)}>🎁 宝箱がドロップした！開ける</button>
      )}
      {s.chest && chestOpened && (
        <div className="mission-toast">
          📦 {RARITY_LABEL[s.chest.rarity]}宝箱: 🪙{s.chest.coins} / ⭐{s.chest.xp}XP
          {s.chest.title ? ` / 称号「${s.chest.title}」` : ''}
        </div>
      )}

      <div className="result-actions">
        <button className="btn" onClick={onHome}>ホームへ</button>
        <button className="btn primary" onClick={onRetry}>もう一回！</button>
      </div>

      {showChest && s.chest && (
        <ChestModal chest={s.chest} onClose={() => { setShowChest(false); setChestOpened(true) }} />
      )}
    </div>
  )
}
