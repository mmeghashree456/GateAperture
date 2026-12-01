import { marksFor, type ExamResult, type Question } from './mock-exam'
import { findQuestion } from './mock-draft'

export const mistakeReasons = {
  concept: 'Concept gap',
  calculation: 'Calculation error',
  misread: 'Misread question',
  time: 'Time pressure',
} as const

export type MistakeReason = '' | keyof typeof mistakeReasons
export type Mistake = {
  questionId: string
  originalAnswer: string
  reason: MistakeReason
  savedAt: string
  resolved: boolean
  retries: number
  lastAnswer?: string
}
export type Mistakes = Record<string, Mistake>

export function missedRows(result: ExamResult) {
  return result.review.filter(row => {
    const question = findQuestion(row.id)
    return question && row.awarded < question.marks
  })
}

export function collectMistakes(book: Mistakes, rows: ExamResult['review'], now: string) {
  for (const row of rows) {
    const question = findQuestion(row.id)
    if (!question || row.awarded >= question.marks || Object.hasOwn(book, row.id)) continue
    book[row.id] = { questionId: row.id, originalAnswer: row.answer, reason: '', savedAt: now, resolved: false, retries: 0 }
  }
}

export function recordRetry(mistake: Mistake, question: Question, answer: string) {
  const correct = answer.trim() !== '' && marksFor(question, answer) === question.marks
  mistake.lastAnswer = answer
  mistake.retries++
  mistake.resolved = correct
  return correct
}
