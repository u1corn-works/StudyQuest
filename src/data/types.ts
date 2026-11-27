export interface Question {
  id: string
  q: string
  /** 選択肢。answer が正解の index（表示時にシャッフルされる） */
  choices: string[]
  answer: number
  expl: string
}

export interface Pack {
  id: string
  name: string
  desc: string
  questions: Question[]
}

export interface Subject {
  id: string
  name: string
  icon: string
  color: string
  packs: Pack[]
}
