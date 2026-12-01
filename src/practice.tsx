import { useEffect, useRef, useState } from 'react'
import { Icon } from './icons'
import { papers } from './pyq-bank'
import { questions, paperLabel, selectQuestions, type ExamResult, type Question } from './mock-exam'
import { draftQuestions, findQuestion, makeDraft, pauseTopic, remainingTime, resumeTopic, setDraftAnswer, type MockDraft } from './mock-draft'
import { missedRows, type Mistakes } from './mistakes'
import { AnswerInput, QuestionSource } from './question-controls'
import { subjects, topics } from './syllabus'
import { ExternalLink, Select, Surface } from './ui'

type Review = { title: string; result: ExamResult }
type EditDraft = (draft: MockDraft | null) => MockDraft | null

type PracticeProps = {
  onContext: (question: Question | null, result: ExamResult | null) => void
  onSave: (id: string) => Promise<ExamResult | null>
  onDraftChange: (expectedId: string | null, edit: EditDraft) => Promise<boolean>
  onCollect: (rows: ExamResult['review']) => Promise<boolean>
  savedDraft: MockDraft | null
  mistakes: Mistakes
  savedAttempt?: Review | null
  clearSaved: () => void
}

function timestamp(seconds: number) {
  return [Math.floor(seconds / 3600), Math.floor(seconds % 3600 / 60), seconds % 60]
    .map(value => String(value).padStart(2, '0')).join(':')
}

