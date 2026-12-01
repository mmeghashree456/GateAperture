import { useState } from 'react'
import { paperLabel, type Question } from './mock-exam'
import { ExternalLink } from './ui'

export function QuestionSource({ question }: { question: Question }) {
  const [preview, setPreview] = useState(false)
  const pdf = question.pdf + (question.page ? '#page=' + question.page : '')
  return <div className="question-source">
    <div className="question-source-label">
      <div><strong>{paperLabel(question.paper)}, Q{question.number}</strong>
        <p>{question.page ? 'The official booklet opens at the question page.' : 'Find Q' + question.number + ' in the original booklet.'}</p>
      </div>
      <div className="question-link-group">
        <button className="button secondary" type="button" onClick={() => setPreview(!preview)}>{preview ? 'Hide booklet' : 'View booklet'}</button>
        <ExternalLink className="button secondary" icon="file" link={{ label: 'Open official PDF', url: pdf }} />
      </div>
    </div>
    {preview && <iframe className="official-booklet" title={'Official paper for question ' + question.number} src={pdf} />}
    {!question.page && <p className="question-archive"><ExternalLink link={{ label: 'Open exact question (includes solution)', url: question.solution }} /></p>}
  </div>
}

export function AnswerInput({ question, answer, setAnswer }: { question: Question; answer: string; setAnswer: (value: string) => void }) {
  if (question.type === 'NAT') return <label className="field nat-field">Numerical answer
    <input type="text" inputMode="decimal" maxLength={25} value={answer} placeholder="Enter a number" onChange={event => setAnswer(event.target.value)} />
  </label>

  return <fieldset className="answer-options"><legend>{question.type === 'MSQ' ? 'Select all correct choices' : 'Select one choice'}</legend>
    {['A', 'B', 'C', 'D'].map(letter => <label key={letter}><input type={question.type === 'MSQ' ? 'checkbox' : 'radio'}
      name={'response-' + question.id} value={letter} checked={answer.split(';').includes(letter)}
      onChange={event => {
        if (question.type === 'MCQ') return setAnswer(letter)
        const selected = new Set(answer ? answer.split(';') : [])
        if (event.target.checked) selected.add(letter)
        else selected.delete(letter)
        setAnswer([...selected].sort().join(';'))
      }} /> {letter}</label>)}
  </fieldset>
}
