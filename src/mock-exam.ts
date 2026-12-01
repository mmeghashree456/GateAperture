import { papers, type QuestionType } from './pyq-bank'

export type Question = {
  id: string; number: number; type: QuestionType; marks: number; key: string; topics: string[];
  paper: string; pdf: string; solution: string; officialKey: string; page: number | null
}

export const questions: Question[] = papers.flatMap(paper =>
  paper.questions.map(([number, type, marks, key, topics, page]) => ({
    id: paper.id + '-' + number, number, type, marks, key, topics,
    paper: paper.id, pdf: paper.pdf, page, officialKey: paper.key,
    solution: 'https://static.gatecsmastery.com/pyq/gate-cs-' + paper.id + '/q-' + number + '/',
  })),
)

export type ResponseMap = Record<string, string>
export type ExamResult = {
  score: number; max: number; correct: number; wrong: number; skipped: number;
  misses: { id: string; count: number }[];
  review: { id: string; answer: string; awarded: number }[]
}

export const paperLabel = (id: string) => 'GATE CS ' + id.replace('-set-', ' · Set ')

export function selectQuestions(ids: string[], size: number) {
  const pool = questions.filter(question => question.topics.some(id => ids.includes(id)))
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[pool[i], pool[j]] = [pool[j], pool[i]]
  }
  return pool.slice(0, size)
}

export function marksFor(question: Question, answer: string) {
  if (question.key === 'MTA') return question.marks
  if (!answer.trim()) return 0
  if (question.type === 'NAT') {
    const [low, high] = question.key.split(' to ').map(Number)
    const value = Number(answer)
    return Number.isFinite(value) && value >= low && value <= high ? question.marks : 0
  }
  if (answer === question.key) return question.marks
  return question.type === 'MCQ' ? -question.marks / 3 : 0
}

export function grade(questions: Question[], answers: ResponseMap): ExamResult {
  const misses = new Map<string, number>()
  let correct = 0
  let wrong = 0
  let skipped = 0
  let score = 0
  let max = 0
  const review = questions.map(question => {
    const answer = answers[question.id] ?? ''
    const awarded = marksFor(question, answer)
    score += awarded
    max += question.marks
    if (awarded === question.marks) correct++
    else {
      if (answer.trim()) wrong++
      else skipped++
      for (const topic of question.topics) misses.set(topic, (misses.get(topic) ?? 0) + 1)
    }
    return { id: question.id, answer, awarded }
  })
  return {
    score: Math.round(score * 100) / 100, max, correct, wrong, skipped,
    misses: [...misses].map(([id, count]) => ({ id, count })).sort((a, b) => b.count - a.count),
    review,
  }
}
