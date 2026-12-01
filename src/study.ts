import { topics, type Topic } from './syllabus'
import type { ExamResult } from './mock-exam'
import type { MockDraft } from './mock-draft'
import type { Mistakes } from './mistakes'

export type Status = 'not-started' | 'in-progress' | 'completed'
export const statuses: Record<Status, string> = {
  'not-started': 'Not started', 'in-progress': 'In progress', completed: 'Completed',
}

export type TopicState = { status: Status; high: boolean }
export type RevisionTask = { date: string | null }
export type RevisionRecord = { id: string; topicId: string; date: string | null; completedAt: string }
export type Completion = { topicId: string; day: string }
export type Mock = { id: string; title: string; date: string; score: number; max: number; result?: ExamResult }
export type Study = {
  entries: Record<string, TopicState>
  revisions: Record<string, RevisionTask>
  history: RevisionRecord[]
  completions: Completion[]
  mocks: Mock[]
  mockDraft: MockDraft | null
  mistakes: Mistakes
}
export type RevisionTiming = 'overdue' | 'today' | 'upcoming' | 'unscheduled'

export const studyKey = 'gateaperture.v2.workspace'
const legacyPrefix = 'gateaperture.v1.topic.'

export function initialStudy(): Study {
  return {
    entries: Object.fromEntries(topics.map(topic => [topic.id, { status: 'not-started', high: topic.high }])),
    revisions: {}, history: [], completions: [], mocks: [], mockDraft: null, mistakes: {},
  }
}

export function readStudy(): Study {
  const defaults = initialStudy()
  const saved = localStorage.getItem(studyKey)
  if (saved) {
    const data = JSON.parse(saved) as Study
    return { ...defaults, ...data, entries: { ...defaults.entries, ...data.entries } }
  }

  for (const topic of topics) {
    const raw = localStorage.getItem(legacyPrefix + topic.id)
    if (!raw) continue
    try {
      const value = JSON.parse(raw)
      if (!value || typeof value.high !== 'boolean') continue
      if (value.status === 'revision') {
        defaults.entries[topic.id] = { status: 'in-progress', high: value.high }
        defaults.revisions[topic.id] = { date: null }
      } else if (Object.hasOwn(statuses, value.status)) {
        defaults.entries[topic.id] = { status: value.status, high: value.high }
      }
    } catch (error) {
      if (!(error instanceof SyntaxError)) throw error
    }
  }
  return defaults
}

export function normalizeStudy(study: Study | null) {
  const defaults = initialStudy()
  return study ? { ...defaults, ...study, entries: { ...defaults.entries, ...study.entries } } : defaults
}

export function legacyStudy() {
  try {
    const study = readStudy()
    const hasProgress = study.history.length > 0 || study.completions.length > 0 || study.mocks.length > 0 ||
      Object.keys(study.revisions).length > 0 ||
      topics.some(topic => study.entries[topic.id].status !== 'not-started' || study.entries[topic.id].high !== topic.high)
    return hasProgress ? study : null
  } catch {
    return null
  }
}

export function forgetImportedStudy() {
  localStorage.removeItem(studyKey)
  for (const topic of topics) localStorage.removeItem(legacyPrefix + topic.id)
}

type Snapshot = { study: Study | null; version: number }
export async function loadProgress(): Promise<Snapshot> {
  const response = await fetch('/api/progress', { cache: 'no-store' })
  if (!response.ok) throw new Error('Could not load your study progress.')
  return response.json()
}

let pending: Promise<unknown> = Promise.resolve()

export function updateStudy(transform: (study: Study) => void) {
  async function save() {
    let latest = await loadProgress()
    for (let tries = 0; tries < 4; tries++) {
      const study = normalizeStudy(latest.study)
      transform(study)
      const response = await fetch('/api/progress', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ study, version: latest.version }),
      })
      if (response.ok) return study
      if (response.status !== 409) throw new Error('Could not save your study progress.')
      latest = await response.json()
    }
    throw new Error('Your progress changed in another tab. Please try again.')
  }
  const next = pending.then(save, save)
  pending = next
  return next
}

