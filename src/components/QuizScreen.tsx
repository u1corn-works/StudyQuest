import { useMemo, useRef, useState } from 'react'
import type { Pack, Subject } from '../data/types'
import type { QuestResult } from '../game/types'
import { Gauge } from './Gauge'

interface QuizQ {
  id: string
  q: string
  choices: string[]
  answerPos: number
  expl: string
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** 出題する問題を選ぶ。見た回数が少ない問題を優先し、選択肢はシャッフル */
function buildQuiz(pack: Pack, seen: Record<string, number>, count: number): QuizQ[] {
  return [...pack.questions]
    .map(q => ({ q, key: (seen[q.id] ?? 0) + Math.random() }))
    .sort((a, b) => a.key - b.key)
    .slice(0, Math.min(count, pack.questions.length))
    .map(({ q }) => {
      const order = shuffle([0, 1, 2, 3])
      return {
        id: q.id,
        q: q.q,
        choices: order.map(i => q.choices[i]),
        answerPos: order.indexOf(q.answer),
        expl: q.expl,
      }
    })
}

export function QuizScreen({ subject, pack, seen, onFinish, onQuit }: {
  subject: Subject
  pack: Pack
  seen: Record<string, number>
  onFinish: (r: QuestResult) => void
  onQuit: () => void
}) {
  const quiz = useMemo(() => buildQuiz(pack, seen, 10), [pack])
  const [idx, setIdx] = useState(0)
  const [phase, setPhase] = useState<'question' | 'feedback'>('question')
  const [selected, setSelected] = useState(-1)
  const [combo, setCombo] = useState(0)
  const [bestCombo, setBestCombo] = useState(0)
  const [correctCount, setCorrectCount] = useState(0)
  const [xp, setXp] = useState(0)
  const [lastGain, setLastGain] = useState<{ xp: number; fast: boolean; correct: boolean } | null>(null)
  const shownAt = useRef(Date.now())

  const q = quiz[idx]

  function answer(i: number) {
    if (phase !== 'question') return
    const fast = Date.now() - shownAt.current < 5000
    const correct = i === q.answerPos
    let gain: number
    if (correct) {
      const newCombo = combo + 1
      gain = 10 + Math.min(newCombo - 1, 10) + (fast ? 3 : 0)
      setCombo(newCombo)
      setBestCombo(b => Math.max(b, newCombo))
      setCorrectCount(c => c + 1)
    } else {
      gain = 2
      setCombo(0)
    }
    setXp(x => x + gain)
    setLastGain({ xp: gain, fast: fast && correct, correct })
    setSelected(i)
    setPhase('feedback')
  }

  function next() {
    if (idx + 1 >= quiz.length) {
      onFinish({
        subjectId: subject.id,
        packId: pack.id,
        total: quiz.length,
        correctCount,
        bestCombo,
        baseXp: xp,
        baseCoins: correctCount,
        questionIds: quiz.map(v => v.id),
      })
      return
    }
    setIdx(idx + 1)
    setPhase('question')
    setSelected(-1)
    setLastGain(null)
    shownAt.current = Date.now()
  }

  return (
    <div className="screen quiz">
      <header className="quiz-header">
        <button className="icon-btn" onClick={onQuit}>✕</button>
        <div className="quiz-progress">
          <span className="quiz-count">{idx + 1} / {quiz.length}</span>
          <Gauge value={idx + (phase === 'feedback' ? 1 : 0)} max={quiz.length} />
        </div>
        <div className="quiz-xp">+{xp} XP</div>
      </header>

      <div className="quiz-meta">
        <span className="pack-tag" style={{ color: subject.color }}>{subject.icon} {pack.name}</span>
        {combo >= 2 && <span className="combo" key={combo}>🔥 COMBO ×{combo}</span>}
      </div>

      <div className="question-card">{q.q}</div>

      <div className="choices">
        {q.choices.map((c, i) => {
          let cls = 'choice'
          if (phase === 'feedback') {
            if (i === q.answerPos) cls += ' correct'
            else if (i === selected) cls += ' wrong'
            else cls += ' dim'
          }
          return (
            <button key={i} className={cls} onClick={() => answer(i)} disabled={phase === 'feedback'}>
              {c}
            </button>
          )
        })}
      </div>

      {phase === 'feedback' && lastGain && (
        <div className={`feedback ${lastGain.correct ? 'fb-correct' : 'fb-wrong'}`}>
          <div className="fb-head">
            <strong>{lastGain.correct ? '⭕ 正解！' : '❌ 不正解…'}</strong>
            <span className="fb-gain">+{lastGain.xp} XP{lastGain.fast ? ' ⚡SPEED' : ''}</span>
          </div>
          <p className="fb-expl">{q.expl}</p>
          <button className="btn primary wide" onClick={next}>
            {idx + 1 >= quiz.length ? 'リザルトへ' : '次の問題へ'}
          </button>
        </div>
      )}
    </div>
  )
}
