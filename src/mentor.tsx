import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Icon } from './icons'
import type { ExamResult, Question } from './mock-exam'
import { isMatch, revisionQueue, type Study } from './study'
import { topics } from './syllabus'
import { reviewNotes } from './topic-notes'

type Message = { by: 'me' | 'mentor'; text: string }
export type MentorContext = { question: Question | null; result: ExamResult | null }

function mascot() {
  return <span className="mentor-mascot" aria-hidden="true">🤓</span>
}

function reply(text: string, context: MentorContext, study: Study) {
  const query = text.trim().toLowerCase()
  if (context.result && /mock|focus|score|review|analys|skip/.test(query)) {
    const { score, max, wrong, skipped, misses } = context.result
    const priorities = misses.slice(0, 3).map(item => ({
      name: topics.find(topic => topic.id === item.id)?.title, count: item.count,
    })).filter(item => item.name)
    const plan = priorities.map(({ name, count }) => name + ' (' + count + ')').join(', ')
    if (!wrong && !skipped) return 'Full marks, bhai! Space out a quick revision, then try a fresh paper to check that it wasn’t just familiarity.'
    return [
      'You scored ' + score + '/' + max + '. You missed ' + wrong + ' and skipped ' + skipped + '.',
      plan ? 'Focus on these first, based on the questions you didn’t get right: ' + plan + '.' : 'Start by revisiting the questions that cost you marks.',
      'Redo two missed PYQs before rewatching a full lecture. If you can explain your method without the answer key, move on to a fresh timed set.',
    ].join('\n\n')
  }
  const active = context.question?.topics.map(id => topics.find(topic => topic.id === id)).find(Boolean)
  const alias = query.match(/\b(?:cache|sql|dijkstra|recursion|deadlock|karnaugh|scheduling|normalization|normalisation|ipv4|bayes|hashing|parsing|pumping lemma|binary search)\b/)?.[0]
  const matched = topics.find(topic => query.includes(topic.title.toLowerCase())) ??
    (alias ? topics.find(topic => isMatch(topic, alias === 'normalisation' ? 'normalization' : alias)) : undefined)
  const topic = matched ?? (active && /hint|help|question|this|approach|start|solve|check/.test(query) ? active : undefined)
  if (topic) {
    const [concept, method] = reviewNotes[topic.id]
    return topic.title + '\n\n' + concept + '\n\nBade Bhai’s tip: ' + method
  }
  if (/focus|plan|priority|study|revision/.test(query)) {
    const next = revisionQueue(study)[0]?.topic ?? topics.find(topic => study.entries[topic.id].status === 'in-progress')
      ?? topics.find(topic => study.entries[topic.id].high && study.entries[topic.id].status !== 'completed')
    return next
      ? 'Start with ' + next.title + '. Give it 25 minutes: recall the rules, solve two PYQs, and write down one mistake to avoid. Save longer lectures for gaps you can actually name.'
      : 'Try a timed topic mock. Use the answer review to pick your next revision session.'
  }
  if (/hint|question|pyq|mock/.test(query)) {
    return 'Open a PYQ mock and select a question for a topic hint. After submitting, ask me to review the score and suggest what to prioritize.'
  }
  return 'Ask me for a PYQ hint, a mock review, or what to study next. You can also name a topic like SQL, deadlock or cache memory.'
}

export function Mentor({ context, study }: { context: MentorContext; study: Study }) {
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState('')
  const [messages, setMessages] = useState<Message[]>([
    { by: 'mentor', text: 'Arre, ready to study? Ask for a PYQ hint or bring me your mock result.' },
  ])
  const end = useRef<HTMLDivElement>(null)
  useEffect(() => { if (open) end.current?.scrollIntoView({ block: 'nearest' }) }, [open, messages])

  function send(prompt: string) {
    const text = prompt.trim()
    if (!text) return
    setMessages(current => [...current.slice(-18), { by: 'me', text }, { by: 'mentor', text: reply(text, context, study) }])
    setDraft('')
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    send(draft)
  }

  return <aside className="mentor-widget" aria-label="Bade Bhai study mentor">
    {open && <section className="mentor-panel" id="mentor-panel" aria-labelledby="mentor-name">
      <header>{mascot()}<div><h2 id="mentor-name">Bade Bhai</h2><p>GATE mentor · guided mode</p></div>
        <button type="button" className="icon-button mentor-close" aria-label="Close Bade Bhai" onClick={() => setOpen(false)}><Icon name="x" size={17} /></button>
      </header>
      <div className="mentor-messages" aria-live="polite">
        {messages.map((message, index) => <p key={index} className={'mentor-message ' + message.by}>{message.text}</p>)}
        <div ref={end} />
      </div>
      <div className="mentor-prompts">
        {context.question && <button className="button secondary" type="button" onClick={() => send('Hint for this PYQ')}>PYQ hint</button>}
        {context.result && <button className="button secondary" type="button" onClick={() => send('Analyze this mock')}>Analyze mock</button>}
        <button className="button secondary" type="button" onClick={() => send('What should I focus on?')}>What to focus on</button>
      </div>
      <form className="mentor-form" onSubmit={submit}>
        <input aria-label="Ask Bade Bhai" value={draft} onChange={event => setDraft(event.target.value)} maxLength={300} placeholder="Ask about a GATE topic…" />
        <button type="submit" className="button primary" disabled={!draft.trim()}>Send</button>
      </form>
    </section>}
    <button type="button" className="mentor-toggle" aria-label={open ? 'Hide Bade Bhai' : 'Open Bade Bhai'}
      aria-expanded={open} aria-controls={open ? 'mentor-panel' : undefined} onClick={() => setOpen(!open)}>{mascot()}</button>
  </aside>
}