export function PracticeCenter({ onContext, onSave, onDraftChange, onCollect, savedDraft, mistakes, savedAttempt, clearSaved }: PracticeProps) {
  const [mode, setMode] = useState<'paper' | 'topics'>('paper')
  const [paperId, setPaperId] = useState('2024-set-1')
  const [subject, setSubject] = useState('databases')
  const [topicsEnabled, setTopicsEnabled] = useState<string[]>([])
  const [size, setSize] = useState(10)
  const [runningId, setRunningId] = useState<string | null>(null)
  const [optimistic, setOptimistic] = useState<{ draft: MockDraft | null; version: number } | null>(null)
  const version = useRef(0)
  const finishing = useRef(false)
  const [now, setNow] = useState(Date.now)
  const [done, setDone] = useState<Review | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [confirmSubmit, setConfirmSubmit] = useState(false)
  const [confirmDiscard, setConfirmDiscard] = useState(false)
  const [saveFailed, setSaveFailed] = useState(false)
  const [savingMisses, setSavingMisses] = useState(false)
  const draft = optimistic ? optimistic.draft : savedDraft
  const run = draft?.id === runningId ? draft : null
  const runQuestions = run ? draftQuestions(run) : []
  const index = run ? Math.min(run.index, Math.max(0, runQuestions.length - 1)) : 0
  const question = runQuestions[index]
  const answers = run?.answers ?? {}
  const seconds = run ? Math.ceil(remainingTime(run, now) / 1000) : 0
  const stopped = submitting || seconds === 0
  const review = done ?? savedAttempt

  const available = questions.filter(item => item.topics.some(id => topicsEnabled.includes(id))).length
  const subjectTopics = topics.filter(topic => topic.subject.id === subject)
  const questionCount = Math.min(size, available)
  const answered = Object.values(answers).filter(value => value.trim()).length

  async function editDraft(edit: EditDraft) {
    const currentVersion = ++version.current
    setOptimistic({ draft: edit(draft), version: currentVersion })
    const saved = await onDraftChange(draft?.id ?? null, edit)
    setOptimistic(current => current?.version === currentVersion ? null : current)
    return saved
  }

  function begin() {
    const selected = mode === 'paper' ? questions.filter(item => item.paper === paperId) : selectQuestions(topicsEnabled, questionCount)
    if (!selected.length || draft) return
    const selectedSubject = subjects.find(item => item.id === subject)
    const title = mode === 'paper' ? paperLabel(paperId) : (selectedSubject?.shortName ?? 'Subject') + ' · Topic mock'
    const start = Date.now()
    const next = makeDraft(crypto.randomUUID(), title, selected, mode, start)
    setNow(start)
    setRunningId(next.id)
    setSaveFailed(false)
    setConfirmSubmit(false)
    void editDraft(() => next)
  }

  function resume() {
    if (!draft) return
    const start = Date.now()
    setNow(start)
    setRunningId(draft.id)
    setSaveFailed(false)
    if (draft.clock.deadline === null) void editDraft(current => current && resumeTopic(current, start))
  }

  async function saveAndExit() {
    const pausedAt = Date.now()
    const saved = await editDraft(current => current && pauseTopic(current, pausedAt))
    if (saved) {
      setRunningId(null)
      setConfirmSubmit(false)
    }
  }

  async function discard() {
    if (await editDraft(() => null)) setConfirmDiscard(false)
  }

  async function finish() {
    if (!run || finishing.current) return
    finishing.current = true
    setSubmitting(true)
    setSaveFailed(false)
    const result = await onSave(run.id)
    if (result) {
      setDone({ result, title: run.title })
      setRunningId(null)
      setConfirmSubmit(false)
    } else setSaveFailed(true)
    setSubmitting(false)
    finishing.current = false
  }

  const runId = run?.id
  useEffect(() => {
    if (!runId) return
    const tick = () => setNow(Date.now())
    const timer = window.setInterval(tick, 1_000)
    window.addEventListener('focus', tick)
    return () => { window.clearInterval(timer); window.removeEventListener('focus', tick) }
  }, [runId])

  useEffect(() => {
    if (run && seconds === 0 && !saveFailed && !submitting && !optimistic) void finish()
  }, [runId, seconds, saveFailed, submitting, optimistic])

  useEffect(() => {
    onContext(question ?? null, review?.result ?? null)
    return () => onContext(null, null)
  }, [question, review, onContext])

  if (review) {
    const { result, title } = review
    const unsaved = missedRows(result).filter(row => !Object.hasOwn(mistakes, row.id))
    async function saveMisses(rows: ExamResult['review']) {
      setSavingMisses(true)
      await onCollect(rows)
      setSavingMisses(false)
    }
    return <Surface title={title} subtitle="Official key scoring · MCQ penalties applied"
      action={<div className="practice-controls">
        {unsaved.length > 0 && <button className="button secondary" type="button" disabled={savingMisses}
          onClick={() => void saveMisses(unsaved)}>Save {unsaved.length} {unsaved.length === 1 ? 'miss' : 'misses'}</button>}
        <button type="button" className="button primary" onClick={() => { setDone(null); clearSaved() }}>Back to mocks</button>
      </div>}>
      <dl className="mock-summary">
        <div><dt>Score</dt><dd>{result.score} / {result.max}</dd></div>
        <div><dt>Correct</dt><dd>{result.correct}</dd></div><div><dt>Wrong</dt><dd>{result.wrong}</dd></div><div><dt>Skipped</dt><dd>{result.skipped}</dd></div>
      </dl>
      <div className="table-scroll" role="region" aria-label="Answer review" tabIndex={0}>
        <table className="data-table review-table"><thead><tr><th>Question</th><th>Your answer</th><th>Official key</th><th>Marks</th><th>Actions</th></tr></thead>
          <tbody>{result.review.map(row => {
            const item = findQuestion(row.id)
            if (!item) return null
            return <tr key={row.id}><th scope="row">{paperLabel(item.paper)} Q{item.number}</th>
              <td>{row.answer || '—'}</td><td>{item.key.replaceAll(';', ', ')}</td>
              <td className={row.awarded === item.marks ? 'date-upcoming' : 'date-overdue'}>{Math.round(row.awarded * 100) / 100} / {item.marks}</td>
              <td><div className="mistake-actions">
                <ExternalLink className="button quiet" link={{ label: 'Solution', url: item.solution }} />
                {row.awarded < item.marks && (mistakes[row.id] ? <span className="quiet-text">In Mistake Book</span> :
                  <button className="button quiet" type="button" disabled={savingMisses}
                    aria-label={'Save Q' + item.number + ' to Mistake Book'} onClick={() => void saveMisses([row])}>Save mistake</button>)}
              </div></td></tr>
          })}</tbody>
        </table>
      </div>
    </Surface>
  }

  if (run && question) {
    const answer = answers[question.id] ?? ''
    const setAnswer = (value: string) => {
      const enteredAt = Date.now()
      if (!stopped) void editDraft(current => current && setDraftAnswer(current, question.id, value, enteredAt))
    }
    const setIndex = (next: number) => void editDraft(current => current && { ...current, index: next })
    const flagged = run.flagged.includes(question.id)
    const toggleFlag = () => void editDraft(current => current && {
      ...current, flagged: flagged ? current.flagged.filter(id => id !== question.id) : [...new Set([...current.flagged, question.id])],
    })
    const missing = runQuestions.length - answered
    return <Surface title={run.title} subtitle={answered + ' of ' + runQuestions.length + ' answered' + (optimistic ? ' · Saving…' : ' · Saved to your account')} action={
      <span className="exam-timer"><Icon name="clock" size={16} /> {timestamp(seconds)}</span>}>
      <div className="exam-run">
        <nav className="question-nav" aria-label="Question navigator">
          {runQuestions.map((item, i) => {
            const marked = run.flagged.includes(item.id)
            return <button key={item.id} type="button" disabled={stopped} onClick={() => setIndex(i)}
              aria-current={i === index ? 'step' : undefined}
              aria-label={'Go to question ' + (i + 1) + (answers[item.id]?.trim() ? ', answered' : '') + (marked ? ', flagged' : '')}
              className={(answers[item.id]?.trim() ? 'answered ' : '') + (marked ? 'is-flagged' : '')}>{i + 1}</button>
          })}
        </nav>
        <div className="exam-question">
          <p className="question-meta">Question {index + 1} of {runQuestions.length} · {question.type} · {question.marks} {question.marks === 1 ? 'mark' : 'marks'}</p>
          <QuestionSource key={question.id} question={question} />
          {!stopped && <AnswerInput question={question} answer={answer} setAnswer={setAnswer} />}
          <div className="practice-controls">
            <button className="button secondary" type="button" disabled={stopped || index === 0} onClick={() => setIndex(index - 1)}>Previous</button>
            <button className="button secondary" type="button" disabled={stopped || index === runQuestions.length - 1} onClick={() => setIndex(index + 1)}>Next</button>
            <button className={'button secondary' + (flagged ? ' selected' : '')} type="button" disabled={stopped} aria-pressed={flagged} onClick={toggleFlag}>
              <Icon name="flag" size={15} /> {flagged ? 'Flagged' : 'Flag'}
            </button>
            <button className="button quiet" type="button" disabled={stopped || !answer} onClick={() => setAnswer('')}>Clear answer</button>
          </div>
          <div className="practice-controls">
            <button className="button secondary" type="button" disabled={stopped || Boolean(optimistic)} onClick={() => void saveAndExit()}>
              {run.clock.mode === 'topics' ? 'Save & pause' : 'Save & exit'}
            </button>
            <button className="button primary push-right" type="button" disabled={stopped} onClick={() => setConfirmSubmit(true)}>Submit mock</button>
          </div>
          {confirmSubmit && !stopped && <div className="submit-check" role="group" aria-label="Confirm submission">
            <p>{missing ? 'Submit with ' + missing + ' unanswered?' : 'Submit and see your score?'}</p>
            <button className="button secondary" type="button" onClick={() => setConfirmSubmit(false)}>Keep working</button>
            <button className="button primary" type="button" onClick={() => void finish()}>Confirm submit</button>
          </div>}
          {saveFailed && <div className="submit-check"><p role="alert">Could not save this score.</p>
            <button className="button primary" type="button" onClick={() => void finish()}>Retry submission</button></div>}
        </div>
      </div>
    </Surface>
  }

  if (draft) {
    const count = Object.values(draft.answers).filter(value => value.trim()).length
    const expired = remainingTime(draft, Date.now()) === 0
    const timing = draft.clock.mode === 'paper' ? 'The full-length timer keeps running while you’re away.'
      : draft.clock.deadline === null ? 'The timer resumes when you return.' : 'Use Save & pause to stop the topic-mock timer.'
    return <Surface title={draft.title} subtitle={count + ' of ' + draft.questionIds.length + ' answered · ' + draft.flagged.length + ' flagged'}
      action={<button className="button primary" type="button" onClick={resume}>{expired ? 'Finish expired mock' : 'Resume mock'}</button>}>
      <div className="mock-builder">
        <p className="quiet-text">{expired ? 'Time is up. Review the answers saved before the deadline.' : timing}</p>
        {confirmDiscard ? <div className="submit-check" role="group" aria-label="Confirm discarding the draft">
          <p>Discard this draft and its saved answers?</p>
          <button className="button secondary" type="button" onClick={() => setConfirmDiscard(false)}>Keep draft</button>
          <button className="button danger" type="button" disabled={Boolean(optimistic)} onClick={() => void discard()}>Confirm discard</button>
        </div> : <button className="button quiet" type="button" onClick={() => setConfirmDiscard(true)}>Discard draft</button>}
      </div>
    </Surface>
  }

  return <Surface title="Take a PYQ mock" subtitle="Official GATE CS questions and answer keys">
    <div className="mock-builder">
      <div className="builder-tabs" aria-label="Mock format">
        <button className={'button secondary' + (mode === 'paper' ? ' selected' : '')} aria-pressed={mode === 'paper'} type="button" onClick={() => setMode('paper')}>Full length</button>
        <button className={'button secondary' + (mode === 'topics' ? ' selected' : '')} aria-pressed={mode === 'topics'} type="button" onClick={() => setMode('topics')}>By subject &amp; topic</button>
      </div>
      {mode === 'paper' ? <div className="builder-fields">
        <Select label="Select official GATE paper" value={paperId} onChange={setPaperId}>
          {papers.map(paper => <option key={paper.id} value={paper.id}>{paperLabel(paper.id)}</option>)}
        </Select>
        <span>65 questions · 100 marks · 180 minutes</span>
      </div> : <>
        <div className="builder-fields">
          <Select label="Mock subject" value={subject} onChange={value => { setSubject(value); setTopicsEnabled([]) }}>
            {subjects.map(group => <option key={group.id} value={group.id}>{group.name}</option>)}
          </Select>
          <Select label="Requested question count" value={String(size)} onChange={value => setSize(Number(value))}>
            {[5, 10, 15, 20, 30].map(count => <option key={count} value={count}>Up to {count} questions</option>)}
          </Select>
        </div>
        <div className="topic-picker">{subjectTopics.map(topic => {
          const count = questions.filter(question => question.topics.includes(topic.id)).length
          return <label key={topic.id}>
            <input type="checkbox" className="completion-check" disabled={count === 0} checked={topicsEnabled.includes(topic.id)}
              onChange={event => setTopicsEnabled(current => event.target.checked ? [...current, topic.id] : current.filter(id => id !== topic.id))} />
            <span>{topic.title}</span><small>{count}</small>
          </label>
        })}</div>
        {!topicsEnabled.length && <p className="quiet-text">Choose one or more topics with available PYQs.</p>}
        {topicsEnabled.length > 0 && <p className="quiet-text">{available} matching PYQs · {questionCount} in this mock · {Math.max(3, questionCount * 3)} minutes</p>}
      </>}
      <button type="button" className="button primary" disabled={mode === 'topics' && !questionCount} onClick={begin}>
        <Icon name="play" size={16} /> Start mock
      </button>
    </div>
  </Surface>
}
