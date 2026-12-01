import { useState } from 'react'
import { marksFor, paperLabel, type Question } from './mock-exam'
import { mistakeReasons, type Mistake, type MistakeReason, type Mistakes } from './mistakes'
import { findQuestion } from './mock-draft'
import { AnswerInput, QuestionSource } from './question-controls'
import { topics } from './syllabus'
import { Dialog, Empty, ExternalLink, Select, Surface } from './ui'

function Retry({ question, mistake, onClose, onRetry }: {
  question: Question
  mistake: Mistake
  onClose: () => void
  onRetry: (answer: string) => Promise<boolean>
}) {
  const [answer, setAnswer] = useState('')
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | 'error' | null>(null)
  const [busy, setBusy] = useState(false)

  async function checkAnswer() {
    setBusy(true)
    const saved = await onRetry(answer)
    setFeedback(!saved ? 'error' : marksFor(question, answer) === question.marks ? 'correct' : 'incorrect')
    setBusy(false)
  }

  return <Dialog title={'Retry Q' + question.number} subtitle={paperLabel(question.paper)} drawer onClose={onClose}>
    <div className="topic-notes">
      <QuestionSource question={question} />
      <p className="quiet-text">Original response: {mistake.originalAnswer.replaceAll(';', ', ') || 'Skipped'}</p>
      <AnswerInput question={question} answer={answer} setAnswer={value => { setAnswer(value); setFeedback(null) }} />
      <button type="button" className="button primary" disabled={busy || !answer.trim() || feedback === 'correct' || feedback === 'incorrect'}
        onClick={() => void checkAnswer()}>{busy ? 'Saving…' : 'Check retry'}</button>
      {feedback && <p role="status" className={feedback === 'correct' ? 'date-upcoming' : 'date-overdue'}>
        {feedback === 'correct' ? 'Correct. This question is now resolved.' : feedback === 'incorrect'
          ? 'Try again when you’re ready. This question is still in your retry queue.' : 'Could not save this retry. Please try again.'}
      </p>}
      {feedback === 'incorrect' && <ExternalLink className="button secondary" icon="file"
        link={{ label: 'Review solution', url: question.solution }} />}
    </div>
  </Dialog>
}

export function MistakeBook({ mistakes, onReason, onRetry, onReopen, openMocks }: {
  mistakes: Mistakes
  onReason: (questionId: string, reason: MistakeReason) => void
  onRetry: (question: Question, answer: string) => Promise<boolean>
  onReopen: (questionId: string) => void
  openMocks: () => void
}) {
  const [filter, setFilter] = useState('to-retry')
  const [retryId, setRetryId] = useState<string | null>(null)
  const all = Object.values(mistakes).sort((a, b) => b.savedAt.localeCompare(a.savedAt))
  const toRetry = all.filter(item => !item.resolved).length
  const visible = all.filter(item => filter === 'all' || item.resolved === (filter === 'resolved'))
  const retry = retryId ? findQuestion(retryId) : null
  return <>
    <div className="view-heading"><div><h1>Mistake Book</h1><p>Tag errors, retry saved PYQs and keep track of what you’ve resolved.</p></div></div>
    <Surface title="Saved PYQs" subtitle={toRetry + ' to retry · ' + (all.length - toRetry) + ' resolved'} action={
      <Select label="Mistake status" value={filter} onChange={setFilter}>
        <option value="to-retry">To retry</option><option value="resolved">Resolved</option><option value="all">All saved</option>
      </Select>
    }>
      {visible.length ? <div className="table-scroll" role="region" aria-label="Saved mistakes" tabIndex={0}>
        <table className="data-table mistake-table">
          <thead><tr><th scope="col">Question</th><th scope="col">Reason</th><th scope="col">Status</th><th scope="col">Actions</th></tr></thead>
          <tbody>{visible.map(item => {
            const question = findQuestion(item.questionId)
            if (!question) return null
            const topic = topics.find(topic => topic.id === question.topics[0])
            return <tr key={item.questionId}>
              <th scope="row">{paperLabel(question.paper)} Q{question.number}
                {topic && <span className="topic-detail">{topic.title}</span>}</th>
              <td><Select label={'Reason for Q' + question.number + ', ' + paperLabel(question.paper)} value={item.reason}
                onChange={reason => onReason(item.questionId, reason as MistakeReason)}>
                <option value="">Add reason</option>
                {Object.entries(mistakeReasons).map(([value, label]) => <option value={value} key={value}>{label}</option>)}
              </Select></td>
              <td><strong className={item.resolved ? 'date-upcoming' : 'date-today'}>{item.resolved ? 'Resolved' : 'To retry'}</strong>
                <span className="topic-detail">{item.retries} {item.retries === 1 ? 'retry' : 'retries'}</span></td>
              <td><div className="mistake-actions">
                {item.resolved ? <button type="button" className="button quiet" onClick={() => onReopen(item.questionId)}>Reopen</button>
                  : <button type="button" className="button secondary" onClick={() => setRetryId(item.questionId)}>Retry</button>}
                <ExternalLink className="button quiet" link={{ label: 'Solution', url: question.solution }} />
              </div></td>
            </tr>
          })}</tbody>
        </table>
      </div> : <Empty icon="book" title={all.length ? 'No questions in this view' : 'No mistakes saved yet'}
        description={all.length ? 'Try a different status filter.' : 'Save wrong or skipped questions from a mock’s answer review.'}>
        {!all.length && <button className="button secondary" type="button" onClick={openMocks}>Open mock tests</button>}
      </Empty>}
    </Surface>
    {retry && retryId && <Retry question={retry} mistake={mistakes[retryId]} onClose={() => setRetryId(null)}
      onRetry={answer => onRetry(retry, answer)} />}
  </>
}
