import { useState } from 'react'
import { RARITY_LABEL } from '../game/chest'
import type { Chest } from '../game/types'

export function ChestModal({ chest, onClose }: { chest: Chest; onClose: () => void }) {
  const [opened, setOpened] = useState(false)
  return (
    <div className="modal-overlay">
      <div className={`chest-modal rarity-${chest.rarity}`}>
        {!opened ? (
          <>
            <button className="chest-box shake" onClick={() => setOpened(true)}>📦</button>
            <p className="chest-hint">タップして開ける！</p>
          </>
        ) : (
          <>
            <div className="chest-box burst">🎉</div>
            <p className={`chest-rarity rarity-text-${chest.rarity}`}>{RARITY_LABEL[chest.rarity]}宝箱！</p>
            <p className="chest-rewards">
              🪙 {chest.coins} コイン<br />
              ⭐ {chest.xp} XP
              {chest.title && <><br />🎖 称号「{chest.title}」</>}
            </p>
            <button className="btn primary" onClick={onClose}>受け取る</button>
          </>
        )}
      </div>
    </div>
  )
}
