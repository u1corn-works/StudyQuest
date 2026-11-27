import type { Subject } from './types'
import { englishBasic, englishToeic, englishAdvanced } from './english'
import { itBasics, itNetwork, itAlgorithm } from './it'

export const SUBJECTS: Subject[] = [
  {
    id: 'english',
    name: '英単語',
    icon: '📖',
    color: '#38bdf8',
    packs: [englishBasic, englishToeic, englishAdvanced],
  },
  {
    id: 'it',
    name: '情報系',
    icon: '💻',
    color: '#a78bfa',
    packs: [itBasics, itNetwork, itAlgorithm],
  },
]

export function findPack(subjectId: string, packId: string) {
  const subject = SUBJECTS.find(s => s.id === subjectId)
  const pack = subject?.packs.find(p => p.id === packId)
  return subject && pack ? { subject, pack } : null
}
