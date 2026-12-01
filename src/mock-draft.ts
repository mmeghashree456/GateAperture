import { questions, type Question, type ResponseMap } from './mock-exam'

type Clock =
  | { mode: 'paper'; deadline: number }
  | { mode: 'topics'; deadline: number | null; remaining: number }

export type MockDraft = {
  id: string
  title: string
  questionIds: string[]
  answers: ResponseMap
  flagged: string[]
  index: number
  clock: Clock
}

const byId = new Map(questions.map(question => [question.id, question]))

export function findQuestion(id: string) {
  return byId.get(id)
}

export function draftQuestions(draft: MockDraft) {
  return draft.questionIds.flatMap(id => {
    const question = findQuestion(id)
    return question ? [question] : []
  })
}

export function makeDraft(id: string, title: string, selected: Question[], mode: Clock['mode'], now: number): MockDraft {
  const time = (mode === 'paper' ? 180 : selected.length * 3) * 60_000
  return {
    id, title, questionIds: selected.map(question => question.id), answers: {}, flagged: [], index: 0,
    clock: mode === 'paper' ? { mode, deadline: now + time } : { mode, deadline: now + time, remaining: time },
  }
}

export function remainingTime(draft: MockDraft, now: number) {
  const clock = draft.clock
  if (clock.mode === 'topics' && clock.deadline === null) return clock.remaining
  return Math.max(0, Number(clock.deadline) - now)
}

export function pauseTopic(draft: MockDraft, now: number): MockDraft {
  if (draft.clock.mode !== 'topics' || draft.clock.deadline === null) return draft
  return { ...draft, clock: { mode: 'topics', deadline: null, remaining: remainingTime(draft, now) } }
}

export function resumeTopic(draft: MockDraft, now: number): MockDraft {
  if (draft.clock.mode !== 'topics' || draft.clock.deadline !== null) return draft
  return { ...draft, clock: { ...draft.clock, deadline: now + draft.clock.remaining } }
}

export function setDraftAnswer(draft: MockDraft, questionId: string, answer: string, now: number): MockDraft {
  if (remainingTime(draft, now) === 0 || draft.clock.deadline === null) return draft
  return { ...draft, answers: { ...draft.answers, [questionId]: answer } }
}