export function dayKey(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return [year, month, day].join('-')
}

export function shiftedDay(day: string, offset: number) {
  const date = new Date(day + 'T12:00:00')
  date.setDate(date.getDate() + offset)
  return dayKey(date)
}

const shortDate = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short' })
const fullDate = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
const dayLabel = new Intl.DateTimeFormat('en-IN', { weekday: 'short' })

export function formatDay(value: string, full = false) {
  return (full ? fullDate : shortDate).format(new Date(value + 'T12:00:00'))
}

export function formatWeekday(value: string) {
  return dayLabel.format(new Date(value + 'T12:00:00'))
}

export function setTopicStatus(study: Study, topic: Topic, status: Status) {
  const previous = study.entries[topic.id]
  if (previous.status === status) return
  study.entries[topic.id] = { ...previous, status }
  if (status !== 'completed') return
  const day = dayKey()
  if (!study.completions.some(event => event.day === day && event.topicId === topic.id)) {
    study.completions.push({ topicId: topic.id, day })
  }
}

export function revisionTiming(date: string | null, today: string): RevisionTiming {
  if (!date) return 'unscheduled'
  if (date < today) return 'overdue'
  return date === today ? 'today' : 'upcoming'
}

export const timingLabels: Record<RevisionTiming, string> = {
  overdue: 'Overdue', today: 'Due today', upcoming: 'Upcoming', unscheduled: 'Needs a date',
}

export function revisionQueue(study: Study) {
  return topics.flatMap(topic => {
    const task = study.revisions[topic.id]
    return task ? [{ topic, ...task }] : []
  }).sort((a, b) => {
    if (a.date === b.date) return 0
    if (!a.date) return 1
    if (!b.date) return -1
    return a.date.localeCompare(b.date)
  })
}

export function completeRevision(study: Study, topicId: string) {
  const task = study.revisions[topicId]
  if (!task) return
  study.history.unshift({ id: crypto.randomUUID(), topicId, date: task.date, completedAt: new Date().toISOString() })
  delete study.revisions[topicId]
}

const starterOrder = ['logic', 'c-programming', 'complexity', 'probability', 'relational', 'quantitative']
const order = new Map(starterOrder.map((id, index) => [id, index]))
const fallbackRank = starterOrder.length
const aliases: Record<string, string> = {
  math: 'discrete maths engineering math',
  coa: 'coa computer architecture',
  programming: 'dsa data structures',
  toc: 'toc automata',
  databases: 'dbms database management systems',
  networks: 'cn networking',
}

export function isMatch(topic: Topic, query: string) {
  const text = normalize([
    topic.title, topic.subject.name, topic.subject.shortName, topic.subject.code,
    aliases[topic.subject.id] ?? '', ...topic.coverage,
  ].join(' '))
  return normalize(query).split(/\s+/).every(word => text.includes(word))
}

function normalize(value: string) {
  return value.trim().toLowerCase().replace(/[’']/g, '').replace(/[‐‑–—-]/g, ' ')
}

export function priorityQueue(study: Study) {
  return topics.filter(topic => study.entries[topic.id].status !== 'completed').sort((a, b) => {
    const first = study.entries[a.id]
    const second = study.entries[b.id]
    return Number(second.high) - Number(first.high)
      || Number(second.status === 'in-progress') - Number(first.status === 'in-progress')
      || (order.get(a.id) ?? fallbackRank) - (order.get(b.id) ?? fallbackRank)
  })
}

export function recentMocks(study: Study) {
  return [...study.mocks].sort((a, b) => b.date.localeCompare(a.date))
}

export function mockPercent(mock: Mock) {
  return 100 * mock.score / mock.max
}

export function studyWeek(study: Study, today: string) {
  return Array.from({ length: 7 }, (_, index) => {
    const day = shiftedDay(today, index - 6)
    return {
      day,
      topics: study.completions.filter(item => item.day === day).length,
      revisions: study.history.filter(item => dayKey(new Date(item.completedAt)) === day).length,
      mocks: study.mocks.filter(item => item.date === day).length,
    }
  })
}
